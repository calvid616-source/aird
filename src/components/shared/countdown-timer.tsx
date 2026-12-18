"use client";

import { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownTimerProps {
  /** Target date string (ISO format) */
  targetDate: string;
  className?: string;
}

function calculateTimeLeft(target: Date): TimeLeft {
  const now = Date.now();
  const diff = target.getTime() - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const ZERO: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

export function CountdownTimer({ targetDate, className }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(ZERO);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const target = new Date(targetDate);
    setTimeLeft(calculateTimeLeft(target));
    setMounted(true);

    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft(target));
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const blocks = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div className={`flex items-center gap-3 sm:gap-4 ${className ?? ""}`}>
      {blocks.map((block) => (
        <div key={block.label} className="flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-card border border-border sm:h-20 sm:w-20">
            <span className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              {mounted ? String(block.value).padStart(2, "0") : "--"}
            </span>
          </div>
          <span className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {block.label}
          </span>
        </div>
      ))}
    </div>
  );
}
