interface ScoreRingProps {
  score: number | null;
  size?: number;
  strokeWidth?: number;
}

function getScoreColorClass(score: number): string {
  if (score >= 80) return "text-cyan-400";
  if (score >= 60) return "text-orange-400";
  if (score >= 40) return "text-yellow-400";
  return "text-red-400";
}

export function ScoreRing({ score, size = 80, strokeWidth = 2 }: ScoreRingProps) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashLength = score === null ? 0 : circumference * (score / 100);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#1f2937" strokeWidth={strokeWidth} />
        {score !== null && (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={`${dashLength} ${circumference}`}
            strokeLinecap="round"
            className={getScoreColorClass(score)}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {score !== null ? (
          <span className="text-lg font-bold text-white">{Math.round(score)}%</span>
        ) : (
          <span className="text-xs font-semibold text-gray-400">N/A</span>
        )}
      </div>
    </div>
  );
}
