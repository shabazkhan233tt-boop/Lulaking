import React, { useState } from 'react';
import { Crown } from 'lucide-react';
import { BRAND_ASSETS } from '../data/seedData';
import { sanitizeImageUrl } from '../lib/firebase';

export function PrimumLogoMark({ size = 48, className = '' }: { size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl bg-gradient-to-br from-purple-700 to-purple-950 flex flex-col items-center justify-center border border-purple-500/40 ${className}`}
      >
        <Crown className="text-purple-300" style={{ width: size * 0.34, height: size * 0.34 }} />
        <span className="font-display font-extrabold text-white leading-none" style={{ fontSize: size * 0.36 }}>
          P
        </span>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center shrink-0 overflow-hidden rounded-xl ${className}`}
    >
      <img
        src={BRAND_ASSETS.logo}
        alt="PRIMUM TRADE emblem"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain mix-blend-screen scale-110"
      />
    </div>
  );
}

export function PrimumWordmark({
  stacked = false,
  size = 'md',
}: {
  stacked?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const sizes = {
    sm: 'text-base tracking-tight',
    md: 'text-xl tracking-tight',
    lg: 'text-3xl tracking-tight',
    xl: 'text-4xl sm:text-5xl tracking-tight',
  };

  if (stacked) {
    return (
      <div className="flex flex-col items-center leading-[0.95] select-none">
        <span className={`font-display font-extrabold italic primum-wordmark-silver ${sizes[size]}`}>
          PRIMUM
        </span>
        <span className={`font-display font-extrabold italic primum-wordmark-purple ${sizes[size]}`}>
          TRADE
        </span>
      </div>
    );
  }

  return (
    <span className={`font-display font-extrabold italic whitespace-nowrap select-none ${sizes[size]}`}>
      <span className="primum-wordmark-silver">PRIMUM</span>{' '}
      <span className="primum-wordmark-purple">TRADE</span>
    </span>
  );
}

export function StockIcon({
  logoText,
  color,
  size = 40,
}: {
  logoText: string;
  color: string;
  size?: number;
}) {
  const fontSize = Math.max(9, Math.round(size * 0.27));
  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: color || '#6d28d9',
      }}
      className="rounded-full flex items-center justify-center text-white font-display font-bold shrink-0 shadow-md ring-1 ring-white/15"
    >
      <span style={{ fontSize }} className="tracking-tight uppercase leading-none">
        {logoText.slice(0, 4)}
      </span>
    </div>
  );
}

export function TraderAvatar({
  src,
  name,
  size = 40,
  className = '',
}: {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageUrl(src) || BRAND_ASSETS.defaultAvatar;
  const initials = (name || 'PT')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (failed || !safeSrc) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full bg-gradient-to-br from-purple-600 to-indigo-900 flex items-center justify-center text-white font-display font-bold text-xs shrink-0 ring-2 ring-purple-500/40 ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full overflow-hidden shrink-0 bg-[#141022] ring-2 ring-purple-500/50 ${className}`}
    >
      <img
        src={safeSrc}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
