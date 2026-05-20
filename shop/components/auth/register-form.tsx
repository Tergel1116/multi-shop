"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction, type RegisterState } from "@/app/actions/auth";
import { useLocale } from "@/components/locale-provider";

const initialState: RegisterState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  const { locale } = useLocale();

  return (
    <div className="mx-auto w-full max-w-md rounded-[8px] border border-black/10 bg-white p-6 shadow-sm">
      <h1 className="font-serif text-3xl text-zinc-950">
        {locale === "en" ? "Create account" : "Бүртгүүлэх"}
      </h1>
      <form action={action} className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-semibold text-zinc-700">
          {locale === "en" ? "Name" : "Нэр"}
          <input
            name="name"
            required
            className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
          />
        </label>
        <label className="block space-y-2 text-sm font-semibold text-zinc-700">
          Email
          <input
            name="email"
            type="email"
            required
            className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
          />
        </label>
        <label className="block space-y-2 text-sm font-semibold text-zinc-700">
          {locale === "en" ? "Password" : "Нууц үг"}
          <input
            name="password"
            type="password"
            minLength={6}
            required
            className="h-12 w-full rounded-[8px] border border-black/10 px-3 font-normal outline-none focus:border-zinc-950"
          />
        </label>
        {state.error ? (
          <p className="rounded-[8px] bg-rose-50 p-3 text-sm text-rose-700">
            {state.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-zinc-950 text-sm font-bold text-white disabled:bg-zinc-300"
        >
          {pending
            ? locale === "en"
              ? "Creating..."
              : "Үүсгэж байна..."
            : locale === "en"
              ? "Create account"
              : "Бүртгүүлэх"}
        </button>
      </form>
      <Link href="/login" className="mt-5 block text-sm font-semibold text-zinc-950">
        {locale === "en" ? "Already have an account?" : "Бүртгэлтэй юу?"}
      </Link>
    </div>
  );
}
