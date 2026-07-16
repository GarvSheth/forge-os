import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Sparkles, X, Send } from "lucide-react";

export function MissionAI() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 right-6 z-40 grid h-14 w-14 place-items-center rounded-full"
        style={{
          background: "radial-gradient(circle at 30% 30%, oklch(0.95 0.15 200) 0%, oklch(0.7 0.22 260) 60%, oklch(0.4 0.18 280) 100%)",
          boxShadow: "0 0 30px oklch(0.7 0.22 260 / 0.6), inset 0 0 20px oklch(1 0 0 / 0.3)",
        }}
        aria-label="Open Mission AI"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Sparkles className="h-6 w-6 text-white drop-shadow" />
        </motion.div>
        <span className="absolute -inset-1 rounded-full border border-white/20 animate-pulse-glow" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-md p-4"
            >
              <div className="glass-strong flex h-full flex-col rounded-3xl p-6">
                <header className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-full"
                      style={{ background: "radial-gradient(circle, oklch(0.9 0.18 210), oklch(0.7 0.22 280))" }}>
                      <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <div className="font-display text-lg">Mission AI</div>
                      <div className="text-xs text-muted-foreground">Standing by</div>
                    </div>
                  </div>
                  <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-white/5">
                    <X className="h-4 w-4" />
                  </button>
                </header>

                <div className="mt-8 space-y-4">
                  <div className="glass rounded-2xl p-5">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Mission AI will help optimize your work, priorities, research and goals in future versions.
                    </p>
                  </div>
                  <div className="glass rounded-2xl p-5">
                    <div className="text-xs uppercase tracking-widest text-muted-foreground">Planned</div>
                    <ul className="mt-3 space-y-2 text-sm">
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> Prioritize tasks by mission weight</li>
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> Suggest today's highest-leverage action</li>
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> Distill Forge Lab ideas into next steps</li>
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> Weekly review from your execution data</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-2 rounded-full glass px-4 py-2.5 text-sm text-muted-foreground">
                  <input disabled placeholder="Ask Mission AI…" className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground/60" />
                  <Send className="h-4 w-4 opacity-40" />
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
