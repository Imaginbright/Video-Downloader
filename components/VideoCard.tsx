"use client";

import type { VideoInfo } from "@/lib/types";
import DownloadOptions from "./DownloadOptions";

function fmtDuration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? h + ":" + pad(m) + ":" + pad(s) : m + ":" + pad(s);
}

export default function VideoCard({ info }: { info: VideoInfo }) {
  return (
    <div className="border border-white/25 bg-card shadow-sharp">
      <div className="flex flex-col gap-5 p-5 sm:flex-row">
        <img
          src={info.thumbnail}
          alt={info.title}
          className="aspect-video w-full shrink-0 object-cover sm:w-64"
        />
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-snug">{info.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{info.author}</p>
          <span className="mt-3 inline-block border border-white/25 px-2 py-0.5 text-xs text-muted-foreground">
            {fmtDuration(info.durationSec)}
          </span>
        </div>
      </div>

      <div className="border-t border-white/25 p-5">
        <DownloadOptions info={info} />
      </div>
    </div>
  );
}
