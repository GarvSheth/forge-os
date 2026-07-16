import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Priority = "critical" | "high" | "medium" | "low";
export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  weight: number; // 1-10, contributes to daily score
  deadline?: string; // ISO date
  progress: number; // 0-100
  status: TaskStatus;
  completedAt?: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  targetDate: string; // ISO
  startDate: string;
  progress: number;
  milestones: Milestone[];
  active: boolean;
  archived: boolean;
}

export type IdeaCategory =
  | "startup"
  | "software"
  | "research"
  | "ai"
  | "business"
  | "content"
  | "invention"
  | "inspiration";

export interface Idea {
  id: string;
  title: string;
  category: IdeaCategory;
  priority: number; // 1-100 (max heap)
  impact: number; // 1-10
  effort: number; // 1-10
  notes: string;
  planningUrl?: string;
  implementUrl?: string;
  createdAt: string;
}

export interface DayLog {
  date: string; // yyyy-mm-dd
  xp: number;
  completed: number;
  score: number; // 0-100
}

interface ForgeState {
  tasks: Task[];
  missions: Mission[];
  ideas: Idea[];
  xp: number;
  level: number;
  streakStart: string | null;
  longestStreak: number;
  lastActiveDate: string | null;
  history: DayLog[];
  focusMinutes: number;

  addTask: (t: Omit<Task, "id" | "createdAt" | "progress" | "status">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  completeTask: (id: string) => void;
  removeTask: (id: string) => void;

  addMission: (m: Omit<Mission, "id" | "progress" | "active" | "archived" | "startDate">) => void;
  launchMission: (id: string) => void;
  toggleMilestone: (missionId: string, milestoneId: string) => void;

  addIdea: (i: Omit<Idea, "id" | "createdAt">) => void;
  updateIdea: (id: string, patch: Partial<Idea>) => void;
  removeIdea: (id: string) => void;

  todayScore: () => number;
  todayXP: () => number;
  currentStreak: () => number;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) =>
  Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);

const seedTasks = (): Task[] => {
  const now = new Date();
  const iso = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();
  return [
    { id: uid(), title: "Ship v0.2 of Neural Coding Assistant", description: "Finish local inference pipeline and record demo.", priority: "critical", weight: 10, deadline: iso(1), progress: 60, status: "in-progress", createdAt: iso(-2) },
    { id: uid(), title: "Deep work: attention benchmarks", description: "Reproduce FlashAttention v3 baseline.", priority: "high", weight: 8, deadline: iso(2), progress: 20, status: "in-progress", createdAt: iso(-1) },
    { id: uid(), title: "Draft newsletter issue #1", description: "Building in Public launch.", priority: "high", weight: 6, deadline: iso(3), progress: 40, status: "in-progress", createdAt: iso(-1) },
    { id: uid(), title: "Review Focus Timer waitlist funnel", description: "Instrument the landing page.", priority: "medium", weight: 5, deadline: iso(4), progress: 0, status: "todo", createdAt: iso(0) },
    { id: uid(), title: "60 min workout — squats & mobility", priority: "medium", weight: 4, deadline: iso(0), progress: 100, status: "done", completedAt: new Date().toISOString(), createdAt: iso(-1) },
    { id: uid(), title: "Read: 'The Beginning of Infinity' — Ch. 4", priority: "low", weight: 3, deadline: iso(1), progress: 100, status: "done", completedAt: new Date().toISOString(), createdAt: iso(-1) },
    { id: uid(), title: "Weekly review & mission recalibration", priority: "high", weight: 7, deadline: iso(2), progress: 0, status: "todo", createdAt: iso(0) },
  ];
};

const seedMissions = (): Mission[] => {
  const iso = (d: number) => new Date(Date.now() + d * 86400000).toISOString();
  return [
    {
      id: uid(),
      title: "Ship Neural Coding Assistant v1.0",
      description: "Reach public beta with 100 self-hosted installs and a working local model.",
      startDate: iso(-14),
      targetDate: iso(30),
      progress: 42,
      active: true,
      archived: false,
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
      startDate: iso(0), targetDate: iso(60), progress: 0, active: false, archived: false,
      milestones: [
        { id: uid(), title: "Menubar MVP", done: false },
        { id: uid(), title: "Weekly report emails", done: false },
        { id: uid(), title: "Stripe integration", done: false },
      ],
    },
    {
      id: uid(), title: "Publish 12 newsletter issues", description: "Build the Building in Public audience.",
      startDate: iso(0), targetDate: iso(90), progress: 0, active: false, archived: false,
      milestones: [
        { id: uid(), title: "Issue #1", done: false },
        { id: uid(), title: "500 subscribers", done: false },
        { id: uid(), title: "First guest essay", done: false },
      ],
    },
    {
      id: uid(), title: "Master efficient attention research", description: "Novel variant + a paper draft.",
      startDate: iso(0), targetDate: iso(120), progress: 0, active: false, archived: false,
      milestones: [
        { id: uid(), title: "Reproduce baseline", done: false },
        { id: uid(), title: "Design variant", done: false },
        { id: uid(), title: "Paper draft", done: false },
      ],
    },
  ];
};

const seedIdeas = (): Idea[] => [
  {
    id: uid(), title: "Neural Coding Assistant", category: "ai", priority: 96,
    impact: 10, effort: 8, notes: "Local-first AI pair programmer. Fine-tuned on my own code.",
    planningUrl: "https://app.notion.com/p/39f7d92cc5b38113b9d3e3082565f383",
    implementUrl: "https://app.notion.com/p/39f7d92cc5b3811da58ff312616309ca",
    createdAt: new Date().toISOString(),
  },
  {
    id: uid(), title: "Focus Timer Analytics", category: "startup", priority: 84,
    impact: 8, effort: 6, notes: "Menubar pomodoro that tells you *why* your week broke.",
    planningUrl: "https://app.notion.com/p/39f7d92cc5b3813595c8e7a0d88e88df",
    implementUrl: "https://app.notion.com/p/39f7d92cc5b381a48e51df72e8729f5a",
    createdAt: new Date().toISOString(),
  },
  {
    id: uid(), title: "Efficient Attention Mechanisms", category: "research", priority: 78,
    impact: 9, effort: 9, notes: "FlashAttention → ring attention → novel variant.",
    planningUrl: "https://app.notion.com/p/39f7d92cc5b381a0be1eebd36c1221b2",
    implementUrl: "https://app.notion.com/p/39f7d92cc5b3816f9910c536f8e2021a",
    createdAt: new Date().toISOString(),
  },
  {
    id: uid(), title: "Building in Public Newsletter", category: "content", priority: 65,
    impact: 6, effort: 4, notes: "Weekly essay. Sustainable cadence.",
    planningUrl: "https://app.notion.com/p/39f7d92cc5b381a8b638ef292f3f0941",
    implementUrl: "https://app.notion.com/p/39f7d92cc5b381bcb03ee6fd10f197eb",
    createdAt: new Date().toISOString(),
  },
  { id: uid(), title: "AI research assistant for arXiv", category: "software", priority: 58, impact: 7, effort: 6, notes: "Personal digest that reads papers I care about.", createdAt: new Date().toISOString() },
  { id: uid(), title: "Wearable focus device", category: "invention", priority: 40, impact: 8, effort: 10, notes: "Haptic cues when attention drifts.", createdAt: new Date().toISOString() },
  { id: uid(), title: "Micro-essay: 'Compounding self'", category: "inspiration", priority: 32, impact: 5, effort: 2, notes: "Short manifesto on daily execution.", createdAt: new Date().toISOString() },
];

const seedHistory = (): DayLog[] => {
  const out: DayLog[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    const base = 40 + Math.round(30 * Math.sin(i / 3) + Math.random() * 25);
    const score = Math.max(15, Math.min(100, base));
    out.push({ date, score, xp: Math.round(score * 12), completed: Math.round(score / 15) });
  }
  return out;
};

export const useForge = create<ForgeState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks(),
      missions: seedMissions(),
      ideas: seedIdeas(),
      xp: 4820,
      level: 12,
      streakStart: new Date(Date.now() - 18 * 86400000).toISOString().slice(0, 10),
      longestStreak: 34,
      lastActiveDate: today(),
      history: seedHistory(),
      focusMinutes: 184,

      addTask: (t) => set((s) => ({
        tasks: [{ ...t, id: uid(), progress: 0, status: "todo", createdAt: new Date().toISOString() }, ...s.tasks],
      })),
      updateTask: (id, patch) => set((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
      completeTask: (id) => set((s) => {
        const t = s.tasks.find((x) => x.id === id);
        if (!t || t.status === "done") return s;
        const xpGain = t.weight * 25;
        const d = today();
        const hIdx = s.history.findIndex((h) => h.date === d);
        const history = [...s.history];
        if (hIdx >= 0) {
          history[hIdx] = { ...history[hIdx], xp: history[hIdx].xp + xpGain, completed: history[hIdx].completed + 1, score: Math.min(100, history[hIdx].score + t.weight * 4) };
        } else {
          history.push({ date: d, xp: xpGain, completed: 1, score: Math.min(100, t.weight * 8) });
        }
        return {
          tasks: s.tasks.map((x) => x.id === id ? { ...x, status: "done" as const, progress: 100, completedAt: new Date().toISOString() } : x),
          xp: s.xp + xpGain,
          level: Math.floor((s.xp + xpGain) / 500) + 1,
          history,
          lastActiveDate: d,
        };
      }),
      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      addMission: (m) => set((s) => ({
        missions: [...s.missions, { ...m, id: uid(), progress: 0, active: false, archived: false, startDate: new Date().toISOString() }],
      })),
      launchMission: (id) => set((s) => ({
        missions: s.missions.map((m) => ({
          ...m,
          active: m.id === id,
          archived: m.active && m.id !== id ? true : m.archived,
          startDate: m.id === id ? new Date().toISOString() : m.startDate,
        })),
      })),
      toggleMilestone: (missionId, milestoneId) => set((s) => ({
        missions: s.missions.map((m) => {
          if (m.id !== missionId) return m;
          const milestones = m.milestones.map((ms) => ms.id === milestoneId ? { ...ms, done: !ms.done } : ms);
          const progress = Math.round((milestones.filter((x) => x.done).length / milestones.length) * 100);
          return { ...m, milestones, progress };
        }),
      })),

      addIdea: (i) => set((s) => ({
        ideas: [...s.ideas, { ...i, id: uid(), createdAt: new Date().toISOString() }].sort((a, b) => b.priority - a.priority),
      })),
      updateIdea: (id, patch) => set((s) => ({
        ideas: s.ideas.map((i) => (i.id === id ? { ...i, ...patch } : i)).sort((a, b) => b.priority - a.priority),
      })),
      removeIdea: (id) => set((s) => ({ ideas: s.ideas.filter((i) => i.id !== id) })),

      todayScore: () => {
        const d = today();
        return get().history.find((h) => h.date === d)?.score ?? 0;
      },
      todayXP: () => {
        const d = today();
        return get().history.find((h) => h.date === d)?.xp ?? 0;
      },
      currentStreak: () => {
        const s = get().streakStart;
        if (!s) return 0;
        return Math.max(0, daysBetween(s, today())) + 1;
      },
    }),
    { name: "apex-forge-store-v1" },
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
