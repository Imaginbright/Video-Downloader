"use client";

import { useState } from "react";
import type { VideoInfo } from "@/lib/types";

export default function DownloadOptions({ info }: { info: VideoInfo }) {
  const [tab, setTab] = useState<"mp4" | "mp3">("mp4");

  const options =
    tab === "mp4"
      ? info.formats.map((f) => ({
          itag: f.itag,
          label: f.quality + " · " + f.container.toUpperCase(),
          size: f.approxSizeMB,
        }))
      : info.audioOptions.map((f) => ({
          itag: f.itag,
          label: f.quality + " · " + f.container.toUpperCase(),
          size: f.approxSizeMB,
        }));

  const download = (itag: string, format: "mp4" | "mp3") => {
    const params = new URLSearchParams({
      url: "https://www.youtube.com/watch?v=" + info.id,
      itag,
      format,
      title: info.title,
    });

    const a = document.createElement("a");
    a.href = "/api/download?" + params.toString();
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div>
      {/* Tabs */}
      <div className="mb-4 inline-flex border border-white/25">
        {(["mp4", "mp3"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={
              "px-5 py-2 text-sm uppercase transition-colors " +
              (tab === t
                ? "bg-primary font-bold text-black"
                : "text-muted-foreground hover:text-white")
            }
          >
            {t}
          </button>
        ))}
      </div>

      {/* Options */}
      <ul className="flex flex-col gap-2">
        {options.map((o) => (
          <li
            key={o.itag} // now a unique string
            className="flex items-center justify-between border border-white/25 bg-black px-4 py-3"
          >
            <span className="text-sm">{o.label}</span>
            <div className="flex items-center gap-4">
              {o.size !== undefined && (
                <span className="text-xs text-muted-foreground">
                  ~{o.size} MB
                </span>
              )}
              <button
                onClick={() => download(o.itag, tab)}
                className="border border-primary px-4 py-1.5 text-xs font-bold uppercase text-primary transition-colors hover:bg-primary hover:text-black"
              >
                Download
              </button>
            </div>
          </li>
        ))}
        {options.length === 0 && (
          <li className="py-4 text-center text-sm text-muted-foreground">
            No formats available.
          </li>
        )}
      </ul>
    </div>
  );
}
