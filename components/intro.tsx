"use client";

import { useEffect } from "react";
import { reducedMotion } from "./motion-preference";
import { useAnimate } from "motion/react";

export function Intro({ children }: { children: React.ReactNode }) {
  const [scope, animate] = useAnimate();
  useEffect(() => {
    if (reducedMotion()) return;
    const controls = animate(scope.current, { y: [10, 0] }, { duration: .55, ease: "easeOut" });
    return () => controls.stop();
  }, [animate, scope]);
  return <div ref={scope}>{children}</div>;
}
