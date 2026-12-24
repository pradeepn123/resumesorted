"use client";
import { useEffect } from "react";
/** Shown if a page breaks. Kept free of shared parts, so that it still works when one of those is the cause. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="grid min-h-dvh place-items-center bg-cream p-6 text-center"><div role="alert">
      <h1 className="display text-4xl sm:text-5xl">Something went wrong</h1>
      <p className="mx-auto mt-3 max-w-[32em] text-lg text-soft">Your saved resumes have not been changed. Try this page again. If it keeps happening, go back to your resumes.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><button className="btn btn-main" onClick={() => retry()}>Try again</button><a className="btn btn-line" href="/dashboard">My resumes</a></div>
    </div></main>
  );
}
