"use client";

import { useActionState } from "react";
import Logo from "@/components/Logo";
import { login } from "./actions";

export default function LoginForm() {
  const [message, action, pending] = useActionState(login, null);
  return (
    <main className="mx-auto w-full max-w-sm px-5 py-24">
      <form action={action} className="sheet grid gap-4 p-6">
        <Logo eager className="mx-auto h-16 w-auto" />
        <h1 className="typed text-center text-lg">Staff dashboard</h1>
        <label className="grid gap-1">
          <span className="font-mono text-sm">Password</span>
          <input name="password" type="password" required autoFocus autoComplete="current-password" className="field" />
        </label>
        {message && (
          <p role="alert" className="font-mono text-sm text-pink-deep">
            {message}
          </p>
        )}
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Checking…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
