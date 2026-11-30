
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <div className="max-w-3xl">
          <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-700">
            AI-Powered Text Summarisation
          </span>

          <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Turn Long Text Into
            <span className="text-indigo-600"> Clear Summaries</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Save time and understand more. Transform lengthy articles,
            documents and notes into concise summaries using AI.
          </p>

          <Link
            href="/summarise"
            className="mt-8 inline-block rounded-xl bg-indigo-600 px-8 py-4 font-semibold text-white shadow-lg hover:bg-indigo-700"
          >
            Get Started →
          </Link>

          <div className="mt-16 grid gap-5 text-left sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <h2 className="font-semibold">Quick Summaries</h2>
              <p className="mt-2 text-sm text-slate-600">
                Convert lengthy text into shorter summaries.
              </p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <h2 className="font-semibold">Flexible Formats</h2>
              <p className="mt-2 text-sm text-slate-600">
                Choose paragraph or bullet-point summaries.
              </p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <h2 className="font-semibold">Live Results</h2>
              <p className="mt-2 text-sm text-slate-600">
                Watch your AI-generated summary appear as it streams.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
