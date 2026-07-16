import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { LayoutDashboard, Zap, Target, FlaskConical } from "lucide-react";

type NavItem = { to: "/app" | "/app/execution" | "/app/missions" | "/app/lab"; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const items: NavItem[] = [
  { to: "/app", label: "Command", icon: LayoutDashboard, exact: true },
  { to: "/app/execution", label: "Execution", icon: Zap },
  { to: "/app/missions", label: "Missions", icon: Target },
  { to: "/app/lab", label: "Forge Lab", icon: FlaskConical },
];

export function FloatingNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2"
    >
      <div className="glass-strong flex items-center gap-1 rounded-2xl p-1.5">
        {items.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className="relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors"
            >
              {active && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan/25 to-violet/25 border border-cyan/30"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <Icon className={`relative h-4 w-4 ${active ? "text-cyan" : "text-muted-foreground"}`} />
              <span className={`relative ${active ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
