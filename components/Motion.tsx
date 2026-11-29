'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import type { PointerEvent, ReactNode } from 'react';

export function Reveal({
  children,
  className,
  ...props
}: HTMLMotionProps<'div'>) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function HeroLock({
  children,
}: {
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.5 });
  const rotateY = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.5 });

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    rawX.set(y * -7);
    rawY.set(x * 9);
  }

  function resetTilt() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <motion.div
      className="hero-product"
      style={reduceMotion ? undefined : { rotateX, rotateY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96, x: 24 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="hero-lock-float">{children}</div>
    </motion.div>
  );
}
