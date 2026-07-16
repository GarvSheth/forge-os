import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useForge } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Rocket, Target, CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";
import confetti from "canvas-confetti";

export const Route = createFileRoute("/app/missions")({
  head: () => ({ meta: [{ title: "Missions — Apex" }] }),
  component: MissionsPage,
});

function MissionsPage() {
  const { missions, launchMission, toggleMilestone } = useForge();
  const active = missions.find((m) => m.active);
  const archive = missions.filter((m) => !m.active);
  const [launching, setLaunching] = useState<string | null>(null);

  const doLaunch = (id: string) => {
    setLaunching(id);
    setTimeout(() => {
      launchMission(id);
      confetti({ particleCount: 140, spread: 100, origin: { y: 0.5 }, colors: ["#22d3ee", "#a855f7", "#fbbf24"] });
      setLaunching(null);
    }, 1800);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Missions</div>
        <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">Your active target.</h1>
      </div>

      {/* Current mission — hero */}
      {active && (
        <GlassCard glow="cyan" className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-cyan/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-violet/10 blur-3xl" />
          <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan"><Rocket className="h-3 w-3" /> Active mission</div>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-tight">{active.title}</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">{active.description}</p>
              <div className="mt-6 flex flex-wrap gap-6 text-sm">
                <div><div className="text-[10px] uppercase tracking-widest text-muted-foreground">Days remaining</div>
                  <div className="mt-1 font-display text-3xl">{Math.max(0, Math.round((new Date(active.targetDate).getTime() - Date.now()) / 86400000))}</div>
                </div>
                <div><div className="text-[10px] uppercase tracking-widest text-muted-foreground">Milestones</div>
                  <div className="mt-1 font-display text-3xl">{active.milestones.filter((m) => m.done).length}/{active.milestones.length}</div>
                </div>
                <div><div className="text-[10px] uppercase tracking-widest text-muted-foreground">Target date</div>
                  <div className="mt-1 font-display text-xl">{new Date(active.targetDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</div>
                </div>
              </div>
            </div>
            <ProgressRing value={active.progress} size={200} stroke={14} label={`${active.progress}%`} sublabel="Complete" gradientId="mission-active-ring" />
          </div>
          <div className="relative mt-8 grid gap-2 border-t border-white/10 pt-6 md:grid-cols-2">
            {active.milestones.map((m) => (
              <button
                key={m.id}
                onClick={() => toggleMilestone(active.id, m.id)}
                className="glass flex items-center gap-3 rounded-xl p-3 text-left transition hover:border-cyan/40"
              >
                {m.done ? <CheckCircle2 className="h-5 w-5 text-cyan shrink-0" /> : <Circle className="h-5 w-5 text-muted-foreground shrink-0" />}
                <span className={m.done ? "line-through text-muted-foreground" : ""}>{m.title}</span>
              </button>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Mission archive */}
      <div>
        <h2 className="mb-4 font-display text-xl">Mission archive</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {archive.map((m) => (
            <motion.div
              key={m.id}
              animate={launching === m.id ? {
                y: [-4, -20, -400], scale: [1, 1.02, 0.6], opacity: [1, 1, 0],
                rotate: [0, -3, 8],
              } : {}}
              transition={{ duration: 1.8, ease: [0.6, 0, 0.9, 0.9] }}
              className="glass relative overflow-hidden rounded-3xl p-6"
            >
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                <Target className="h-3 w-3" /> Mission
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{m.description}</p>
              <div className="mt-4 text-xs text-muted-foreground">{m.milestones.length} milestones</div>
              <div className="mt-5">
                <button
                  onClick={() => doLaunch(m.id)}
                  disabled={launching !== null}
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-cyan to-violet px-4 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.02] transition disabled:opacity-60"
                >
                  <AnimatePresence>
                    {launching === m.id && (
                      <motion.div
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: -80, opacity: [0, 1, 0] }}
                        transition={{ duration: 1.5 }}
                        className="absolute left-1/2 -translate-x-1/2"
                      >
                        <Rocket className="h-6 w-6 text-slate-950" />
                        <div className="mx-auto mt-1 h-16 w-2 rounded-full bg-gradient-to-b from-orange-500 via-yellow-300 to-transparent animate-flame" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <Rocket className="h-4 w-4" />
                  {launching === m.id ? "Launching…" : "Launch Mission"}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
