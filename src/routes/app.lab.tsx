import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { useForge, categoryMeta, type Idea, type IdeaCategory } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Plus, ExternalLink, X, FileText, Wrench, Flame } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/app/lab")({
  head: () => ({ meta: [{ title: "Forge Lab — Apex" }] }),
  component: Lab,
});

const APEX_PARENT = "https://app.notion.com/p/39f7d92cc5b381d79fe5d0ee744be555";

function Lab() {
  const { ideas, addIdea, removeIdea } = useForge();
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<Idea | null>(null);
  const [form, setForm] = useState({ title: "", category: "startup" as IdeaCategory, priority: 60, impact: 7, effort: 5, notes: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addIdea({ ...form, planningUrl: APEX_PARENT, implementUrl: APEX_PARENT });
    setForm({ title: "", category: "startup", priority: 60, impact: 7, effort: 5, notes: "" });
    setAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Forge Lab</div>
          <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">Priority queue.</h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">Every opportunity ranked. Highest priority always surfaces first. Planning &amp; implementation live in Notion.</p>
        </div>
        <button onClick={() => setAdding(true)} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.03] transition">
          <Plus className="h-4 w-4" /> New idea
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {ideas.map((idea, idx) => {
            const cat = categoryMeta[idea.category];
            const isTop = idx === 0;
            return (
              <motion.div
                key={idea.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4 }}
                className={`glass group relative flex flex-col overflow-hidden rounded-3xl p-5 ${isTop ? "neon-cyan" : ""}`}
              >
                {isTop && (
                  <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-cyan/20 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-cyan">
                    <Flame className="h-3 w-3" /> Top
                  </div>
                )}
                <button onClick={() => setSelected(idea)} className="text-left">
                  <div className={`inline-flex items-center rounded-full border border-white/10 bg-gradient-to-r ${cat.color} px-2.5 py-1 text-[10px] uppercase tracking-widest`}>
                    {cat.label}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{idea.title}</h3>
                  <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2">{idea.notes}</p>
                </button>

                <div className="mt-4 flex items-center gap-3 text-xs">
                  <div className="flex-1">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Priority</div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-gradient-to-r from-cyan to-violet" style={{ width: `${idea.priority}%` }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Impact</div>
                    <div className="font-display text-sm">{idea.impact}/10</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Effort</div>
                    <div className="font-display text-sm">{idea.effort}/10</div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <a href={idea.planningUrl ?? APEX_PARENT} target="_blank" rel="noreferrer"
                    className="glass flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition hover:border-cyan/40 hover:text-cyan">
                    <FileText className="h-3.5 w-3.5" /> Planning <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                  <a href={idea.implementUrl ?? APEX_PARENT} target="_blank" rel="noreferrer"
                    className="glass flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition hover:border-violet/40 hover:text-violet">
                    <Wrench className="h-3.5 w-3.5" /> Implement <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </div>

                <button onClick={() => removeIdea(idea.id)} className="absolute right-3 top-3 opacity-0 transition group-hover:opacity-60 hover:opacity-100">
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass-strong fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl p-8"
            >
              <button onClick={() => setSelected(null)} className="absolute right-4 top-4"><X className="h-4 w-4" /></button>
              <div className={`inline-flex items-center rounded-full border border-white/10 bg-gradient-to-r ${categoryMeta[selected.category].color} px-2.5 py-1 text-[10px] uppercase tracking-widest`}>
                {categoryMeta[selected.category].label}
              </div>
              <h2 className="mt-3 font-display text-2xl font-semibold">{selected.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{selected.notes}</p>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <div className="glass rounded-xl p-3"><div className="text-[10px] uppercase tracking-widest text-muted-foreground">Priority</div><div className="mt-1 font-display text-xl text-gradient-cyan">{selected.priority}</div></div>
                <div className="glass rounded-xl p-3"><div className="text-[10px] uppercase tracking-widest text-muted-foreground">Impact</div><div className="mt-1 font-display text-xl">{selected.impact}/10</div></div>
                <div className="glass rounded-xl p-3"><div className="text-[10px] uppercase tracking-widest text-muted-foreground">Effort</div><div className="mt-1 font-display text-xl">{selected.effort}/10</div></div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <a href={selected.planningUrl ?? APEX_PARENT} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan/80 to-cyan/40 py-3 text-sm font-semibold text-slate-950">
                  <FileText className="h-4 w-4" /> Open Planning
                </a>
                <a href={selected.implementUrl ?? APEX_PARENT} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet/80 to-violet/40 py-3 text-sm font-semibold text-slate-950">
                  <Wrench className="h-4 w-4" /> Open Implement
                </a>
              </div>
              <p className="mt-3 text-center text-[10px] text-muted-foreground">Opens in Notion · Apex workspace</p>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add idea modal */}
      <AnimatePresence>
        {adding && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setAdding(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md" />
            <motion.form onSubmit={submit}
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass-strong fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 font-display text-xl">
                  <FlaskConical className="h-5 w-5 text-cyan" /> New idea
                </div>
                <button type="button" onClick={() => setAdding(false)}><X className="h-4 w-4" /></button>
              </div>
              <input autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Idea title"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan/60" />
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Quick notes…" rows={3}
                className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-cyan/60" />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-xs text-muted-foreground">Category
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as IdeaCategory })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none">
                    {(Object.keys(categoryMeta) as IdeaCategory[]).map((k) => <option key={k} value={k}>{categoryMeta[k].label}</option>)}
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">Priority ({form.priority})
                  <input type="range" min={1} max={100} value={form.priority} onChange={(e) => setForm({ ...form, priority: +e.target.value })}
                    className="mt-2 w-full accent-cyan" />
                </label>
                <label className="text-xs text-muted-foreground">Impact ({form.impact})
                  <input type="range" min={1} max={10} value={form.impact} onChange={(e) => setForm({ ...form, impact: +e.target.value })}
                    className="mt-2 w-full accent-cyan" />
                </label>
                <label className="text-xs text-muted-foreground">Effort ({form.effort})
                  <input type="range" min={1} max={10} value={form.effort} onChange={(e) => setForm({ ...form, effort: +e.target.value })}
                    className="mt-2 w-full accent-cyan" />
                </label>
              </div>
              <p className="mt-3 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 text-[11px] text-muted-foreground">
                Planning &amp; Implement buttons will link to your <span className="text-cyan">Apex</span> Notion workspace.
              </p>
              <button type="submit" className="mt-5 w-full rounded-full bg-gradient-to-r from-cyan to-violet py-3 font-semibold text-slate-950">
                Add to Forge Lab
              </button>
            </motion.form>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
