"use client";
import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { useTabSync } from "@/lib/hydrated";
import { connect, watch } from "@/lib/sync";
/** Keeps this browser and the signed-in account in step. */
export function SyncProvider() {
  const { data, isPending } = useSession(), id = data?.user.id ?? null;
  useTabSync();
  useEffect(() => watch(), []);
  useEffect(() => { if (!isPending) void connect(id); }, [id, isPending]);
  return null;
}
