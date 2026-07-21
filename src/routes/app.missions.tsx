import { createFileRoute } from "@tanstack/react-router";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  useForge,
  activeMissions,
  upcomingMissions,
  expiredMissions,
  missionProgress,
  treeLeafStats,
  treeProgress,
  type Mission,
  type TreeNode,
  type ObjectiveType,
  type Priority,
} from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target, CheckCircle2, Circle, Plus, X, Trash2, Calendar, Clock,
  Pencil, ChevronRight, ChevronDown, Folder, FolderOpen, FilePlus, FolderPlus,
} from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/app/missions")({
  head: () => ({ meta: [{ title: "Missions — Apex" }] }),
  component: MissionsPage,
});

const todayISO = () => new Date().toISOString().slice(0, 10);
const daysBetween = (from: Date, to: Date) =>
  Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 86400000));
const uid = () => Math.random().toString(36).slice(2, 10);

// ---------- Tree utilities (pure) ----------
function mapTree(nodes: TreeNode[], fn: (n: TreeNode) => TreeNode | null): TreeNode[] {
  const out: TreeNode[] = [];
  for (const n of nodes) {
    const mapped = fn(n);
    if (!mapped) continue;
    if (mapped.children) mapped.children = mapTree(mapped.children, fn);
    out.push(mapped);
  }
  return out;
}
function updateNode(nodes: TreeNode[], id: string, patch: Partial<TreeNode>): TreeNode[] {
  return nodes.map((n) => {
    if (n.id === id) return { ...n, ...patch };
    if (n.children) return { ...n, children: updateNode(n.children, id, patch) };
    return n;
  });
}
function removeNode(nodes: TreeNode[], id: string): TreeNode[] {
  const out: TreeNode[] = [];
  for (const n of nodes) {
    if (n.id === id) continue;
    if (n.children) out.push({ ...n, children: removeNode(n.children, id) });
    else out.push(n);
  }
  return out;
}
function addChild(nodes: TreeNode[], parentId: string | null, child: TreeNode): TreeNode[] {
  if (parentId === null) return [...nodes, child];
  return nodes.map((n) => {
    if (n.id === parentId) {
      const children = n.children ? [...n.children, child] : [child];
      return { ...n, children, collapsed: false };
    }
    if (n.children) return { ...n, children: addChild(n.children, parentId, child) };
    return n;
  });
}
const newLeaf = (title = "New objective"): TreeNode => ({ id: uid(), title, done: false });
const newFolder = (title = "New folder"): TreeNode => ({ id: uid(), title, children: [], collapsed: false });

function MissionsPage() {
  const missions = useForge((s) => s.missions);
  const addMission = useForge((s) => s.addMission);
  const removeMission = useForge((s) => s.removeMission);
  const updateMission = useForge((s) => s.updateMission);
  const toggleMilestone = useForge((s) => s.toggleMilestone);
  const setMissionTree = useForge((s) => s.setMissionTree);

  const active = activeMissions(missions);
  const upcoming = upcomingMissions(missions);
  const expired = expiredMissions(missions);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Mission | null>(null);

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (m: Mission) => { setEditing(m); setModalOpen(true); };
  const close = () => { setModalOpen(false); setEditing(null); };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Missions</div>
          <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">Active targets.</h1>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.03] transition"
        >
          <Plus className="h-4 w-4" /> New target
        </button>
      </div>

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
              <ActiveMissionCard
                key={m.id}
                mission={m}
                onToggleMilestone={toggleMilestone}
                onSetTree={setMissionTree}
                onRemove={removeMission}
                onEdit={() => openEdit(m)}
              />
            ))}
          </div>
        )}
      </section>

      {upcoming.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl text-muted-foreground">Upcoming · {upcoming.length}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((m) => (
              <ArchiveCard key={m.id} mission={m} tone="upcoming" onRemove={removeMission} onEdit={() => openEdit(m)} />
            ))}
          </div>
        </section>
      )}

      {expired.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl text-muted-foreground">Completed / Expired · {expired.length}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {expired.map((m) => (
              <ArchiveCard key={m.id} mission={m} tone={missionProgress(m) >= 100 ? "completed" : "expired"} onRemove={removeMission} onEdit={() => openEdit(m)} />
            ))}
          </div>
        </section>
      )}

      <AnimatePresence>
        {modalOpen && (
          <MissionModal
            key={editing?.id ?? "new"}
            mission={editing}
            onClose={close}
            onCreate={(payload) => { addMission(payload); close(); }}
            onSave={(patch) => { if (editing) updateMission(editing.id, patch); close(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Mission cards ----------

function ActiveMissionCard({
  mission, onToggleMilestone, onSetTree, onRemove, onEdit,
}: {
  mission: Mission;
  onToggleMilestone: (missionId: string, milestoneId: string) => void;
  onSetTree: (id: string, tree: TreeNode[]) => void;
  onRemove: (id: string) => void;
  onEdit: () => void;
}) {
  const start = new Date(mission.startDate);
  const end = new Date(mission.targetDate);
  const remaining = daysBetween(new Date(), end);
  const totalDuration = daysBetween(start, end);
  const progress = missionProgress(mission);
  const isTree = mission.objectiveType === "tree";

  return (
    <GlassCard glow="cyan" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan/10 blur-3xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan">
            <Target className="h-3 w-3" /> Active
            {mission.priority && <span className="rounded-full border border-white/10 px-2 py-0.5 normal-case tracking-normal text-muted-foreground">{mission.priority}</span>}
          </div>
          <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">{mission.title}</h3>
          {mission.description && <p className="mt-1 text-sm text-muted-foreground">{mission.description}</p>}
        </div>
        <div className="flex flex-col items-end gap-2">
          <ProgressRing value={progress} size={90} stroke={8} label={`${progress}%`} sublabel="Done" gradientId={`ring-${mission.id}`} />
          <div className="flex items-center gap-1">
            <button onClick={onEdit} className="text-muted-foreground opacity-60 hover:text-cyan hover:opacity-100 transition" aria-label="Edit target">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => onRemove(mission.id)} className="text-muted-foreground opacity-40 hover:text-red-300 hover:opacity-100 transition" aria-label="Delete target">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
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

      {isTree ? (
        <div className="relative mt-4 border-t border-white/5 pt-4">
          <TreeEditor
            nodes={mission.tree ?? []}
            onChange={(next) => onSetTree(mission.id, next)}
          />
        </div>
      ) : mission.milestones.length > 0 && (
        <div className="relative mt-4 grid gap-2 border-t border-white/5 pt-4">
          {mission.milestones.map((m) => (
            <button
              key={m.id}
              onClick={() => onToggleMilestone(mission.id, m.id)}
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
  mission, tone, onRemove, onEdit,
}: {
  mission: Mission;
  tone: "upcoming" | "completed" | "expired";
  onRemove: (id: string) => void;
  onEdit: () => void;
}) {
  const start = new Date(mission.startDate);
  const end = new Date(mission.targetDate);
  const badge = tone === "upcoming" ? "text-cyan" : tone === "completed" ? "text-emerald-300" : "text-muted-foreground";
  const label = tone === "upcoming" ? "Upcoming" : tone === "completed" ? "Completed" : "Expired";
  const progress = missionProgress(mission);
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-5 opacity-90">
      <div className="flex items-center justify-between">
        <div className={`text-[10px] uppercase tracking-widest ${badge}`}>{label}</div>
        <div className="flex items-center gap-1">
          <button onClick={onEdit} className="opacity-50 hover:opacity-100 transition" aria-label="Edit target">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => onRemove(mission.id)} className="opacity-40 hover:opacity-100 transition" aria-label="Delete target">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <h3 className="mt-2 font-display text-lg font-semibold">{mission.title}</h3>
      {mission.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{mission.description}</p>}
      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{start.toLocaleDateString(undefined, { month: "short", day: "numeric" })} → {end.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
        <span>{progress}%</span>
      </div>
    </div>
  );
}

// ---------- Tree editor ----------

function TreeEditor({ nodes, onChange }: { nodes: TreeNode[]; onChange: (next: TreeNode[]) => void }) {
  const stats = treeLeafStats(nodes);

  const setNodes = (next: TreeNode[]) => onChange(next);
  const toggleDone = (id: string, done: boolean) => setNodes(updateNode(nodes, id, { done }));
  const toggleCollapse = (id: string, collapsed: boolean) => setNodes(updateNode(nodes, id, { collapsed }));
  const rename = (id: string, title: string) => setNodes(updateNode(nodes, id, { title }));
  const remove = (id: string) => setNodes(removeNode(nodes, id));
  const addLeaf = (parentId: string | null) => setNodes(addChild(nodes, parentId, newLeaf()));
  const addFolder = (parentId: string | null) => setNodes(addChild(nodes, parentId, newFolder()));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Objectives · {stats.done}/{stats.total}</div>
        <div className="flex items-center gap-1">
          <button onClick={() => addFolder(null)} className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] hover:bg-white/5">
            <FolderPlus className="h-3 w-3" /> Folder
          </button>
          <button onClick={() => addLeaf(null)} className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] hover:bg-white/5">
            <FilePlus className="h-3 w-3" /> Objective
          </button>
        </div>
      </div>
      {nodes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-muted-foreground">
          Empty. Add a folder or objective above.
        </div>
      ) : (
        <div className="space-y-1">
          {nodes.map((n) => (
            <TreeNodeRow
              key={n.id}
              node={n}
              depth={0}
              onToggleDone={toggleDone}
              onToggleCollapse={toggleCollapse}
              onRename={rename}
              onRemove={remove}
              onAddLeaf={addLeaf}
              onAddFolder={addFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TreeNodeRow({
  node, depth, onToggleDone, onToggleCollapse, onRename, onRemove, onAddLeaf, onAddFolder,
}: {
  node: TreeNode;
  depth: number;
  onToggleDone: (id: string, done: boolean) => void;
  onToggleCollapse: (id: string, collapsed: boolean) => void;
  onRename: (id: string, title: string) => void;
  onRemove: (id: string) => void;
  onAddLeaf: (parentId: string | null) => void;
  onAddFolder: (parentId: string | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.title);
  const isFolder = !!node.children;
  const collapsed = !!node.collapsed;
  const pct = isFolder ? treeProgress(node.children) : (node.done ? 100 : 0);

  const commit = () => {
    const t = draft.trim();
    if (t && t !== node.title) onRename(node.id, t);
    else setDraft(node.title);
    setEditing(false);
  };

  return (
    <div>
      <div
        className="group flex items-center gap-1.5 rounded-lg px-1.5 py-1 hover:bg-white/5"
        style={{ paddingLeft: 6 + depth * 16 }}
      >
        {isFolder ? (
          <button onClick={() => onToggleCollapse(node.id, !collapsed)} className="grid h-5 w-5 place-items-center text-muted-foreground">
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        ) : (
          <button
            onClick={() => onToggleDone(node.id, !node.done)}
            className={`grid h-5 w-5 place-items-center rounded-full border transition ${
              node.done ? "border-cyan/70 bg-cyan/20" : "border-white/20 hover:border-cyan"
            }`}
            aria-label={node.done ? "Mark incomplete" : "Mark complete"}
          >
            {node.done && <CheckCircle2 className="h-3 w-3 text-cyan" />}
          </button>
        )}
        {isFolder && (collapsed
          ? <Folder className="h-3.5 w-3.5 text-cyan/70" />
          : <FolderOpen className="h-3.5 w-3.5 text-cyan/70" />)}

        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") { setDraft(node.title); setEditing(false); }
            }}
            className="flex-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-sm outline-none focus:border-cyan/60"
          />
        ) : (
          <button
            onClick={() => setEditing(true)}
            className={`flex-1 truncate text-left text-sm ${node.done && !isFolder ? "line-through text-muted-foreground" : ""}`}
          >
            {node.title}
          </button>
        )}

        {isFolder && (
          <span className="text-[10px] tabular-nums text-muted-foreground">{pct}%</span>
        )}

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
          {isFolder && (
            <>
              <button onClick={() => onAddFolder(node.id)} className="rounded p-1 hover:bg-white/10" aria-label="Add subfolder">
                <FolderPlus className="h-3 w-3" />
              </button>
              <button onClick={() => onAddLeaf(node.id)} className="rounded p-1 hover:bg-white/10" aria-label="Add objective">
                <FilePlus className="h-3 w-3" />
              </button>
            </>
          )}
          <button onClick={() => setEditing(true)} className="rounded p-1 hover:bg-white/10" aria-label="Rename">
            <Pencil className="h-3 w-3" />
          </button>
          <button onClick={() => onRemove(node.id)} className="rounded p-1 hover:bg-red-500/20 hover:text-red-300" aria-label="Delete">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {isFolder && !collapsed && node.children && node.children.length > 0 && (
        <div>
          {node.children.map((child) => (
            <TreeNodeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              onToggleDone={onToggleDone}
              onToggleCollapse={onToggleCollapse}
              onRename={onRename}
              onRemove={onRemove}
              onAddLeaf={onAddLeaf}
              onAddFolder={onAddFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Modal (create + edit) ----------

function MissionModal({
  mission, onClose, onCreate, onSave,
}: {
  mission: Mission | null;
  onClose: () => void;
  onCreate: (payload: {
    title: string; description: string; startDate: string; targetDate: string;
    milestones: string[]; objectiveType: ObjectiveType; tree?: TreeNode[]; priority?: Priority;
  }) => void;
  onSave: (patch: Partial<Mission>) => void;
}) {
  const editing = !!mission;

  const initialType: ObjectiveType = mission?.objectiveType ?? "simple";
  const [type, setType] = useState<ObjectiveType>(initialType);
  const [title, setTitle] = useState(mission?.title ?? "");
  const [description, setDescription] = useState(mission?.description ?? "");
  const [startDate, setStartDate] = useState(mission ? mission.startDate.slice(0, 10) : todayISO());
  const [endDate, setEndDate] = useState(mission ? mission.targetDate.slice(0, 10) : "");
  const [priority, setPriority] = useState<Priority | "">(mission?.priority ?? "");
  const [simpleText, setSimpleText] = useState(
    mission && mission.objectiveType !== "tree"
      ? mission.milestones.map((m) => m.title).join("\n")
      : ""
  );
  const [tree, setTree] = useState<TreeNode[]>(mission?.tree ?? []);

  const previewProgress = useMemo(() => (type === "tree" ? treeProgress(tree) : 0), [type, tree]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !endDate) return;
    const startISO = new Date(startDate).toISOString();
    const endISO = new Date(endDate + "T23:59:59").toISOString();
    const pri: Priority | undefined = priority || undefined;

    if (editing && mission) {
      const patch: Partial<Mission> = {
        title: title.trim(),
        description: description.trim(),
        startDate: startISO,
        targetDate: endISO,
        priority: pri,
        objectiveType: type,
      };
      if (type === "simple") {
        const lines = simpleText.split("\n").map((s) => s.trim()).filter(Boolean);
        // preserve done state where the title still exists
        const existing = new Map(mission.milestones.map((m) => [m.title, m.done]));
        patch.milestones = lines.map((t) => ({ id: uid(), title: t, done: existing.get(t) ?? false }));
        patch.tree = undefined;
      } else {
        patch.tree = tree;
      }
      onSave(patch);
    } else {
      onCreate({
        title: title.trim(),
        description: description.trim(),
        startDate: startISO,
        targetDate: endISO,
        milestones: type === "simple" ? simpleText.split("\n").map((s) => s.trim()).filter(Boolean) : [],
        objectiveType: type,
        tree: type === "tree" ? tree : undefined,
        priority: pri,
      });
    }
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md" />
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-strong fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-3xl p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl">{editing ? "Edit target" : "New target"}</h3>
          <button type="button" onClick={onClose}><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          <input
            autoFocus required value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan/60"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={2}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-cyan/60"
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-muted-foreground">Start date
              <input type="date" required value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none" />
            </label>
            <label className="text-xs text-muted-foreground">End date
              <input type="date" required value={endDate} min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none" />
            </label>
          </div>
          <label className="block text-xs text-muted-foreground">Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority | "")}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none">
              <option value="">— none —</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>

          {/* Objective type selector */}
          <div className="rounded-xl border border-white/10 p-3">
            <div className="mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">Objective format</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button"
                onClick={() => setType("simple")}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${type === "simple" ? "border-cyan/60 bg-cyan/10" : "border-white/10 hover:border-white/30"}`}>
                <div className="font-medium">Simple checklist</div>
                <div className="text-[11px] text-muted-foreground">Flat list, one per line.</div>
              </button>
              <button type="button"
                onClick={() => setType("tree")}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${type === "tree" ? "border-cyan/60 bg-cyan/10" : "border-white/10 hover:border-white/30"}`}>
                <div className="font-medium">Folder / tree</div>
                <div className="text-[11px] text-muted-foreground">Nested folders (Striver-sheet style).</div>
              </button>
            </div>

            <div className="mt-3">
              {type === "simple" ? (
                <label className="text-xs text-muted-foreground">Objectives (one per line)
                  <textarea rows={5} value={simpleText}
                    onChange={(e) => setSimpleText(e.target.value)}
                    placeholder={"Learn Graphs\nSolve 20 Problems\nRevise DP"}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground outline-none focus:border-cyan/60" />
                </label>
              ) : (
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Folder tree</span>
                    <span>{previewProgress}% complete</span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                    <TreeEditor nodes={tree} onChange={setTree} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <button type="submit" className="mt-5 w-full rounded-full bg-gradient-to-r from-cyan to-violet py-3 font-semibold text-slate-950">
          {editing ? "Save changes" : "Create target"}
        </button>
      </motion.form>
    </>
  );
}
