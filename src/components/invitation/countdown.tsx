"use client";

import { useSyncExternalStore } from "react";

// One shared 1-second clock for every countdown on the page. The server
// snapshot is null, so the first client render matches the server HTML and the
// real time appears right after hydration.
let nowMs: number | null = null;
let timer: number | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) {
    nowMs = Date.now();
    timer = window.setInterval(() => {
      nowMs = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

function getSnapshot() {
  return nowMs;
}

function getServerSnapshot() {
  return null;
}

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
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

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
