"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const apiUrl = (path: string) => `${(process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export default function ResendHospitalVerificationPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch(apiUrl("/api/v1/hospital-registration/resend-verification/"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const data = await response.json().catch(() => ({}));
    setMessage(data.message ?? "If eligible, a new verification email has been sent.");
  }
  return <main className="grid min-h-dvh place-items-center bg-canvas p-6"><form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-card"><h1 className="text-2xl font-bold text-ink">Resend verification email</h1><label className="mt-6 block text-sm font-semibold text-ink">Hospital email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-line px-4" /></label><button className="mt-5 h-12 w-full rounded-full bg-brand font-semibold text-white">Send verification link</button>{message && <p className="mt-4 text-sm text-muted">{message}</p>}<Link className="mt-5 block text-center font-semibold text-brand" href="/login">Back to sign in</Link></form></main>;
}
