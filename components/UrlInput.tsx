"use client";
import { useState } from "react";
import { isValidYouTubeUrl } from "@/lib/validateUrl";
import Spinner from "./Spinner";

interface Props {
  onFetch: (url: string) => void;
  loading: boolean;
}

export default function UrlInput({ onFetch, loading }: Props) {
  const [url, setUrl] = useState("");
  const [touched, setTouched] = useState(false);
  const valid = isValidYouTubeUrl(url);

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text.trim());
      setTouched(true);
    } catch {
      /* clipboard permission denied */
    }
  };

  return (
    <div className="w-full">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setTouched(true);
            }}
            onKeyDown={(e) =>
              e.key === "Enter" && valid && !loading && onFetch(url)
            }
            placeholder="Paste a YouTube link (youtube.com/watch?v=…, youtu.be/…, /shorts/…)"
            className={`w-full rounded-xl bg-slate-800/70 border px-4 py-3.5 pr-20 text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 ${
              touched && url && !valid ? "border-red-500" : "border-slate-700"
            }`}
          />
          <button
            onClick={paste}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-slate-700 hover:bg-slate-600 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
          >
            Paste
          </button>
        </div>
        <button
          disabled={!valid || loading}
          onClick={() => onFetch(url)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed px-6 py-3.5 font-semibold text-white transition shadow-lg shadow-indigo-600/25"
        >
          {loading ? <Spinner /> : null}
          {loading ? "Fetching…" : "Fetch Video"}
        </button>
      </div>
      {touched && url && !valid && (
        <p className="mt-2 text-sm text-red-400">
          Please enter a valid YouTube URL.
        </p>
      )}
    </div>
  );
}
