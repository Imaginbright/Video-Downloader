const YT_PATTERNS = [
  /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=[\w-]{11}(&.*)?$/i,
  /^(https?:\/\/)?(www\.)?youtu\.be\/[\w-]{11}(\?.*)?$/i,
  /^(https?:\/\/)?(www\.)?youtube\.com\/shorts\/[\w-]{11}(\?.*)?$/i,
];

export function extractVideoId(url: string): string | null {
  const clean = url.trim();
  if (!YT_PATTERNS.some((p) => p.test(clean))) return null;

  try {
    const u = new URL(clean.startsWith("http") ? clean : `https://${clean}`);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1, 12);
    return u.searchParams.get("v") ?? u.pathname.split("/").pop() ?? null;
  } catch {
    return null;
  }
}

export function isValidYouTubeUrl(url: string): boolean {
  return extractVideoId(url) !== null;
}
