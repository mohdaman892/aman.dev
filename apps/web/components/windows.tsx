"use client";

import { useEffect, useState } from "react";

export function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
        timeZone: "Asia/Kolkata",
      }).format(now)
    : "——:——:——";

  const day = now
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "short",
        timeZone: "Asia/Kolkata",
      }).format(now)
    : "Bengaluru";

  return (
    <>
      <p className="clock">{time}</p>
      <p>{day}</p>
    </>
  );
}

const CELLS = 8;

export function Walker() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setStep((value) => value + 1), 420);
    return () => window.clearInterval(id);
  }, []);

  const path = [0, 1, 2, 10, 18, 26, 27, 28, 20, 12, 4, 5, 13, 21, 29, 30];
  const on = new Set<number>();
  for (let i = 0; i < 4; i += 1) on.add(path[(step + i) % path.length]);

  return (
    <div className="grid8" aria-hidden="true">
      {Array.from({ length: CELLS * CELLS }, (_, index) => (
        <i key={index} className={on.has(index) ? "on" : ""} />
      ))}
    </div>
  );
}
