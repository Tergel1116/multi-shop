"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { useLocale } from "@/components/locale-provider";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
      callbackUrl: "/",
    });
    setLoading(false);

    if (result?.error) {
      setError(locale === "en" ? "Invalid email or password." : "Email эсвэл нууц үг буруу байна.");
      return;
    }

    router.push(result?.url ?? "/");
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-[8px] border border-black/10 bg-white p-6 shadow-sm">
      <h1 className="font-serif text-3xl text-zinc-950">
        {locale === "en" ? "Sign in" : "Нэвтрэх"}
      </h1>
      {searchParams.get("registered") ? (
        <p className="mt-3 rounded-[8px] bg-emerald-50 p-3 text-sm text-emerald-800">
          {locale === "en" ? "Account created. Please sign in." : "Бүртгэл үүслээ. Нэвтэрнэ үү."}
        </p>
      ) : null}
      <form action={onSubmit} className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-semibold text-zinc-700">
          Email
          <input
            name="email"
            type="email"
            required
            className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
            placeholder="user@example.com"
          />
        </label>
        <label className="block space-y-2 text-sm font-semibold text-zinc-700">
          {locale === "en" ? "Password" : "Нууц үг"}
          <input
            name="password"
            type="password"
            required
            className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
            placeholder="user123"
          />
        </label>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-full bg-zinc-950 text-sm font-bold text-white disabled:bg-zinc-300"
        >
          {loading
            ? locale === "en"
              ? "Signing in..."
              : "Нэвтэрч байна..."
            : locale === "en"
              ? "Sign in"
              : "Нэвтрэх"}
        </button>
      </form>
      <div className="mt-5 space-y-2 text-sm text-zinc-600">
        <p>Demo admin: admin@example.com / admin123</p>
        <p>Demo user: user@example.com / user123</p>
        <Link href="/register" className="font-semibold text-zinc-950">
          {locale === "en" ? "Create an account" : "Шинэ бүртгэл үүсгэх"}
        </Link>
      </div>
    </div>
  );
}
