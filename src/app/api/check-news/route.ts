import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const PROMPT_BASE =
  'Aşağıdaki "İnternet arama sonuçları" bölümünü kullanarak haberi doğrula. Arama sonuçlarındaki bilgilerle haberi karşılaştır; haber arama sonuçlarıyla uyuşmuyorsa veya doğrulanamıyorsa düşük puan ver. Sadece arama sonuçlarıyla desteklenen iddialar yüksek puan alsın. Doğrulanamayan veya çelişen iddialar için 20-40, tamamen yalan/sahte ise 0-20 ver. 0-100 arası tek bir sayı yaz. Başka açıklama ekleme.';

/** Haber metninden arama sorgusu üretir (ilk cümle / kısa özet). */
function toSearchQuery(text: string, maxLen = 120): string {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= maxLen) return trimmed;
  const cut = trimmed.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return lastSpace > 60 ? cut.slice(0, lastSpace) : cut;
}

/** Serper ile internet araması (ücretsiz kota). */
async function searchWeb(query: string): Promise<string | null> {
  const key = process.env.SERPER_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": key,
      },
      body: JSON.stringify({ q: query, num: 8 }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      organic?: Array<{ title?: string; snippet?: string; link?: string }>;
    };
    const organic = data.organic ?? [];
    if (organic.length === 0) return null;
    const lines = organic.slice(0, 8).map((o, i) => {
      const t = o.title ?? "";
      const s = o.snippet ?? "";
      return `${i + 1}. ${t} ${s}`.trim();
    });
    return "İnternet arama sonuçları:\n" + lines.join("\n\n");
  } catch {
    return null;
  }
}

function extractPercentage(text: string): number | null {
  const match = text.replace(/,/g, ".").match(/\b(\d{1,3}(?:\.\d+)?)\s*%?/);
  if (!match) return null;
  const value = parseFloat(match[1]);
  if (Number.isNaN(value) || value < 0 || value > 100) return null;
  return Math.round(value);
}

type ProviderResult = { value: number | null; error?: string };

/** Groq: ücretsiz, sadece metin */
async function askGroq(userMessage: string): Promise<ProviderResult> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return { value: null, error: "API anahtarı tanımlı değil" };
  if (!userMessage.trim()) return { value: null, error: "Metin girin (görsel desteklenmez)." };
  try {
    const openai = new OpenAI({
      apiKey: key,
      baseURL: "https://api.groq.com/openai/v1",
    });
    const res = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: userMessage }],
      max_tokens: 50,
      temperature: 0,
    });
    const answer = res.choices?.[0]?.message?.content?.trim();
    const value = answer != null ? extractPercentage(answer) : null;
    if (value == null && answer) return { value: null, error: `Sayı çıkarılamadı: "${answer.slice(0, 80)}…"` };
    return { value };
  } catch (e: unknown) {
    const msg = e && typeof e === "object" && "message" in e ? String((e as Error).message) : String(e);
    return { value: null, error: msg };
  }
}

const PROMPT_NO_SEARCH =
  'Aşağıdaki haberi doğruluk açısından değerlendir. İnternet araması yapılamadığı için sadece bildiğin gerçeklere göre değerlendir. Doğrulayamadığın iddialar için düşük puan ver (20-40). 0-100 arası tek bir sayı yaz. Başka açıklama ekleme.';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64 : null;
    const mimeType = typeof body.mimeType === "string" ? body.mimeType : null;

    if (!text && !imageBase64) {
      return NextResponse.json(
        { error: "Haber metni veya görsel gerekli." },
        { status: 400 }
      );
    }

    const searchResults = text ? await searchWeb(toSearchQuery(text)) : null;
    const userMessage = searchResults
      ? `${PROMPT_BASE}\n\n${searchResults}\n\n---\nHaber:\n${text}`
      : `${PROMPT_NO_SEARCH}\n\n---\n${text || "(Görsel; metin yok.)"}`;

    const r1 = await askGroq(userMessage);

    const results = { 1: r1.value };
    const errors = { 1: r1.error };
    const valid = r1.value != null ? [r1.value] : [];
    const average = r1.value != null ? r1.value : null;

    return NextResponse.json({
      results,
      errors,
      average,
      validCount: valid.length,
    });
  } catch (e) {
    console.error("check-news error:", e);
    return NextResponse.json(
      { error: "Doğruluk kontrolü sırasında bir hata oluştu." },
      { status: 500 }
    );
  }
}
