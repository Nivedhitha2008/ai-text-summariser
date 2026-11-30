"use client";

import { useRef, useState } from "react";

const MIN_CHARS = 50;
const MAX_CHARS = 12000;

type Status = "idle" | "loading" | "streaming" | "done" | "error";

export default function Summariser() {
  const [text, setText] = useState("");
  const [length, setLength] = useState("medium");
  const [format, setFormat] = useState("paragraph");
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const trimmed = text.trim();
  const busy = status === "loading" || status === "streaming";

  function validate(): string | null {
    if (!trimmed) return "Please paste some text to summarise.";
    if (trimmed.length < MIN_CHARS) return `Text is too short (minimum ${MIN_CHARS} characters).`;
    if (text.length > MAX_CHARS) return `Text is too long (maximum ${MAX_CHARS.toLocaleString()} characters).`;
    return null;
  }

  async function handleSubmit() {
    const problem = validate();
    if (problem) {
      setError(problem);
      setStatus("error");
      return;
    }

    setError("");
    setSummary("");
    setStatus("loading");
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/summarise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, length, format }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? `Request failed (${res.status}).`);
      }
      if (!res.body) throw new Error("No response stream received.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      setStatus("streaming");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setSummary((prev) => prev + decoder.decode(value, { stream: true }));
      }
      setStatus("done");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
      setStatus("done");
      return;
    }

    setError(
      err instanceof Error
        ? err.message
        : "Something went wrong. Please try again."
    );
    setStatus("error");
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const overLimit = text.length > MAX_CHARS;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">AI Text Summariser</h1>
        <p className="mt-1 text-slate-600">
          Paste an article, report or notes and get a clean summary, streamed live.
        </p>

        {/* Input */}
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <label htmlFor="input" className="text-sm font-medium">
            Text to summarise
          </label>
          <textarea
            id="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={busy}
            rows={10}
            placeholder="Paste your text here..."
            className="mt-2 w-full resize-y rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
          />
          <div
            className={`mt-1 text-right text-xs ${overLimit ? "font-semibold text-red-600" : "text-slate-500"}`}
          >
            {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="length" className="block text-xs font-medium text-slate-600">
                Length
              </label>
              <select
                id="length"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                disabled={busy}
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="detailed">Detailed</option>
              </select>
            </div>
            <div>
              <label htmlFor="format" className="block text-xs font-medium text-slate-600">
                Format
              </label>
              <select
                id="format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                disabled={busy}
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="paragraph">Paragraph</option>
                <option value="bullets">Bullet points</option>
              </select>
            </div>

            <div className="ml-auto flex gap-2">
              {busy ? (
                <button
                  onClick={handleStop}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Stop
                </button>
              ) : null}
              <button
                onClick={handleSubmit}
                disabled={busy}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "loading" ? "Connecting..." : status === "streaming" ? "Summarising..." : "Summarise"}
              </button>
            </div>
          </div>
        </section>

        {/* Error */}
        {status === "error" && (
          <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {status === "loading" && (
          <div className="mt-4 animate-pulse space-y-2 rounded-xl border border-slate-200 bg-white p-4">
            <div className="h-3 w-11/12 rounded bg-slate-200" />
            <div className="h-3 w-10/12 rounded bg-slate-200" />
            <div className="h-3 w-8/12 rounded bg-slate-200" />
          </div>
        )}

        {/* Output */}
        {summary && (
          <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">Summary</h2>
              {status === "done" && (
                <button onClick={handleCopy} className="text-xs font-medium text-indigo-600 hover:underline">
                  {copied ? "Copied!" : "Copy"}
                </button>
              )}
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
              {summary}
              {status === "streaming" && <span className="ml-0.5 animate-pulse">▍</span>}
            </p>
            {summary && status === "error" && (
              <p className="mt-2 text-xs text-amber-600">The response was interrupted and may be incomplete.</p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}