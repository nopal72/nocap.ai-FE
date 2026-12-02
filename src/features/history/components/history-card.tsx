import Image from "next/image";
import type { HistoryItem } from "../types/history";
import { ScoreRing } from "./score-ring";

interface HistoryCardProps {
  item: HistoryItem;
  highlighted: boolean;
  onSelect: (id: string) => void;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

export function HistoryCard({ item, highlighted, onSelect }: HistoryCardProps) {
  const score = item.engagement !== null ? item.engagement.estimatedScore * 100 : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={`group text-left transition-all ${
        highlighted ? "lg:col-span-1 lg:row-span-2" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-xl ${
          highlighted
            ? "border-2 border-cyan-400 shadow-lg shadow-cyan-400/50"
            : "border-2 border-gray-700 hover:border-cyan-400"
        } h-60 transition-all ${highlighted ? "lg:h-96" : ""}`}
      >
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.fileKey}
            className="object-cover"
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gray-800 text-sm text-gray-500">
            No preview
          </div>
        )}

        <div className="absolute top-4 right-4">
          <ScoreRing score={score} />
        </div>

        <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black to-transparent p-4">
          <p className="mb-1 truncate font-mono text-xs text-white">{item.id}</p>
          <p className="truncate text-xs text-gray-300">{item.fileKey.split("/").pop()}</p>
          <p className="mt-2 text-xs text-gray-400">Scanned: {formatDate(item.createdAt)}</p>
        </div>
      </div>
    </button>
  );
}
