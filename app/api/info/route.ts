import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import type { ApiError, VideoInfo } from "@/lib/types";
import { extractVideoId } from "@/lib/validateUrl";

/* ---------------- Rate limiter ---------------- */

const hits = new Map<string, { count: number; resetAt: number }>();
const YTDLP_PATH = process.env.YTDLP_PATH ?? "yt-dlp";

function rateLimited(ip: string): boolean {
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
  const max = Number(process.env.RATE_LIMIT_MAX ?? 10);
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now > rec.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }
  rec.count++;
  return rec.count > max;
}

/* ---------------- Error helper ---------------- */

const ERROR_MESSAGES: Record<ApiError["code"], string> = {
  INVALID_URL: "That doesn't look like a valid YouTube URL.",
  NOT_FOUND: "Video not found. It may have been deleted.",
  AGE_RESTRICTED: "This video is age-restricted and cannot be processed.",
  PRIVATE: "This video is private.",
  LIVE_STREAM: "Live streams are not supported.",
  RATE_LIMITED: "Too many requests. Please wait a minute and try again.",
  SERVER_ERROR: "Something went wrong fetching the video. Try again later.",
};

function fail(code: ApiError["code"], status: number): NextResponse {
  return NextResponse.json({ error: ERROR_MESSAGES[code], code }, { status });
}

/* ---------------- yt-dlp helpers ---------------- */

interface YtDlpFormat {
  format_id: string;
  ext: string;
  vcodec?: string;
  acodec?: string;
  height?: number;
  fps?: number;
  abr?: number;
  filesize?: number;
  filesize_approx?: number;
}

interface YtDlpInfo {
  id: string;
  title: string;
  uploader: string;
  duration: number;
  thumbnail: string;
  is_live: boolean;
  formats: YtDlpFormat[];
}

function runYtDlp(args: string[]): Promise<YtDlpInfo> {
  return new Promise((resolve, reject) => {
    execFile(
      YTDLP_PATH,
      args,
      { maxBuffer: 10 * 1024 * 1024 },
      (err, stdout) => {
        if (err) {
          reject(new Error(err.message));
          return;
        }
        try {
          resolve(JSON.parse(stdout) as YtDlpInfo);
        } catch {
          reject(new Error("Failed to parse yt-dlp output."));
        }
      },
    );
  });
}

/* ---------------- Route handler ---------------- */

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (rateLimited(ip)) return fail("RATE_LIMITED", 429);

    const body = await req.json().catch(() => null);
    const url = typeof body?.url === "string" ? body.url : "";

    const videoId = extractVideoId(url);
    if (!videoId) return fail("INVALID_URL", 400);

    const info = await runYtDlp([
      "--dump-single-json",
      "--no-playlist",
      "--js-runtimes",
      "node",
      "--extractor-args",
      "youtube:player_client=default,web",
      "https://www.youtube.com/watch?v=" + videoId,
    ]);

    if (info.is_live) return fail("LIVE_STREAM", 400);

    // All video formats (progressive + video-only)
    const videoFormats = info.formats.filter(
      (f) => f.vcodec && f.vcodec !== "none",
    );

    // Audio-only formats
    const audioOnly = info.formats.filter(
      (f) =>
        (!f.vcodec || f.vcodec === "none") && f.acodec && f.acodec !== "none",
    );

    const toMB = (bytes?: number) =>
      bytes ? Math.round(bytes / 1_048_576) : undefined;

    // Deduplicate by resolution, prefer progressive when available
    const byHeight = new Map<number, YtDlpFormat>();
    for (const f of videoFormats.sort(
      (a, b) => (b.height ?? 0) - (a.height ?? 0),
    )) {
      if (f.height && !byHeight.has(f.height)) byHeight.set(f.height, f);
    }

    const formats = [...byHeight.values()].map((f) => ({
      itag: f.format_id,
      quality: f.height + "p",
      container: f.ext,
      hasAudio: Boolean(f.acodec && f.acodec !== "none"),
      hasVideo: true,
      approxSizeMB: toMB(f.filesize ?? f.filesize_approx),
    }));

    const audioOptions = audioOnly
      .sort((a, b) => (b.abr ?? 0) - (a.abr ?? 0))
      .slice(0, 3)
      .map((f) => ({
        itag: f.format_id,
        quality: Math.round(f.abr ?? 128) + "kbps",
        container: f.ext,
        approxSizeMB: toMB(f.filesize ?? f.filesize_approx),
      }));

    const payload: VideoInfo = {
      id: info.id,
      title: info.title,
      author: info.uploader,
      durationSec: Math.round(info.duration),
      thumbnail: info.thumbnail,
      formats,
      audioOptions,
    };

    return NextResponse.json(payload);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);

    if (/private/i.test(msg)) return fail("PRIVATE", 403);
    if (/age|confirm your age|sign in/i.test(msg))
      return fail("AGE_RESTRICTED", 403);
    if (/not found|unavailable|removed|404/i.test(msg))
      return fail("NOT_FOUND", 404);

    console.error("[api/info]", err);
    return fail("SERVER_ERROR", 500);
  }
}
