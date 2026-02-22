"use client";

import { useState, useRef } from "react";

type ApiResponse = {
  results: Record<number, number | null>;
  errors?: Record<number, string>;
  average: number | null;
  validCount: number;
};

export default function Home() {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const [header, base64] = result.split(",");
      const mime = header?.match(/data:(.+);base64/)?.[1] ?? "image/jpeg";
      setImagePreview(result);
      setImageBase64(base64 ?? null);
      setMimeType(mime);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setMimeType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !imageBase64) {
      setError("Lütfen haber metnini yazın veya bir görsel yükleyin.");
      return;
    }
    setError(null);
    setData(null);
    setLoading(true);
    try {
      const res = await fetch("/api/check-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim() || undefined,
          imageBase64: imageBase64 || undefined,
          mimeType: mimeType || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "İstek başarısız.");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = (text.trim() || imageBase64) && !loading;

  return (
    <main className="min-h-screen bg-mesh text-slate-800 dark:text-slate-100">
      <div className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
        <header className="text-center mb-12 animate-fade-in">
          <div className="glass rounded-[1.75rem] px-8 py-10 sm:px-10 sm:py-12 inline-block">
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent tracking-tight">
              Haber Doğruluk Analizi
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-md mx-auto">
              Haberi girin; internet aramasıyla doğruluk yüzdesi hesaplanır.
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
          <div className="glass rounded-2xl p-6 sm:p-8">
            <label htmlFor="text" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Haber metni
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Haber metnini buraya yapıştırın..."
              rows={5}
              className="w-full rounded-xl glass-strong border border-white/20 dark:border-white/10 bg-white/50 dark:bg-white/5 px-4 py-3.5 text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400/50 transition-all resize-none"
            />
          </div>

          <div className="glass rounded-2xl p-6 sm:p-8">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              veya haber görseli
            </label>
            <div className="rounded-xl glass-strong border border-white/20 dark:border-white/10 bg-white/50 dark:bg-white/5 p-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="block w-full text-sm text-slate-600 dark:text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:glass file:bg-white/20 file:text-slate-700 dark:file:text-slate-200 file:text-sm file:font-medium file:cursor-pointer hover:file:bg-white/30 transition-colors"
              />
            </div>
            {imagePreview && (
              <div className="mt-4 relative inline-block rounded-xl overflow-hidden glass-strong border border-white/20 p-1">
                <img
                  src={imagePreview}
                  alt="Yüklenen haber"
                  className="max-h-48 rounded-lg object-cover block"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full glass border border-white/20 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-red-400/20 hover:border-red-400/30 transition-all text-lg leading-none"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl glass border border-red-300/30 dark:border-red-500/30 bg-red-50/50 dark:bg-red-950/30 text-red-700 dark:text-red-300 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full py-4 px-6 rounded-2xl font-semibold text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:hover:translate-y-0 disabled:shadow-sky-500/20"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analiz ediliyor…
              </span>
            ) : (
              "Doğruluğu kontrol et"
            )}
          </button>
        </form>

        {data && (
          <section className="mt-10 glass rounded-2xl p-6 sm:p-8 animate-fade-in">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-6">
              Sonuçlar
            </h2>
            <div className="mb-6">
              <ScoreCard
                label="Doğruluk yüzdesi"
                value={data.results[1] ?? null}
                error={data.errors?.[1]}
              />
            </div>
            <div className="pt-6 border-t border-white/20 dark:border-white/10">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                Genel doğruluk
              </p>
              <p className="text-4xl font-bold bg-gradient-to-r from-sky-500 to-cyan-400 bg-clip-text text-transparent">
                {data.average != null ? `%${data.average}` : "—"}
              </p>
              {data.validCount < 1 && data.errors?.[1] && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                  Değerlendirme yanıt vermedi.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function ScoreCard({
  label,
  value,
  error,
}: {
  label: string;
  value: number | null;
  error?: string;
}) {
  return (
    <div className="rounded-xl glass-strong border border-white/20 dark:border-white/10 p-6 text-center">
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
      <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
        {value != null ? `%${value}` : "—"}
      </p>
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 mt-3 text-left break-words" title={error}>
          {error.length > 60 ? `${error.slice(0, 60)}…` : error}
        </p>
      )}
    </div>
  );
}
