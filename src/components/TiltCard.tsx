'use client';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

/** Tilts its content in 3D towards the mouse pointer. */
export function TiltCard({
  children,
  className,
  strength = 7,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(
    useTransform(x, [-0.5, 0.5], [-strength, strength]),
  );
  const rotateX = useSpring(
    useTransform(y, [-0.5, 0.5], [strength, -strength]),
  );

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width - 0.5);
    y.set((event.clientY - box.top) / box.height - 0.5);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="stage h-full" onPointerMove={move} onPointerLeave={reset}>
      <motion.div
        className={`stage-3d ${className ?? ''}`}
        style={{ rotateX, rotateY }}
      >
        {children}
      </motion.div>
    </div>
  );
}
