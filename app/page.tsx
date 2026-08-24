"use client";

import { useState } from "react";
import type { VideoInfo } from "@/lib/types";
import VideoCard from "@/components/VideoCard";

export default function Home() {
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInfo = async () => {
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to fetch video.");
      setInfo(data as VideoInfo);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="col-center min-h-dvh px-4 py-16">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            yt<span className="text-primary">.</span>downloader
          </h1>
          <p className="mt-2 text-muted-foreground">
            Paste a YouTube link to grab video or audio.
          </p>
        </header>

        {/* Input card */}
        <div className="border border-white/25 bg-card p-7 shadow-sharp">
          <div className="flex gap-3">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchInfo()}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 border border-white/25 bg-black px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
            />
            <button
              onClick={fetchInfo}
              disabled={loading || !url.trim()}
              className="bg-primary px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-[#ffb27a] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Fetching..." : "Fetch"}
            </button>
          </div>

          {error && (
            <p className="mt-4 border-l-2 border-destructive bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        {/* Result */}
        {info && (
          <div className="mt-8">
            <VideoCard info={info} />
          </div>
        )}
      </div>
    </main>
  );
}
