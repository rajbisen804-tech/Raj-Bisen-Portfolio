import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function SplitText({
  text,
  mode = "words",
  className = "",
  delay = 0,
  stagger = 0.045,
  inView = false,
}) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion || !text) {
    return <span className={className}>{text}</span>;
  }

  const tokens = mode === "chars" ? Array.from(text) : text.split(" ");

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const tokenVariants = {
    hidden: {
      opacity: 0,
      y: "100%",
      filter: "blur(8px)",
    },
    visible: {
      opacity: 1,
      y: "0%",
      filter: "blur(0px)",
      transition: {
        duration: 0.65,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.span
      className={className}
      style={{ display: "inline-flex", flexWrap: "wrap" }}
      variants={containerVariants}
      initial="hidden"
      animate={inView ? undefined : "visible"}
      whileInView={inView ? "visible" : undefined}
      viewport={inView ? { once: false, amount: 0.1 } : undefined}
    >
      {tokens.map((token, idx) => (
        <span
          key={`${token}-${idx}`}
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "bottom",
            marginRight: mode === "words" && idx < tokens.length - 1 ? "0.26em" : 0,
          }}
        >
          <motion.span
            style={{
              display: "inline-block",
              whiteSpace: token === " " ? "pre" : "normal",
            }}
            variants={tokenVariants}
          >
            {token}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
