
import Navbar from "@/components/Navbar";
import Summariser from "@/components/Summariser";

export default function SummarisePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-4xl">
          <h1 className="mb-2 text-3xl font-bold text-slate-900">
            AI Text Summariser
          </h1>
          <p className="mb-6 text-slate-600">
            Turn lengthy text into clear, concise summaries.
          </p>
          <Summariser />
        </div>
      </main>
    </>
  );
}
