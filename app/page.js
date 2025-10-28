// app/page.js
"use client";
import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchTopic(e) {
    e?.preventDefault();
    if (!topic.trim()) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch(`/api/search?topic=${encodeURIComponent(topic)}`);
      if (!res.ok) {
        const body = await res.json().catch(()=>({ error: res.statusText }));
        throw new Error(body.error || res.statusText);
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Error");
    } finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold">🔍 Stepyfy</h1>
          <p className="text-sm text-gray-600">Search any topic — step-by-step explanation with free images.</p>
        </header>

        <form onSubmit={searchTopic} className="flex gap-2 mb-6">
          <input
            className="flex-1 p-2 border rounded"
            placeholder="Search topic (e.g. Binary search, Photosynthesis)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
            {loading ? "Searching…" : "Search"}
          </button>
        </form>

        {error && <div className="text-red-600 mb-4">{error}</div>}

        {result && (
          <article className="space-y-4">
            <header className="bg-white p-4 rounded shadow">
              <h2 className="text-xl font-semibold">{result.title}</h2>
              <p className="text-sm text-gray-700 mt-2">{result.description}</p>
              <a href={result.source} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-2 inline-block">Read on Wikipedia</a>
            </header>

            <section className="grid gap-4">
              {result.steps.map((s, i) => (
                <div key={i} className="bg-white p-4 rounded shadow flex gap-4">
                  <div className="w-40 flex-shrink-0">
                    {s.image?.url ? (
                      <img src={s.image.url} alt={s.title} className="rounded object-cover w-full h-28" loading="lazy" />
                    ) : (
                      <div className="w-full h-28 border rounded flex items-center justify-center text-sm text-gray-500">No image</div>
                    )}
                    {s.image && (
                      <div className="text-xs text-gray-500 mt-2">
                        <div>Source: <a href={s.image.sourcePage} target="_blank" rel="noreferrer" className="underline">{s.image.provider}</a></div>
                        {s.image.credit && <div>Credit: {s.image.credit}</div>}
                        {s.image.license && <div>License: {s.image.license}</div>}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{i+1}. {s.title}</h3>
                    <p className="text-sm mt-1">{s.text}</p>
                  </div>
                </div>
              ))}
            </section>
          </article>
        )}

        <footer className="text-xs text-gray-500 mt-8">
          Images from Wikimedia Commons and Pixabay (fallback). Click image source for license details.
        </footer>
      </div>
    </main>
  );
}
