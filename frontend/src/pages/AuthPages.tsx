import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").regex(/[A-Z]/, "Include an uppercase letter").regex(/[0-9]/, "Include a number"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string; password: string }>({
    resolver: zodResolver(loginSchema),
  });
  const submit = handleSubmit(async (values) => {
    setError("");
    try { await login(values.email, values.password); navigate("/"); }
    catch (e: unknown) { setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Login failed"); }
  });
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your bookings">
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <Field label="Email" error={errors.email?.message}><input {...register("email")} type="email" className="field" /></Field>
        <Field label="Password" error={errors.password?.message}><input {...register("password")} type="password" className="field" /></Field>
        <button disabled={isSubmitting} className="w-full rounded-lg bg-violet-600 py-3 font-bold text-white hover:bg-violet-700">Sign in</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">New here? <Link className="font-bold text-violet-700" to="/register">Create an account</Link></p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ name: string; email: string; password: string; confirmPassword: string }>({
    resolver: zodResolver(registerSchema),
  });
  const submit = handleSubmit(async (values) => {
    setError("");
    try { await registerUser(values.name, values.email, values.password); navigate("/"); }
    catch (e: unknown) { setError((e as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message || "Registration failed"); }
  });
  return (
    <AuthShell title="Create your account" subtitle="Discover events and book tickets in minutes">
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <Field label="Name" error={errors.name?.message}><input {...register("name")} className="field" /></Field>
        <Field label="Email" error={errors.email?.message}><input {...register("email")} type="email" className="field" /></Field>
        <Field label="Password" error={errors.password?.message}><input {...register("password")} type="password" className="field" /></Field>
        <Field label="Confirm password" error={errors.confirmPassword?.message}><input {...register("confirmPassword")} type="password" className="field" /></Field>
        <button disabled={isSubmitting} className="w-full rounded-lg bg-violet-600 py-3 font-bold text-white hover:bg-violet-700">Create account</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">Already registered? <Link className="font-bold text-violet-700" to="/login">Sign in</Link></p>
    </AuthShell>
  );
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-65px)] place-items-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="mb-6 mt-2 text-slate-600">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-bold text-slate-700">
      {label}
      <div className="mt-1">{children}</div>
      {error && <span className="mt-1 block text-xs font-semibold text-red-600">{error}</span>}
    </label>
  );
}
