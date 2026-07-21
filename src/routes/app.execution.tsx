import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useForge, priorityColor, last7DayScores, last30DayScores, type Task } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, Zap, Flame, X, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import confetti from "canvas-confetti";

export const Route = createFileRoute("/app/execution")({
  head: () => ({ meta: [{ title: "Execution — Apex" }] }),
  component: Execution,
});

type FormState = {
  title: string;
  description: string;
  priority: Task["priority"];
  weight: number;
  deadline: string;
};
const emptyForm = (): FormState => ({ title: "", description: "", priority: "medium", weight: 5, deadline: "" });

function Execution() {
  const { tasks, completeTask, uncompleteTask, addTask, updateTask, removeTask, xp, level } = useForge();
  const score = useForge((s) => s.todayScore());
  const todayXP = useForge((s) => s.todayXP());
  const streak = useForge((s) => s.currentStreak());
  const history = useForge((s) => s.history);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());

  const active = tasks.filter((t) => t.status !== "done");
  const done = tasks.filter((t) => t.status === "done");
  const xpToNext = 500 - (xp % 500);
  const xpPct = ((xp % 500) / 500) * 100;

  const week = last7DayScores(history, score);
  const heat = last30DayScores(history, score);

  const handleToggle = (t: Task) => {
    if (t.status === "done") {
      uncompleteTask(t.id);
    } else {
      completeTask(t.id);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, colors: ["#22d3ee", "#a855f7", "#7dd3fc"] });
    }
  };

  const openNew = () => { setEditingId(null); setForm(emptyForm()); setModalOpen(true); };
  const openEdit = (t: Task) => {
    setEditingId(t.id);
    setForm({
      title: t.title,
      description: t.description ?? "",
      priority: t.priority,
      weight: t.weight,
      deadline: t.deadline ? t.deadline.slice(0, 10) : "",
    });
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditingId(null); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      priority: form.priority,
      weight: form.weight,
      deadline: form.deadline ? new Date(form.deadline + "T23:59:59").toISOString() : undefined,
    };
    if (editingId) updateTask(editingId, payload);
    else addTask(payload);
    closeModal();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Execution</div>
          <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">Execute today.</h1>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.03] transition"
        >
          <Plus className="h-4 w-4" /> New task
        </button>
      </div>

      {/* Metrics */}
      <div className="grid gap-6 lg:grid-cols-4">
        <GlassCard glow="cyan" className="lg:col-span-2">
          <div className="flex items-center gap-6">
            <ProgressRing value={score} size={140} stroke={10} label={`${score}%`} sublabel="Today" gradientId="exec-page-ring" />
            <div className="flex-1">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Weekly progress</div>
              <div className="mt-3 flex gap-1.5">
                {week.map((h, i) => (
                  <div key={i} className="flex-1" title={`${h.date} · ${h.score}%`}>
                    <div className="h-16 rounded-md" style={{
                      background: `linear-gradient(to top, oklch(0.85 0.18 210 / ${0.2 + (h.score/100)*0.7}) 0%, transparent 100%)`,
                      border: "1px solid oklch(1 0 0 / 0.06)",
                    }} />
                    <div className="mt-1 text-center text-[10px] text-muted-foreground">{new Date(h.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" })[0]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground"><Zap className="h-3 w-3" /> XP</div>
          <div className="mt-3 font-display text-3xl text-gradient-cyan">L{level}</div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
            <motion.div initial={{ width: 0 }} animate={{ width: `${xpPct}%` }} transition={{ duration: 1 }}
              className="h-full rounded-full bg-gradient-to-r from-cyan to-violet" />
          </div>
          <div className="mt-2 text-xs text-muted-foreground">+{todayXP} today · {xpToNext} to next</div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-orange-300"><Flame className="h-3 w-3" /> Streak</div>
          <div className="mt-3 flex items-baseline gap-2">
            <div className="font-display text-4xl">{streak}</div>
            <div className="text-sm text-muted-foreground">days</div>
          </div>
          <div className="mt-3 text-2xl animate-flame origin-bottom inline-block">🔥</div>
        </GlassCard>
      </div>

      {/* Heatmap */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">30-day heatmap</div>
          <div className="text-xs text-muted-foreground">Darker = higher score</div>
        </div>
        <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: "repeat(30, minmax(0, 1fr))" }}>
          {heat.map((h) => (
            <div
              key={h.date}
              title={`${new Date(h.date + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · ${h.score}%`}
              className="aspect-square rounded-sm border border-white/5"
              style={{ background: `oklch(0.85 0.18 210 / ${0.08 + (h.score/100) * 0.55})` }}
            />
          ))}
        </div>
      </GlassCard>

      {/* Task list */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-xl">Active · {active.length}</h2>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {active.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  onToggle={() => handleToggle(t)}
                  onEdit={() => openEdit(t)}
                  onRemove={() => removeTask(t.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-display text-xl text-muted-foreground">Completed · {done.length}</h2>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {done.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  onToggle={() => handleToggle(t)}
                  onEdit={() => openEdit(t)}
                  onRemove={() => removeTask(t.id)}
                  completed
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add / Edit modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeModal} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md" />
            <motion.form
              onSubmit={submit}
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass-strong fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-xl">{editingId ? "Edit task" : "New task"}</h3>
                <button type="button" onClick={closeModal}><X className="h-4 w-4" /></button>
              </div>
              <input
                autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="What are you executing?"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan/60"
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Notes (optional)"
                rows={2}
                className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-cyan/60"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="text-xs text-muted-foreground">Priority
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Task["priority"] })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none">
                    <option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">Weight ({form.weight})
                  <input type="range" min={1} max={10} value={form.weight} onChange={(e) => setForm({ ...form, weight: +e.target.value })}
                    className="mt-2 w-full accent-cyan" />
                </label>
              </div>
              <label className="mt-3 block text-xs text-muted-foreground">Deadline
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none" />
              </label>
              <button type="submit" className="mt-6 w-full rounded-full bg-gradient-to-r from-cyan to-violet py-3 font-semibold text-slate-950">
                {editingId ? "Save changes" : "Add task"}
              </button>
            </motion.form>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function TaskRow({
  task, onToggle, onEdit, onRemove, completed,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
  completed?: boolean;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 300, scale: 0.8, transition: { duration: 0.4 } }}
      className={`glass group relative overflow-hidden rounded-2xl p-4 ${completed ? "opacity-70" : ""}`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={onToggle}
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition ${
            completed ? "border-cyan/70 bg-cyan/20" : "border-white/20 hover:border-cyan hover:bg-cyan/20"
          }`}
          aria-label={completed ? "Mark incomplete" : "Complete task"}
        >
          <Check className={`h-3 w-3 transition ${completed ? "text-cyan opacity-100" : "opacity-0 group-hover:opacity-70"}`} />
        </button>
        <div className="min-w-0 flex-1">
          <div className={`font-medium ${completed ? "line-through text-muted-foreground" : ""}`}>{task.title}</div>
          {task.description && <div className="mt-0.5 text-xs text-muted-foreground">{task.description}</div>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className={`rounded-full border px-2 py-0.5 ${priorityColor(task.priority)}`}>{task.priority}</span>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-muted-foreground">×{task.weight}</span>
            {task.deadline && <span className="rounded-full border border-white/10 px-2 py-0.5 text-muted-foreground">{new Date(task.deadline).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>}
            {completed && <span className="rounded-full border border-cyan/30 bg-cyan/10 px-2 py-0.5 text-cyan">+{task.weight * 25} XP</span>}
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button onClick={onEdit} className="rounded-md p-1.5 hover:bg-white/10" aria-label="Edit task">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={onRemove} className="rounded-md p-1.5 hover:bg-red-500/20 hover:text-red-300" aria-label="Delete task">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
