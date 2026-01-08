'use client';

interface UsageCounterProps {
  remainingCount: number;
  maxCount: number;
}

export default function UsageCounter({ remainingCount, maxCount }: UsageCounterProps) {
  const isExhausted = remainingCount <= 0;

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
      isExhausted
        ? 'bg-red-50 text-red-700 border border-red-200'
        : 'bg-blue-50 text-blue-700 border border-blue-200'
    }`}>
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
      <span className="text-sm font-medium">
        今日剩余: {remainingCount} / {maxCount} 次
      </span>
      {isExhausted && (
        <span className="text-xs text-red-500 ml-2">
          (明日 0:00 刷新)
        </span>
      )}
    </div>
  );
}
