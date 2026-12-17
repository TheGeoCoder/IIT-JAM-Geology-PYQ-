import type { Responses } from "./grading";

export const duration = 3 * 60 * 60 * 1000;
export type Attempt = {
  practice: boolean;
  started: number;
  pausedAt?: number;
  stopped?: number;
  current: number;
  answers: Responses;
  flags: number[];
  visited: number[];
};

export function start(practice: boolean, now: number): Attempt {
  return { practice, started: now, current: 0, answers: {}, flags: [], visited: [0] };
}

export function elapsed(a: Attempt, now: number) {
  return Math.max(0, (a.stopped ?? a.pausedAt ?? now) - a.started);
}
export function expired(a: Attempt, now: number) {
  return !a.practice && elapsed(a, now) >= duration;
}
export function pause(a: Attempt, now: number): Attempt {
  if (!a.practice || a.stopped) return a;
  return a.pausedAt ? { ...a, started: a.started + now - a.pausedAt, pausedAt: undefined }
    : { ...a, pausedAt: now };
}
export function finish(a: Attempt, now: number): Attempt {
  if (a.stopped) return a;
  return { ...a, stopped: expired(a, now) ? a.started + duration : now };
}
export function clock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
}
