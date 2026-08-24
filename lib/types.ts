export interface VideoFormat {
  itag: string;
  quality: string;
  container: string;
  hasAudio: boolean;
  hasVideo: boolean;
  approxSizeMB?: number;
}

export interface AudioOption {
  itag: string;
  quality: string;
  container: string;
  approxSizeMB?: number;
}

export interface VideoInfo {
  id: string;
  title: string;
  author: string;
  durationSec: number;
  thumbnail: string;
  formats: VideoFormat[];
  audioOptions: AudioOption[];
}

export interface ApiError {
  error: string;
  code:
    | "INVALID_URL"
    | "NOT_FOUND"
    | "AGE_RESTRICTED"
    | "PRIVATE"
    | "LIVE_STREAM"
    | "RATE_LIMITED"
    | "SERVER_ERROR";
}
