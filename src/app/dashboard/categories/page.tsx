import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCategories } from "@/lib/data";
import { getSignedInUser } from "@/lib/server-auth";
import { CategoryManager } from "@/components/categories/category-manager";

export default function CategoriesPage(){return <Suspense fallback={<div className="h-[65vh] animate-pulse rounded-2xl bg-white dark:bg-slate-900"/>}><CategoryData/></Suspense>}
async function CategoryData(){const user=await getSignedInUser();if(!user)redirect("/login");const categories=await getCategories(user.id);return <CategoryManager categories={categories}/>}
