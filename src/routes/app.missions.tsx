import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  useForge,
  activeMissions,
  upcomingMissions,
  expiredMissions,
  type Mission,
} from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Target, CheckCircle2, Circle, Plus, X, Trash2, Calendar, Clock } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/app/missions")({
  head: () => ({ meta: [{ title: "Missions — Apex" }] }),
  component: MissionsPage,
});

const todayISO = () => new Date().toISOString().slice(0, 10);
const daysBetween = (from: Date, to: Date) =>
  Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 86400000));

function MissionsPage() {
  const missions = useForge((s) => s.missions);
  const addMission = useForge((s) => s.addMission);
  const removeMission = useForge((s) => s.removeMission);
  const toggleMilestone = useForge((s) => s.toggleMilestone);

  const active = activeMissions(missions);
  const upcoming = upcomingMissions(missions);
  const expired = expiredMissions(missions);

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: todayISO(),
    endDate: "",
    milestones: "",
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.endDate) return;
    addMission({
      title: form.title.trim(),
      description: form.description.trim(),
      startDate: new Date(form.startDate).toISOString(),
      targetDate: new Date(form.endDate + "T23:59:59").toISOString(),
      milestones: form.milestones.split("\n").map((s) => s.trim()).filter(Boolean),
    });
    setForm({ title: "", description: "", startDate: todayISO(), endDate: "", milestones: "" });
    setAdding(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Missions</div>
          <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">Active targets.</h1>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.03] transition"
        >
          <Plus className="h-4 w-4" /> New target
        </button>
      </div>

      {/* Active targets */}
      <section>
        <h2 className="mb-4 font-display text-xl">Active · {active.length}</h2>
        {active.length === 0 ? (
          <GlassCard>
            <p className="text-sm text-muted-foreground">
              No active targets right now. Create one — it will appear here automatically when today falls between its start and end date.
            </p>
          </GlassCard>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {active.map((m) => (
              <ActiveMissionCard key={m.id} mission={m} onToggle={toggleMilestone} onRemove={removeMission} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl text-muted-foreground">Upcoming · {upcoming.length}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((m) => (
              <ArchiveCard key={m.id} mission={m} tone="upcoming" onRemove={removeMission} />
            ))}
          </div>
        </section>
      )}

      {/* Completed / Expired */}
      {expired.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl text-muted-foreground">Completed / Expired · {expired.length}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {expired.map((m) => (
              <ArchiveCard key={m.id} mission={m} tone={m.progress >= 100 ? "completed" : "expired"} onRemove={removeMission} />
            ))}
          </div>
        </section>
      )}

      {/* Add modal */}
      <AnimatePresence>
        {adding && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setAdding(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md"
            />
            <motion.form
              onSubmit={submit}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-strong fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-xl">New target</h3>
                <button type="button" onClick={() => setAdding(false)}><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-3">
                <input
                  autoFocus required value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Title"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan/60"
                />
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Description"
                  rows={2}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-cyan/60"
                />
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs text-muted-foreground">Start date
                    <input type="date" required value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none" />
                  </label>
                  <label className="text-xs text-muted-foreground">End date
                    <input type="date" required value={form.endDate} min={form.startDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none" />
                  </label>
                </div>
                <label className="text-xs text-muted-foreground">Objectives (one per line)
                  <textarea rows={4} value={form.milestones}
                    onChange={(e) => setForm({ ...form, milestones: e.target.value })}
                    placeholder={"Ship MVP\nOnboard first 10 users\nRelease v1"}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none focus:border-cyan/60" />
                </label>
              </div>
              <button type="submit" className="mt-6 w-full rounded-full bg-gradient-to-r from-cyan to-violet py-3 font-semibold text-slate-950">
                Create target
              </button>
            </motion.form>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActiveMissionCard({
  mission,
  onToggle,
  onRemove,
}: {
  mission: Mission;
  onToggle: (missionId: string, milestoneId: string) => void;
  onRemove: (id: string) => void;
}) {
  const start = new Date(mission.startDate);
  const end = new Date(mission.targetDate);
  const remaining = daysBetween(new Date(), end);
  const totalDuration = daysBetween(start, end);
  const progress = mission.milestones.length > 0
    ? Math.round((mission.milestones.filter((m) => m.done).length / mission.milestones.length) * 100)
    : mission.progress;

  return (
    <GlassCard glow="cyan" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan/10 blur-3xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan">
            <Target className="h-3 w-3" /> Active
          </div>
          <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">{mission.title}</h3>
          {mission.description && <p className="mt-1 text-sm text-muted-foreground">{mission.description}</p>}
        </div>
        <div className="flex flex-col items-end gap-2">
          <ProgressRing value={progress} size={90} stroke={8} label={`${progress}%`} sublabel="Done" gradientId={`ring-${mission.id}`} />
          <button
            onClick={() => onRemove(mission.id)}
            className="text-muted-foreground opacity-40 hover:text-red-300 hover:opacity-100 transition"
            aria-label="Delete target"
          ><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      <div className="relative mt-5 grid grid-cols-3 gap-3 border-t border-white/5 pt-4 text-xs">
        <div>
          <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground"><Calendar className="h-3 w-3" /> Duration</div>
          <div className="mt-1 font-display text-lg">{totalDuration}d</div>
        </div>
        <div>
          <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground"><Clock className="h-3 w-3" /> Remaining</div>
          <div className="mt-1 font-display text-lg">{remaining}d</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Ends</div>
          <div className="mt-1 text-sm">{end.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</div>
        </div>
      </div>

      {mission.milestones.length > 0 && (
        <div className="relative mt-4 grid gap-2 border-t border-white/5 pt-4">
          {mission.milestones.map((m) => (
            <button
              key={m.id}
              onClick={() => onToggle(mission.id, m.id)}
              className="glass flex items-center gap-3 rounded-xl p-2.5 text-left text-sm transition hover:border-cyan/40"
            >
              {m.done
                ? <CheckCircle2 className="h-4 w-4 text-cyan shrink-0" />
                : <Circle className="h-4 w-4 text-muted-foreground shrink-0" />}
              <span className={m.done ? "line-through text-muted-foreground" : ""}>{m.title}</span>
            </button>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

function ArchiveCard({
  mission,
  tone,
  onRemove,
}: {
  mission: Mission;
  tone: "upcoming" | "completed" | "expired";
  onRemove: (id: string) => void;
}) {
  const start = new Date(mission.startDate);
  const end = new Date(mission.targetDate);
  const badge = tone === "upcoming" ? "text-cyan" : tone === "completed" ? "text-emerald-300" : "text-muted-foreground";
  const label = tone === "upcoming" ? "Upcoming" : tone === "completed" ? "Completed" : "Expired";
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-5 opacity-90">
      <div className="flex items-center justify-between">
        <div className={`text-[10px] uppercase tracking-widest ${badge}`}>{label}</div>
        <button onClick={() => onRemove(mission.id)} className="opacity-40 hover:opacity-100 transition">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <h3 className="mt-2 font-display text-lg font-semibold">{mission.title}</h3>
      {mission.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{mission.description}</p>}
      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{start.toLocaleDateString(undefined, { month: "short", day: "numeric" })} → {end.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
        <span>{mission.progress}%</span>
      </div>
    </div>
  );
}
