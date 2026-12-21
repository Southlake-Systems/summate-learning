"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError, setTokens } from "@/lib/api";
import { Button, Notice, TextField } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<{ tokens: { access: string; refresh: string } }>("/auth/login/", {
        method: "POST",
        body: { username, password },
      });
      setTokens(data.tokens.access, data.tokens.refresh);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Can't reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-mist px-5 py-12 sm:place-items-center">
      <div className="w-full max-w-[380px]">
        <Image src="/logo.png" alt="Summate Learning" width={164} height={53} priority />
        <h1 className="mt-10 font-display text-page">Sign in to manage the website</h1>
        <form onSubmit={signIn} className="mt-7 grid gap-5">
          {error && <Notice tone="danger">{error}</Notice>}
          <TextField label="Username" autoComplete="username" autoCapitalize="none" required value={username} onChange={setUsername} />
          <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={setPassword} />
          <Button type="submit" variant="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        </form>
      </div>
    </main>
  );
}
