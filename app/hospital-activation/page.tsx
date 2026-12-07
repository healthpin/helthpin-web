"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
const apiUrl = (path: string) => `${(process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export default function HospitalActivationPage() {
  const [message, setMessage] = useState("Activating your account…");
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    fetch(apiUrl("/api/v1/hospital-registration/activate/"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async (r) => { const data = await r.json(); if (!r.ok) throw new Error(data.message ?? "This link is invalid or expired."); setMessage(data.message ?? "Account activated successfully."); })
      .catch((e) => setMessage(e.message));
  }, []);
  return <main className="grid min-h-dvh place-items-center bg-canvas p-6"><section className="max-w-md rounded-2xl bg-white p-8 text-center shadow-card"><h1 className="text-2xl font-bold text-ink">Hospital account activation</h1><p className="mt-4 text-muted">{message}</p><Link className="mt-6 inline-block font-semibold text-brand" href="/login">Continue to sign in</Link></section></main>;
}
