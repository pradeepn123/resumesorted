"use client";
import { createAuthClient } from "better-auth/react";
export const authClient = createAuthClient();
export const { useSession } = authClient;
/** Only paths on this site, so a crafted link cannot send people elsewhere after login. */
export const safeNext = (v: string | null) => (v && /^\/(?![/\\])[\w\-/?=&.]*$/.test(v) ? v : "/dashboard");
