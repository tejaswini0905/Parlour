import { useState } from 'react';

export function BrandCrest({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <circle
        cx="20"
        cy="20"
        r="19"
        className="fill-[#6B1D2F] stroke-[#C7A163] dark:fill-[#4A121F] dark:stroke-[#D9B679]"
        strokeWidth="1.25"
      />
      <circle
        cx="20"
        cy="20"
        r="15.5"
        className="stroke-[#C7A163]/45 dark:stroke-[#D9B679]/45"
        strokeWidth="0.75"
      />
      <text
        x="20"
        y="24"
        textAnchor="middle"
        className="fill-[#FAF5EC] font-serif-brand text-[14px] font-semibold tracking-[0.06em]"
      >
        GR
      </text>
    </svg>
  );
}

interface StaffAvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StaffAvatar({ name, src, size = 'md' }: StaffAvatarProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-14 w-14 text-base'
        : 'h-11 w-11 text-sm';

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (!src || failed) {
    return (
      <div
        className={`${dims} shrink-0 rounded-full bg-[#EFE9E1] dark:bg-[#2A2524] border border-[#DDD4C8] dark:border-[#3B3432] flex items-center justify-center font-display font-semibold text-[#5C1A2A] dark:text-[#E5C68D]`}
        aria-label={name}
      >
        {initials || '?'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dims} shrink-0 rounded-full object-cover border border-[#E5DFD5] dark:border-[#342F2D] bg-[#EFE9E1]`}
    />
  );
}
