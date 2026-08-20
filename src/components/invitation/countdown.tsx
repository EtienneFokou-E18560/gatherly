"use client";

import { useEffect, useState } from "react";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function Countdown({
  target,
  label,
  color,
}: {
  target?: string | null;
  label?: string;
  color: string;
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!target) {
    return (
      <p className="text-sm opacity-70">Add an event date to start the countdown.</p>
    );
  }

  const end = new Date(target).getTime();
  const diff = end - (now ?? end);
  if (now !== null && diff <= 0) {
    return <p className="text-lg">The day is here.</p>;
  }

  const total = Math.max(0, diff);
  const days = Math.floor(total / 86_400_000);
  const hours = Math.floor((total % 86_400_000) / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);

  const items = [
    { label: "Days", value: days },
    { label: "Hours", value: hours },
    { label: "Minutes", value: minutes },
    { label: "Seconds", value: seconds },
  ];

  return (
    <div className="text-center">
      {label ? (
        <p className="mb-4 text-sm tracking-[0.2em] uppercase opacity-70">{label}</p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="min-w-[4.5rem] rounded-[inherit] px-3 py-3"
            style={{ border: `1px solid ${color}33` }}
          >
            <div className="font-heading text-3xl">{pad(item.value)}</div>
            <div className="text-xs tracking-wide uppercase opacity-70">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
