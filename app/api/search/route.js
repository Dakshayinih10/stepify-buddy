// app/api/search/route.js
import { fetchWikiSummary, fetchWikiSections, stripHtml } from "../../lib/wiki.js";
import { getFreeImageFor } from "../../lib/images.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const topic = (searchParams.get("topic") || "").trim();
    if (!topic) return new Response(JSON.stringify({ error: "Missing topic" }), { status: 400 });

    // 1) Fetch wiki summary & sections
    const summary = await fetchWikiSummary(topic);
    const sectionsJson = await fetchWikiSections(topic);

    // 2) Build steps from sections (up to 6)
    let raw = [];
    if (sectionsJson) {
      const lead = sectionsJson.lead?.sections || [];
      const remaining = sectionsJson.remaining?.sections || [];
      raw = lead.concat(remaining);
    }

    let steps = [];
    if (raw.length > 0) {
      const usable = raw.filter(s => stripHtml(s.text || '').length > 60).slice(0, 6);
      const pick = usable.length ? usable : raw.slice(0, 6);
      for (const s of pick) {
        const title = s.line || "Step";
        const text = stripHtml(s.text || '').slice(0, 1500);
        const image = await getFreeImageFor(title) || await getFreeImageFor(summary.title) || null;
        steps.push({ title, text, image });
      }
    } else {
      // fallback: split summary into sentences
      const sentences = (summary.extract || '').split('. ').filter(Boolean);
      const count = Math.min(5, sentences.length);
      for (let i = 0; i < count; i++) {
        const text = sentences[i] + (sentences[i].endsWith('.') ? '' : '.');
        const image = await getFreeImageFor(summary.title) || null;
        steps.push({ title: `Part ${i+1}`, text, image });
      }
    }

    const result = {
      title: summary.title || topic,
      description: summary.extract || '',
      source: summary.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(topic)}`,
      steps
    };

    return new Response(JSON.stringify(result), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (err) {
    console.error("API error:", err);
    return new Response(JSON.stringify({ error: "Server error", detail: String(err) }), { status: 500 });
  }
}