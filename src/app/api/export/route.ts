import mongoose from "mongoose";
import { getSignedInUser } from "@/lib/server-auth";
import { localDateToUtc, shiftDate } from "@/lib/utils";
import { connectToDatabase } from "@/lib/db";
import Transaction from "@/models/Transaction";
import Category from "@/models/Category";

function safeCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

type ExportRecord = { title: string; type: "income" | "expense"; amountMinor: number; date: Date; paymentMethod: string; notes?: string; createdAt: Date; categoryName: string };

export async function GET(request: Request) {
  const user = await getSignedInUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const url = new URL(request.url);
  const start = url.searchParams.get("start") ?? "";
  const end = url.searchParams.get("end") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || start > end) return new Response("Invalid date range", { status: 400 });

  const from = localDateToUtc(start, user.timezone);
  const to = localDateToUtc(shiftDate(end, 1), user.timezone);
  if (!from || !to) return new Response("Invalid date range", { status: 400 });

  await connectToDatabase();
  const userId = new mongoose.Types.ObjectId(user.id);
  const cursor = Transaction.aggregate<ExportRecord>([
    { $match: { userId, date: { $gte: from, $lt: to } } },
    { $sort: { date: 1, _id: 1 } },
    { $lookup: {
      from: Category.collection.name,
      let: { categoryId: "$categoryId" },
      pipeline: [
        { $match: { $expr: { $and: [{ $eq: ["$_id", "$$categoryId"] }, { $eq: ["$userId", userId] }] } } },
        { $project: { _id: 0, name: 1 } },
      ],
      as: "category",
    } },
    { $project: { title: 1, type: 1, amountMinor: 1, date: 1, paymentMethod: 1, notes: 1, createdAt: 1, categoryName: { $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, "Uncategorized"] } } },
  ]).cursor({ batchSize: 500 });

  const encoder = new TextEncoder();
  const headers = ["Date", "Title", "Type", "Amount", "Currency", "Category", "Payment method", "Notes", "Created at"];
  let headerSent = false;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        if (!headerSent) {
          controller.enqueue(encoder.encode(`\uFEFF${headers.map(safeCell).join(",")}\r\n`));
          headerSent = true;
          return;
        }
        const row = await cursor.next();
        if (!row) {
          await cursor.close();
          controller.close();
          return;
        }
        const date = new Intl.DateTimeFormat("en-CA", { timeZone: user.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(row.date);
        const fields = [date, row.title, row.type, (row.amountMinor / 100).toFixed(2), user.currency, row.categoryName, row.paymentMethod, row.notes ?? "", row.createdAt.toISOString()];
        controller.enqueue(encoder.encode(`${fields.map(safeCell).join(",")}\r\n`));
      } catch (error) {
        await cursor.close();
        controller.error(error);
      }
    },
    async cancel() { await cursor.close(); },
  });

  return new Response(body, { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="spendwise-${start}-to-${end}.csv"`,
    "Cache-Control": "private, no-store, max-age=0",
  } });
}
