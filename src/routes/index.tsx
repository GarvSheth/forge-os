import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Background } from "@/components/scene/Background";
import { Rocket, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [launching, setLaunching] = useState(false);

  const launch = () => {
    setLaunching(true);
    setTimeout(() => navigate({ to: "/app" }), 1600);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Background intense />

      {/* Top nav strip */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <div className="grid h-8 w-8 place-items-center rounded-lg glass neon-cyan">
            <Sparkles className="h-4 w-4 text-cyan" />
          </div>
          Apex
        </div>
        <div className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> System online</span>
          <span>v0.1 · personal os</span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-96px)] max-w-6xl flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-muted-foreground"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cyan animate-pulse" />
          Personal Operating System
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-7xl font-bold leading-[0.95] tracking-tight md:text-9xl"
        >
          <span className="text-gradient-cyan">Apex</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="mt-6 max-w-xl text-lg text-muted-foreground md:text-xl"
        >
          Forge your future. <span className="text-foreground">Execute today.</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55 }}
          className="mt-14"
        >
          <button
            onClick={launch}
            disabled={launching}
            className="group relative inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-cyan via-cyan-glow to-violet px-9 py-4 text-base font-semibold text-slate-950 transition-transform hover:scale-[1.03] active:scale-[0.98] neon-cyan"
          >
            <span className="absolute inset-0 rounded-full bg-white/20 opacity-0 blur-xl transition-opacity group-hover:opacity-40" />
            <Rocket className="h-5 w-5" />
            Launch Apex
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-20 grid grid-cols-3 gap-8 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground md:gap-16"
        >
          <div><div className="font-display text-2xl text-foreground">3</div>Command surfaces</div>
          <div><div className="font-display text-2xl text-foreground">∞</div>Missions</div>
          <div><div className="font-display text-2xl text-foreground">1</div>You</div>
        </motion.div>
      </main>

      {/* Launch cinematic overlay */}
      <AnimatePresence>
        {launching && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xl"
            />
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 1, 60], opacity: [0, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.4, 1], ease: [0.6, 0.05, 0.9, 0.9] }}
              className="fixed left-1/2 top-1/2 z-[51] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background: "radial-gradient(circle, oklch(0.95 0.2 200) 0%, oklch(0.85 0.22 250) 40%, transparent 70%)",
                filter: "blur(4px)",
              }}
            />
            <motion.div
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: "-140vh", opacity: [1, 1, 0] }}
              transition={{ duration: 1.4, ease: [0.5, 0, 0.75, 0] }}
              className="fixed left-1/2 bottom-24 z-[52] -translate-x-1/2"
            >
              <div className="relative">
                <Rocket className="h-16 w-16 text-cyan" style={{ filter: "drop-shadow(0 0 20px oklch(0.9 0.2 200))" }} />
                <div className="absolute left-1/2 top-full h-24 w-4 -translate-x-1/2 rounded-full bg-gradient-to-b from-orange-400 via-cyan to-transparent animate-flame" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
