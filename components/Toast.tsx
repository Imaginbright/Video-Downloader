"use client";
import type { Toast } from "@/lib/useToast";

const styles: Record<Toast["type"], string> = {
  success: "bg-emerald-600/90 border-emerald-400",
  error: "bg-red-600/90 border-red-400",
  info: "bg-slate-700/90 border-slate-400",
};

export default function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-3 rounded-lg text-sm text-white shadow-xl backdrop-blur border-l-4 animate-[slideIn_.2s_ease-out] ${styles[t.type]}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
