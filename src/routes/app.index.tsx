import { createFileRoute, Link } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  useForge, priorityColor, categoryMeta,
  activeMissions, last7DayScores,
} from "@/lib/store";
import { motion } from "framer-motion";
import { Rocket, Flame, Zap, Target, Lightbulb, Timer, Play, Trophy, Activity, Sparkles, ChevronRight } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Command Center — Apex" }] }),
  component: CommandCenter,
});

function CommandCenter() {
  const { tasks, missions, ideas, xp, level, longestStreak, history, focusMinutes } = useForge();
  const score = useForge((s) => s.todayScore());
  const todayXP = useForge((s) => s.todayXP());
  const streak = useForge((s) => s.currentStreak());

  const activeList = activeMissions(missions);
  const activeMission = activeList[0];
  const topTask = [...tasks].filter((t) => t.status !== "done").sort((a, b) => b.weight - a.weight)[0];
  const topIdea = ideas[0];
  const completed = tasks.filter((t) => t.status === "done").length;
  const pending = tasks.filter((t) => t.status !== "done").length;
  const activeProjects = activeList.length;
  const daysLeft = activeMission ? Math.max(0, Math.round((new Date(activeMission.targetDate).getTime() - Date.now()) / 86400000)) : 0;
  const nextMilestone = activeMission?.milestones.find((m) => !m.done);
  const productivityStatus = score >= 85 ? "Excellent" : score >= 65 ? "Strong" : score >= 40 ? "Steady" : "Warming up";

  const week = last7DayScores(history, score);
  const chartData = week.map((d) => ({
    date: d.date,
    label: new Date(d.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" }),
    score: d.score,
  }));
  const weekAvg = Math.round(chartData.reduce((a, d) => a + d.score, 0) / chartData.length);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Command Center</div>
          <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">Welcome back, Operator.</h1>
        </div>
        <div className="glass rounded-2xl px-5 py-3 text-right">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Level</div>
          <div className="font-display text-2xl text-gradient-cyan">L{level}</div>
          <div className="text-xs text-muted-foreground">{xp.toLocaleString()} XP</div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Active mission — spans 2 */}
        <GlassCard glow="cyan" className="lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan"><Rocket className="h-3 w-3" /> Active mission</div>
              <h2 className="mt-2 font-display text-3xl font-semibold leading-tight">{activeMission?.title ?? "No mission active"}</h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">{activeMission?.description}</p>
            </div>
            <ProgressRing value={activeMission?.progress ?? 0} size={120} stroke={10} label={`${activeMission?.progress ?? 0}%`} sublabel="Complete" gradientId="mission-ring" />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/5 pt-5 text-sm">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Days remaining</div>
              <div className="mt-1 font-display text-2xl">{daysLeft}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Next milestone</div>
              <div className="mt-1 line-clamp-1 text-sm text-foreground">{nextMilestone?.title ?? "All complete"}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Milestones</div>
              <div className="mt-1 font-display text-2xl">
                {activeMission?.milestones.filter((m) => m.done).length}/{activeMission?.milestones.length}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Daily execution score */}
        <GlassCard glow="violet">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-violet"><Zap className="h-3 w-3" /> Execution score</div>
          <div className="mt-4 flex flex-col items-center">
            <ProgressRing value={score} size={180} stroke={12} label={`${score}%`} sublabel={productivityStatus} gradientId="exec-ring" />
            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> +{todayXP} XP today</span>
              <span>{completed}/{tasks.length} tasks</span>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Streak */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-orange-300"><Flame className="h-3 w-3" /> Current streak</div>
            <div className="text-2xl">🔥</div>
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <div className="font-display text-6xl font-semibold text-gradient-cyan">{streak}</div>
            <div className="text-sm text-muted-foreground">days</div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>Longest: {longestStreak}d</span>
            <span>Weekly: 6/7</span>
          </div>
          <div className="mt-4 flex gap-1.5">
            {chartData.map((h, i) => (
              <div key={i} className="h-8 flex-1 rounded-md" style={{
                background: `linear-gradient(to top, oklch(0.85 0.18 210 / ${0.15 + (h.score / 100) * 0.6}), transparent)`,
                border: "1px solid oklch(1 0 0 / 0.06)",
              }} title={`${h.date} · ${h.score}%`} />
            ))}
          </div>
        </GlassCard>

        {/* Productivity analytics — last 7 days */}
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground"><Activity className="h-3 w-3" /> Productivity · last 7 days</div>
            <div className="text-xs text-muted-foreground">7d avg <span className="text-cyan">{weekAvg}%</span></div>
          </div>
          <div className="mt-4 h-40">
            <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="area-cyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.85 0.18 210)" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="oklch(0.85 0.18 210)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "rgba(10,20,35,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: "#94a3b8" }}
                  formatter={(v: number) => [`${v}%`, "Completion"]}
                />
                <Area type="monotone" dataKey="score" stroke="oklch(0.85 0.18 210)" strokeWidth={2} fill="url(#area-cyan)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3 border-t border-white/5 pt-3 text-center text-xs">
            <div><div className="font-display text-lg">{completed}</div><div className="text-muted-foreground">Completed</div></div>
            <div><div className="font-display text-lg">{pending}</div><div className="text-muted-foreground">Pending</div></div>
            <div><div className="font-display text-lg">{weekAvg}%</div><div className="text-muted-foreground">7d avg</div></div>
            <div><div className="font-display text-lg">{focusMinutes}m</div><div className="text-muted-foreground">Focus</div></div>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top priority task */}
        <GlassCard>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan"><Target className="h-3 w-3" /> Highest priority</div>
          {topTask ? (
            <>
              <h3 className="mt-2 font-display text-xl font-semibold">{topTask.title}</h3>
              {topTask.description && <p className="mt-1 text-sm text-muted-foreground">{topTask.description}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-full border px-2.5 py-1 ${priorityColor(topTask.priority)}`}>{topTask.priority}</span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-muted-foreground">Weight ×{topTask.weight}</span>
                {topTask.deadline && (
                  <span className="rounded-full border border-white/10 px-2.5 py-1 text-muted-foreground">
                    Due {new Date(topTask.deadline).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                )}
              </div>
              <Link to="/app/execution" className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-4 py-2 text-sm font-semibold text-slate-950 hover:scale-[1.02] transition">
                <Play className="h-3.5 w-3.5" /> Start
              </Link>
            </>
          ) : <p className="mt-3 text-sm text-muted-foreground">All clear.</p>}
        </GlassCard>

        {/* Top opportunity */}
        <GlassCard>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-violet"><Lightbulb className="h-3 w-3" /> Top opportunity</div>
          {topIdea && (
            <>
              <h3 className="mt-2 font-display text-xl font-semibold">{topIdea.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{topIdea.notes}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-full border border-white/10 bg-gradient-to-r ${categoryMeta[topIdea.category].color} px-2.5 py-1`}>
                  {categoryMeta[topIdea.category].label}
                </span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-muted-foreground">Priority {topIdea.priority}</span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-muted-foreground">Impact {topIdea.impact}/10</span>
              </div>
              <Link to="/app/lab" className="mt-5 inline-flex items-center gap-2 text-sm text-cyan hover:underline">
                Open Forge Lab <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </GlassCard>
      </div>

      {/* Timeline */}
      <GlassCard>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground"><Timer className="h-3 w-3" /> Timeline</div>
        <div className="relative mt-6 pl-6">
          <div className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-cyan/60 via-violet/40 to-transparent" />
          {[
            { when: "Today", title: topTask?.title ?? "Focus block", tone: "text-cyan" },
            { when: "Tomorrow", title: "Deep work — attention benchmarks", tone: "text-cyan" },
            { when: `In ${daysLeft}d`, title: `Mission target: ${activeMission?.title}`, tone: "text-violet" },
            { when: "+30d", title: "Focus Timer beta launch", tone: "text-muted-foreground" },
            { when: "+90d", title: "Newsletter issue #12", tone: "text-muted-foreground" },
          ].map((e, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              className="relative mb-4 last:mb-0"
            >
              <div className="absolute -left-[18px] top-1.5 h-2.5 w-2.5 rounded-full bg-cyan neon-cyan" />
              <div className={`text-[10px] uppercase tracking-widest ${e.tone}`}>{e.when}</div>
              <div className="text-sm">{e.title}</div>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* System overview */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground">
          <Sparkles className="h-3 w-3" /> System overview
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {[
            { label: "Tasks done", value: completed, icon: Trophy },
            { label: "Current XP", value: xp.toLocaleString(), icon: Zap },
            { label: "Ideas queued", value: ideas.length, icon: Lightbulb },
            { label: "Research", value: ideas.filter((i) => i.category === "research").length, icon: Activity },
            { label: "Projects", value: activeProjects, icon: Target },
            { label: "Focus min", value: focusMinutes, icon: Timer },
            { label: "Completion", value: `${Math.round((completed / Math.max(tasks.length, 1)) * 100)}%`, icon: ChevronRight },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-4"
            >
              <s.icon className="h-4 w-4 text-cyan/70" />
              <div className="mt-2 font-display text-2xl">{s.value}</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
