import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Background } from "@/components/scene/Background";
import { FloatingNav } from "@/components/nav/FloatingNav";
import { MissionAI } from "@/components/scene/MissionAI";
import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useForge } from "@/lib/store";

export const Route = createFileRoute("/app")({
  component: AppShell,
});

function AppShell() {
  const ensureRollover = useForge((s) => s.ensureRollover);
  useEffect(() => {
    ensureRollover();
    const id = setInterval(ensureRollover, 60_000);
    return () => clearInterval(id);
  }, [ensureRollover]);
  return (
    <div className="relative min-h-screen">
      <Background />
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-30 flex items-center justify-between px-6 py-5 md:px-10"
      >
        <Link to="/" className="flex items-center gap-2 font-display text-base font-semibold">
          <div className="grid h-8 w-8 place-items-center rounded-lg glass neon-cyan">
            <Sparkles className="h-4 w-4 text-cyan" />
          </div>
          Apex
        </Link>
        <div className="hidden items-center gap-4 text-[10px] uppercase tracking-[0.25em] text-muted-foreground md:flex">
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online</span>
          <span className="font-mono">{new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
        </div>
      </motion.header>
      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-36 pt-4 md:px-10">
        <Outlet />
      </main>
      <FloatingNav />
      <MissionAI />
    </div>
  );
}
