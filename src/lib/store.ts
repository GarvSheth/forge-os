import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Priority = "critical" | "high" | "medium" | "low";
export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  weight: number;
  deadline?: string;
  progress: number;
  status: TaskStatus;
  completedAt?: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export type ObjectiveType = "simple" | "tree";

export interface TreeNode {
  id: string;
  title: string;
  done?: boolean; // for leaves
  children?: TreeNode[]; // presence => folder
  collapsed?: boolean;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  startDate: string; // ISO
  targetDate: string; // ISO (end date)
  progress: number;
  milestones: Milestone[];
  objectiveType?: ObjectiveType;
  tree?: TreeNode[];
  priority?: Priority;
  // legacy fields, kept for backward compat but no longer used to decide active
  active?: boolean;
  archived?: boolean;
}

// ---------- tree helpers ----------
export function treeLeafStats(nodes: TreeNode[] | undefined): { total: number; done: number } {
  let total = 0, done = 0;
  const walk = (ns: TreeNode[]) => {
    for (const n of ns) {
      if (n.children && n.children.length > 0) walk(n.children);
      else { total += 1; if (n.done) done += 1; }
    }
  };
  if (nodes) walk(nodes);
  return { total, done };
}
export function treeProgress(nodes: TreeNode[] | undefined): number {
  const { total, done } = treeLeafStats(nodes);
  return total === 0 ? 0 : Math.round((done / total) * 100);
}
export function missionProgress(m: Mission): number {
  if (m.objectiveType === "tree") return treeProgress(m.tree);
  if (m.milestones && m.milestones.length > 0) {
    return Math.round((m.milestones.filter((x) => x.done).length / m.milestones.length) * 100);
  }
  return m.progress ?? 0;
}

export type IdeaCategory =
  | "startup" | "software" | "research" | "ai"
  | "business" | "content" | "invention" | "inspiration";

export interface Idea {
  id: string;
  title: string;
  category: IdeaCategory;
  priority: number;
  impact: number;
  effort: number;
  notes: string;
  planningUrl?: string;
  implementUrl?: string;
  createdAt: string;
}

export interface DayLog {
  date: string; // yyyy-mm-dd (IST logical day)
  score: number; // 0-100 (final % for that day)
  xp?: number;
  completed?: number;
}

// ---------- IST helpers ----------
// Logical day rolls over at 02:00 IST. We compute the IST date after
// subtracting 2h, so 00:00–01:59 IST still belongs to the previous day.
const IST_OFFSET_MIN = 5 * 60 + 30;
const ROLLOVER_HOUR_IST = 2;

export function istLogicalDate(d: Date = new Date()): string {
  const shifted = new Date(d.getTime() + (IST_OFFSET_MIN - ROLLOVER_HOUR_IST * 60) * 60_000);
  return shifted.toISOString().slice(0, 10);
}
export function istDateOnly(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const shifted = new Date(date.getTime() + IST_OFFSET_MIN * 60_000);
  return shifted.toISOString().slice(0, 10);
}
const addDaysISO = (isoDate: string, n: number) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
};
const uid = () => Math.random().toString(36).slice(2, 10);

// ---------- today's task selection ----------
function isTaskForToday(t: Task, today: string): boolean {
  if (istDateOnly(t.createdAt) === today) return true;
  if (t.deadline && istDateOnly(t.deadline) === today) return true;
  if (t.completedAt && istDateOnly(t.completedAt) === today) return true;
  return false;
}
export function computeTodayScore(tasks: Task[], today = istLogicalDate()): number {
  const todays = tasks.filter((t) => isTaskForToday(t, today));
  if (todays.length === 0) return 0;
  const done = todays.filter((t) => t.status === "done").length;
  return Math.round((done / todays.length) * 100);
}

interface ForgeState {
  tasks: Task[];
  missions: Mission[];
  ideas: Idea[];
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
  lastRolloverDate: string;
  history: DayLog[];
  focusMinutes: number;

  addTask: (t: Omit<Task, "id" | "createdAt" | "progress" | "status">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  completeTask: (id: string) => void;
  uncompleteTask: (id: string) => void;
  removeTask: (id: string) => void;

  addMission: (m: {
    title: string;
    description: string;
    startDate: string;
    targetDate: string;
    milestones: string[];
    objectiveType?: ObjectiveType;
    tree?: TreeNode[];
    priority?: Priority;
  }) => void;
  updateMission: (id: string, patch: Partial<Mission>) => void;
  removeMission: (id: string) => void;
  toggleMilestone: (missionId: string, milestoneId: string) => void;
  setMissionTree: (id: string, tree: TreeNode[]) => void;

  addIdea: (i: Omit<Idea, "id" | "createdAt">) => void;
  updateIdea: (id: string, patch: Partial<Idea>) => void;
  removeIdea: (id: string) => void;

  todayScore: () => number;
  todayXP: () => number;
  currentStreak: () => number;
  scoreForDate: (date: string) => number;
  ensureRollover: () => void;
}

// ---------- seeds ----------
const seedTasks = (): Task[] => {
  const now = new Date();
  const iso = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();
  return [
    { id: uid(), title: "Ship v0.2 of Neural Coding Assistant", description: "Finish local inference pipeline and record demo.", priority: "critical", weight: 10, deadline: iso(0), progress: 60, status: "in-progress", createdAt: iso(0) },
    { id: uid(), title: "Deep work: attention benchmarks", description: "Reproduce FlashAttention v3 baseline.", priority: "high", weight: 8, deadline: iso(0), progress: 20, status: "in-progress", createdAt: iso(0) },
    { id: uid(), title: "Draft newsletter issue #1", description: "Building in Public launch.", priority: "high", weight: 6, deadline: iso(0), progress: 40, status: "in-progress", createdAt: iso(0) },
    { id: uid(), title: "Review Focus Timer waitlist funnel", priority: "medium", weight: 5, deadline: iso(0), progress: 0, status: "todo", createdAt: iso(0) },
    { id: uid(), title: "60 min workout — squats & mobility", priority: "medium", weight: 4, deadline: iso(0), progress: 100, status: "done", completedAt: new Date().toISOString(), createdAt: iso(0) },
    { id: uid(), title: "Read: 'The Beginning of Infinity' — Ch. 4", priority: "low", weight: 3, deadline: iso(0), progress: 100, status: "done", completedAt: new Date().toISOString(), createdAt: iso(0) },
  ];
};

const seedMissions = (): Mission[] => {
  const iso = (d: number) => new Date(Date.now() + d * 86400000).toISOString();
  return [
    {
      id: uid(),
      title: "Ship Neural Coding Assistant v1.0",
      description: "Reach public beta with 100 self-hosted installs and a working local model.",
      startDate: iso(-14), targetDate: iso(30), progress: 42,
      milestones: [
        { id: uid(), title: "Local inference pipeline", done: true },
        { id: uid(), title: "VS Code extension scaffold", done: true },
        { id: uid(), title: "Fine-tune on personal codebase", done: false },
        { id: uid(), title: "Public landing page", done: false },
        { id: uid(), title: "Beta launch to 100 users", done: false },
      ],
    },
    {
      id: uid(), title: "Launch Focus Timer Analytics", description: "From waitlist to paying customers.",
      startDate: iso(-3), targetDate: iso(60), progress: 0,
      milestones: [
        { id: uid(), title: "Menubar MVP", done: false },
        { id: uid(), title: "Weekly report emails", done: false },
        { id: uid(), title: "Stripe integration", done: false },
      ],
    },
    {
      id: uid(), title: "Publish 12 newsletter issues", description: "Build the Building in Public audience.",
      startDate: iso(-7), targetDate: iso(90), progress: 0,
      milestones: [
        { id: uid(), title: "Issue #1", done: false },
        { id: uid(), title: "500 subscribers", done: false },
        { id: uid(), title: "First guest essay", done: false },
      ],
    },
  ];
};

const seedIdeas = (): Idea[] => [
  { id: uid(), title: "Neural Coding Assistant", category: "ai", priority: 96, impact: 10, effort: 8, notes: "Local-first AI pair programmer. Fine-tuned on my own code.", planningUrl: "https://app.notion.com/p/39f7d92cc5b38113b9d3e3082565f383", implementUrl: "https://app.notion.com/p/39f7d92cc5b3811da58ff312616309ca", createdAt: new Date().toISOString() },
  { id: uid(), title: "Focus Timer Analytics", category: "startup", priority: 84, impact: 8, effort: 6, notes: "Menubar pomodoro that tells you *why* your week broke.", planningUrl: "https://app.notion.com/p/39f7d92cc5b3813595c8e7a0d88e88df", implementUrl: "https://app.notion.com/p/39f7d92cc5b381a48e51df72e8729f5a", createdAt: new Date().toISOString() },
  { id: uid(), title: "Efficient Attention Mechanisms", category: "research", priority: 78, impact: 9, effort: 9, notes: "FlashAttention → ring attention → novel variant.", planningUrl: "https://app.notion.com/p/39f7d92cc5b381a0be1eebd36c1221b2", implementUrl: "https://app.notion.com/p/39f7d92cc5b3816f9910c536f8e2021a", createdAt: new Date().toISOString() },
  { id: uid(), title: "Building in Public Newsletter", category: "content", priority: 65, impact: 6, effort: 4, notes: "Weekly essay. Sustainable cadence.", planningUrl: "https://app.notion.com/p/39f7d92cc5b381a8b638ef292f3f0941", implementUrl: "https://app.notion.com/p/39f7d92cc5b381bcb03ee6fd10f197eb", createdAt: new Date().toISOString() },
  { id: uid(), title: "AI research assistant for arXiv", category: "software", priority: 58, impact: 7, effort: 6, notes: "Personal digest that reads papers I care about.", createdAt: new Date().toISOString() },
  { id: uid(), title: "Wearable focus device", category: "invention", priority: 40, impact: 8, effort: 10, notes: "Haptic cues when attention drifts.", createdAt: new Date().toISOString() },
  { id: uid(), title: "Micro-essay: 'Compounding self'", category: "inspiration", priority: 32, impact: 5, effort: 2, notes: "Short manifesto on daily execution.", createdAt: new Date().toISOString() },
];

// upsert today's live score into history (called after any task mutation)
function upsertToday(state: { history: DayLog[]; tasks: Task[] }): DayLog[] {
  const today = istLogicalDate();
  const score = computeTodayScore(state.tasks, today);
  const idx = state.history.findIndex((h) => h.date === today);
  const next = [...state.history];
  const entry: DayLog = {
    date: today,
    score,
    completed: state.tasks.filter((t) => t.completedAt && istDateOnly(t.completedAt) === today).length,
  };
  if (idx >= 0) next[idx] = { ...next[idx], ...entry };
  else next.push(entry);
  return next.sort((a, b) => a.date.localeCompare(b.date));
}

export const useForge = create<ForgeState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks(),
      missions: seedMissions(),
      ideas: seedIdeas(),
      xp: 4820,
      level: 12,
      streak: 3,
      longestStreak: 34,
      lastRolloverDate: istLogicalDate(),
      history: [],
      focusMinutes: 184,

      addTask: (t) => set((s) => {
        const tasks = [{ ...t, id: uid(), progress: 0, status: "todo" as const, createdAt: new Date().toISOString() }, ...s.tasks];
        return { tasks, history: upsertToday({ tasks, history: s.history }) };
      }),
      updateTask: (id, patch) => set((s) => {
        const tasks = s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
        return { tasks, history: upsertToday({ tasks, history: s.history }) };
      }),
      completeTask: (id) => set((s) => {
        const t = s.tasks.find((x) => x.id === id);
        if (!t || t.status === "done") return s;
        const xpGain = t.weight * 25;
        const tasks = s.tasks.map((x) => x.id === id ? { ...x, status: "done" as const, progress: 100, completedAt: new Date().toISOString() } : x);
        return {
          tasks,
          xp: s.xp + xpGain,
          level: Math.floor((s.xp + xpGain) / 500) + 1,
          history: upsertToday({ tasks, history: s.history }),
        };
      }),
      uncompleteTask: (id) => set((s) => {
        const tasks = s.tasks.map((x) => x.id === id ? { ...x, status: "todo" as const, progress: 0, completedAt: undefined } : x);
        return { tasks, history: upsertToday({ tasks, history: s.history }) };
      }),
      removeTask: (id) => set((s) => {
        const tasks = s.tasks.filter((t) => t.id !== id);
        return { tasks, history: upsertToday({ tasks, history: s.history }) };
      }),

      addMission: (m) => set((s) => ({
        missions: [...s.missions, {
          id: uid(),
          title: m.title,
          description: m.description,
          startDate: m.startDate,
          targetDate: m.targetDate,
          progress: 0,
          milestones: m.milestones.filter(Boolean).map((title) => ({ id: uid(), title, done: false })),
          objectiveType: m.objectiveType ?? "simple",
          tree: m.tree,
          priority: m.priority,
        }],
      })),
      updateMission: (id, patch) => set((s) => ({
        missions: s.missions.map((m) => {
          if (m.id !== id) return m;
          const merged = { ...m, ...patch };
          merged.progress = missionProgress(merged);
          return merged;
        }),
      })),
      removeMission: (id) => set((s) => ({ missions: s.missions.filter((m) => m.id !== id) })),
      toggleMilestone: (missionId, milestoneId) => set((s) => ({
        missions: s.missions.map((m) => {
          if (m.id !== missionId) return m;
          const milestones = m.milestones.map((ms) => ms.id === milestoneId ? { ...ms, done: !ms.done } : ms);
          const progress = milestones.length === 0 ? 0
            : Math.round((milestones.filter((x) => x.done).length / milestones.length) * 100);
          return { ...m, milestones, progress };
        }),
      })),
      setMissionTree: (id, tree) => set((s) => ({
        missions: s.missions.map((m) => m.id === id ? { ...m, tree, objectiveType: "tree" as const, progress: treeProgress(tree) } : m),
      })),

      addIdea: (i) => set((s) => ({
        ideas: [...s.ideas, { ...i, id: uid(), createdAt: new Date().toISOString() }].sort((a, b) => b.priority - a.priority),
      })),
      updateIdea: (id, patch) => set((s) => ({
        ideas: s.ideas.map((i) => (i.id === id ? { ...i, ...patch } : i)).sort((a, b) => b.priority - a.priority),
      })),
      removeIdea: (id) => set((s) => ({ ideas: s.ideas.filter((i) => i.id !== id) })),

      todayScore: () => computeTodayScore(get().tasks),
      todayXP: () => {
        const today = istLogicalDate();
        return get().tasks
          .filter((t) => t.status === "done" && t.completedAt && istDateOnly(t.completedAt) === today)
          .reduce((sum, t) => sum + t.weight * 25, 0);
      },
      currentStreak: () => get().streak,
      scoreForDate: (date) => get().history.find((h) => h.date === date)?.score ?? 0,

      ensureRollover: () => {
        const s = get();
        const today = istLogicalDate();
        if (s.lastRolloverDate === today) {
          // still today — just keep today's live snapshot fresh
          set({ history: upsertToday({ tasks: s.tasks, history: s.history }) });
          return;
        }
        // Roll forward one or more days.
        let history = [...s.history];
        let streak = s.streak;
        let longest = s.longestStreak;
        let cursor = s.lastRolloverDate;
        while (cursor !== today) {
          // finalize `cursor` day: if entry missing, insert with score 0
          const idx = history.findIndex((h) => h.date === cursor);
          const finalScore = idx >= 0 ? history[idx].score : 0;
          if (idx < 0) history.push({ date: cursor, score: 0 });
          // streak logic based on finalized day
          if (finalScore >= 75) {
            streak = streak + 1;
            if (streak > longest) longest = streak;
          } else {
            streak = 0;
          }
          cursor = addDaysISO(cursor, 1);
        }
        // ensure today entry exists (starts at 0 or live compute of today's tasks)
        history = upsertToday({ tasks: s.tasks, history });
        history.sort((a, b) => a.date.localeCompare(b.date));
        set({ history, streak, longestStreak: longest, lastRolloverDate: today });
      },
    }),
    {
      name: "apex-forge-store-v2",
      version: 2,
      migrate: (persisted: any) => {
        if (!persisted) return persisted;
        // Reset history to empty on migration; live compute will refill today.
        persisted.history = [];
        persisted.lastRolloverDate = istLogicalDate();
        persisted.streak ??= 0;
        return persisted;
      },
    },
  ),
);

export const priorityColor = (p: Priority) => ({
  critical: "text-red-300 bg-red-500/10 border-red-500/30",
  high: "text-orange-300 bg-orange-500/10 border-orange-500/30",
  medium: "text-cyan-200 bg-cyan-400/10 border-cyan-400/30",
  low: "text-slate-300 bg-slate-500/10 border-slate-500/30",
}[p]);

export const categoryMeta: Record<IdeaCategory, { label: string; color: string }> = {
  startup:     { label: "Startup",      color: "from-cyan-400/30 to-blue-500/30" },
  software:    { label: "Software",     color: "from-indigo-400/30 to-violet-500/30" },
  research:    { label: "Research",     color: "from-emerald-400/30 to-teal-500/30" },
  ai:          { label: "AI Project",   color: "from-fuchsia-400/30 to-purple-500/30" },
  business:    { label: "Business",     color: "from-amber-400/30 to-orange-500/30" },
  content:     { label: "Content",      color: "from-pink-400/30 to-rose-500/30" },
  invention:   { label: "Invention",    color: "from-lime-400/30 to-green-500/30" },
  inspiration: { label: "Inspiration",  color: "from-sky-400/30 to-cyan-500/30" },
};

// Helpers for last-N-day windows built from history + today-live.
export function last7DayScores(history: DayLog[], liveTodayScore: number): { date: string; score: number }[] {
  const today = istLogicalDate();
  const out: { date: string; score: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDaysISO(today, -i);
    const score = date === today ? liveTodayScore : (history.find((h) => h.date === date)?.score ?? 0);
    out.push({ date, score });
  }
  return out;
}
export function last30DayScores(history: DayLog[], liveTodayScore: number): { date: string; score: number }[] {
  const today = istLogicalDate();
  const out: { date: string; score: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const date = addDaysISO(today, -i);
    const score = date === today ? liveTodayScore : (history.find((h) => h.date === date)?.score ?? 0);
    out.push({ date, score });
  }
  return out;
}

export function activeMissions(missions: Mission[], now: Date = new Date()): Mission[] {
  const t = now.getTime();
  return missions.filter((m) => new Date(m.startDate).getTime() <= t && new Date(m.targetDate).getTime() >= t);
}
export function upcomingMissions(missions: Mission[], now: Date = new Date()): Mission[] {
  const t = now.getTime();
  return missions.filter((m) => new Date(m.startDate).getTime() > t);
}
export function expiredMissions(missions: Mission[], now: Date = new Date()): Mission[] {
  const t = now.getTime();
  return missions.filter((m) => new Date(m.targetDate).getTime() < t);
}
