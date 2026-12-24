"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import { forget } from "@/lib/sync";

function Form({ title, note, button, danger, children, run }: { title: string; note?: string; button: string; danger?: boolean; children: React.ReactNode; run: (v: (k: string) => string) => Promise<string | null> }) {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null), [busy, setBusy] = useState(false);
  const go = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form);
    setBusy(true); setMsg(null);
    const err = await run((k) => String(f.get(k) ?? "")).catch(() => "The site could not be reached. Try again.");
    setBusy(false); setMsg(err ? { ok: false, t: err } : { ok: true, t: "Saved." });
    if (!err) form.querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => { i.value = ""; });
  };
  return <form onSubmit={go} className="rounded-2xl border border-line p-6"><h2 className="text-xl font-bold">{title}</h2>{note && <p className="mt-1 text-soft">{note}</p>}<div className="mt-4 space-y-4">{children}{msg && <p role="status" className={msg.ok ? "text-ok" : "text-danger"}>{msg.t}</p>}<button disabled={busy} className={`btn btn-sm ${danger ? "border-[1.5px] border-danger text-danger" : "btn-main"}`}>{button}</button></div></form>;
}
const Pw = ({ n, l, a }: { n: string; l: string; a: string }) => <div><label className="label" htmlFor={n}>{l}</label><input id={n} name={n} type="password" required minLength={a === "new-password" ? 8 : undefined} maxLength={128} autoComplete={a} className="field" /></div>;
export function Account() {
  const { data, isPending } = useSession();
  if (isPending) return <p className="text-soft">Loading your account</p>;
  if (!data) return <p>You are not logged in. <Link className="font-semibold underline" href="/login?next=/account">Log in</Link></p>;
  return (
    <div className="space-y-6">
      <Form title="Your details" note={data.user.email} button="Save name" run={async (v) => (await authClient.updateUser({ name: v("name").trim() })).error?.message ?? null}><div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required maxLength={200} defaultValue={data.user.name} className="field" /></div></Form>
      <Form title="Password" button="Change password" run={async (v) => { const r = await authClient.changePassword({ currentPassword: v("old"), newPassword: v("new"), revokeOtherSessions: true }); return r.error ? (r.error.code === "INVALID_PASSWORD" ? "The current password is not right." : r.error.message ?? "That did not work.") : null; }}><Pw n="old" l="Current password" a="current-password" /><Pw n="new" l="New password, at least 8 characters" a="new-password" /></Form>
      <Form danger title="Delete account" note="This deletes your account and every resume in it, on all devices. It cannot be undone, so download anything you want to keep." button="Delete my account" run={async (v) => { const r = await authClient.deleteUser({ password: v("confirm") }); if (r.error) return r.error.code === "INVALID_PASSWORD" ? "The password is not right." : r.error.message ?? "That did not work."; forget(); window.location.assign("/"); return null; }}><Pw n="confirm" l="Your password" a="current-password" /></Form>
    </div>
  );
}
