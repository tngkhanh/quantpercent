"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";

const variants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

/** Scroll reveal — disabled entirely under prefers-reduced-motion (§15.4). */
export function Reveal({
  children,
  className,
  index = 0,
  delay,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        ease: "easeOut",
        delay: delay ?? (index % 4) * 0.1,
      }}
    >
      {children}
    </motion.div>
  );
}
