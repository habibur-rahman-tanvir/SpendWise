"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { loginAccount, registerAccount, type FormResult } from "@/actions/auth.actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const initial: FormResult = {};
function ErrorText({ message }: { message?: string }) { return message ? <p className="mt-1.5 text-xs font-medium text-rose-600">{message}</p> : null; }

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAccount, initial);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => { if (state.error) toast.error(state.error); }, [state.error]);
  return <form action={action} className="space-y-5">
    <label className="block space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Email address<Input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
    <label className="block space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Password<div className="relative"><Input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required className="pr-11"/><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
    <Button type="submit" disabled={pending} className="w-full">{pending && <LoaderCircle size={17} className="animate-spin"/>}Sign in</Button>
    <p className="text-center text-sm text-slate-500">New to SpendWise? <Link className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400" href="/register">Create an account</Link></p>
  </form>;
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAccount, initial);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => { if (state.success) toast.success(state.success); if (state.error) toast.error(state.error); }, [state.success, state.error]);
  return <form action={action} className="space-y-4">
    <label className="block space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Full name<Input name="name" autoComplete="name" placeholder="Your name" required minLength={2} maxLength={80}/><ErrorText message={state.fieldErrors?.name?.[0]}/></label>
    <label className="block space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Email address<Input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/><ErrorText message={state.fieldErrors?.email?.[0]}/></label>
    <label className="block space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Password<div className="relative"><Input name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" required minLength={8} maxLength={72} className="pr-11"/><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div><ErrorText message={state.fieldErrors?.password?.[0]}/></label>
    <label className="block space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Confirm password<Input name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Enter it again" required/><ErrorText message={state.fieldErrors?.confirmPassword?.[0]}/></label>
    <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-500"><input name="terms" type="checkbox" required className="mt-1 size-4 accent-emerald-600"/>I agree to use SpendWise to track my personal finances. My account data is private to me.<ErrorText message={state.fieldErrors?.terms?.[0]}/></label>
    {state.error && <p role="alert" className="text-sm text-rose-600">{state.error}</p>}
    <Button type="submit" disabled={pending} className="w-full">{pending && <LoaderCircle size={17} className="animate-spin"/>}Create account</Button>
    <p className="text-center text-sm text-slate-500">Already have an account? <Link className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400" href="/login">Sign in</Link></p>
  </form>;
}
