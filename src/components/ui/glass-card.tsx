import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { forwardRef, type ReactNode } from "react";

type GlassCardProps = Omit<HTMLMotionProps<"div">, "children"> & {
  glow?: "none" | "cyan" | "violet";
  interactive?: boolean;
  children?: ReactNode;
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, glow = "none", interactive = true, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        whileHover={interactive ? { y: -3, transition: { duration: 0.25 } } : undefined}
        className={cn(
          "glass relative overflow-hidden rounded-3xl p-6",
          glow === "cyan" && "neon-cyan",
          glow === "violet" && "neon-violet",
          className,
        )}
        {...props}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/40 to-transparent" />
        {children}
      </motion.div>
    );
  },
);
GlassCard.displayName = "GlassCard";
