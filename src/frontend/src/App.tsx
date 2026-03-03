import { Toaster } from "@/components/ui/sonner";
import { Calendar, Home, UtensilsCrossed } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { MealsPage } from "./pages/MealsPage";
import { TodayPage } from "./pages/TodayPage";
import { WeekPage } from "./pages/WeekPage";

type Tab = "today" | "week" | "meals";

const TABS = [
  { id: "today" as Tab, label: "Today", icon: Home },
  { id: "week" as Tab, label: "Week", icon: Calendar },
  { id: "meals" as Tab, label: "My Meals", icon: UtensilsCrossed },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("today");

  return (
    <div className="min-h-screen bg-background flex items-start justify-center">
      {/* Mobile shell — max 430px, full height */}
      <div className="relative w-full max-w-[430px] min-h-screen flex flex-col bg-background">
        {/* Header */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-border/40 sticky top-0 bg-background/95 backdrop-blur-sm z-30">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/generated/vertzz-logo.dim_200x200.png"
              alt="vertzz"
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="font-display font-black text-xl tracking-tight text-foreground">
              vertzz
            </span>
          </div>
          <div className="text-xs font-medium bg-primary/15 text-primary px-2.5 py-1 rounded-full">
            Student Edition
          </div>
        </header>

        {/* Main content area - scrollable */}
        <main className="flex-1 overflow-y-auto pb-24">
          <AnimatePresence mode="wait">
            {activeTab === "today" && (
              <motion.div
                key="today"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
              >
                <TodayPage />
              </motion.div>
            )}
            {activeTab === "week" && (
              <motion.div
                key="week"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
              >
                <WeekPage />
              </motion.div>
            )}
            {activeTab === "meals" && (
              <motion.div
                key="meals"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
              >
                <MealsPage />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] border-t border-border/50 bg-background/95 backdrop-blur-sm z-30 safe-bottom">
          <div className="flex items-center">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  data-ocid={`nav.${tab.id}.tab`}
                  className="flex-1 flex flex-col items-center gap-1 py-3 px-2 transition-all relative"
                >
                  {isActive && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 35,
                      }}
                    />
                  )}
                  <Icon
                    className={`h-5 w-5 transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <span
                    className={`text-xs font-semibold transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Footer attribution */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] pb-1 pointer-events-none z-10" />
      </div>

      {/* Toaster */}
      <Toaster position="top-center" richColors />

      {/* Desktop side decoration */}
      <style>{`
        @media (min-width: 431px) {
          body {
            background: oklch(0.93 0.02 145);
          }
        }
      `}</style>
    </div>
  );
}
