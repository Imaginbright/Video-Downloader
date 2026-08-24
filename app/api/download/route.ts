import { NextRequest } from "next/server";
import { spawn } from "child_process";
import { Readable } from "stream";
import { extractVideoId } from "@/lib/validateUrl";

const YTDLP_PATH = process.env.YTDLP_PATH ?? "yt-dlp";

function sanitizeFilename(name: string): string {
  return (
    name
      .replace(/[^\w\s.-]/g, "")
      .trim()
      .slice(0, 120) || "download"
  );
}

function toWebStream(nodeStream: Readable): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      nodeStream.on("data", (chunk: Buffer) => {
        controller.enqueue(new Uint8Array(chunk));
      });
      nodeStream.on("end", () => controller.close());
      nodeStream.on("error", (err: Error) => controller.error(err));
    },
    cancel() {
      nodeStream.destroy();
    },
  });
}

export async function GET(req: NextRequest): Promise<Response> {
  const url = req.nextUrl.searchParams.get("url") ?? "";
  const itagParam = req.nextUrl.searchParams.get("itag");
  const format = req.nextUrl.searchParams.get("format") ?? "mp4";
  const title = req.nextUrl.searchParams.get("title") ?? "video";

  const videoId = extractVideoId(url);
  if (!videoId || !itagParam) {
    return Response.json({ error: "Invalid parameters." }, { status: 400 });
  }

  const videoUrl = "https://www.youtube.com/watch?v=" + videoId;

  const child = spawn(YTDLP_PATH, [
    "-f",
    itagParam + "+bestaudio/" + itagParam,
    "-o",
    "-",
    "--no-playlist",
    "--merge-output-format",
    "mp4",
    videoUrl,
  ]);

  child.stderr.on("data", (d: Buffer) => {
    console.error("[yt-dlp]", d.toString().trim());
  });

  const ext = format === "mp3" ? "mp3" : "mp4";
  const filename = sanitizeFilename(title) + "." + ext;

  return new Response(toWebStream(child.stdout), {
    headers: {
      "Content-Type": format === "mp3" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": 'attachment; filename="' + filename + '"',
      "Cache-Control": "no-store",
    },
  });
}
