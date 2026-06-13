import React from "react";
import { 
  Scan, 
  Layers, 
  Keyboard, 
  Settings, 
  Minus, 
  Square, 
  X, 
  Cpu, 
  Circle,
  HelpCircle,
  Video
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ActiveTab } from "../types";

interface LayoutProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  children: React.ReactNode;
  engineMode: "tesseract" | "gemini";
  isRealTimeActive: boolean;
  batchQueueSize: number;
}

export default function Layout({
  activeTab,
  setActiveTab,
  children,
  engineMode,
  isRealTimeActive,
  batchQueueSize
}: LayoutProps) {
  // Simulated Windows window controls
  const handleSimulatedClick = (action: string) => {
    console.log(`Simulated Windows Action: ${action}`);
  };

  const navItems = [
    {
      id: "ocr" as ActiveTab,
      label: "Selected Video OCR",
      desc: "Live screen or video crop",
      icon: Video,
    },
    {
      id: "batch" as ActiveTab,
      label: "Batch Center",
      desc: "Process folder of frames",
      icon: Layers,
      badge: batchQueueSize > 0 ? batchQueueSize : undefined,
    },
    {
      id: "shortcuts" as ActiveTab,
      label: "Keyboard Actions",
      desc: "Shortcut bindings",
      icon: Keyboard,
    },
    {
      id: "settings" as ActiveTab,
      label: "Engine Settings",
      desc: "OCR & Gemini parameters",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-hidden">
      {/* simulated windows 11 desktop title bar */}
      <div className="h-12 w-full bg-[#1A1A1A] border-b border-[#333333] flex items-center justify-between px-4 z-40 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center shadow-md">
            <span className="text-[10px] font-bold text-white">OCR</span>
          </div>
          <h1 className="text-sm font-semibold tracking-tight text-white flex items-center gap-2">
            <span>LENS VIDEO EXTRACTOR</span>
            <span className="text-xs text-slate-500 font-normal">v2.4.0 Professional</span>
          </h1>
        </div>

        {/* Status Pills */}
        <div className="hidden md:flex items-center gap-3 text-[11px]">
          <div className="flex gap-4 text-[11px] text-[#888] font-mono mr-4">
            <span><kbd className="px-1.5 py-0.5 bg-[#333] text-[#A0A0A0] rounded text-[10px]">ALT+C</kbd> SNAPSHOT</span>
            <span><kbd className="px-1.5 py-0.5 bg-[#333] text-[#A0A0A0] rounded text-[10px]">ALT+B</kbd> BATCH</span>
            <span><kbd className="px-1.5 py-0.5 bg-[#333] text-[#A0A0A0] rounded text-[10px]">ALT+R</kbd> REFINE</span>
          </div>

          <div className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded border border-[#222]">
            <Cpu className="w-3 h-3 text-sky-400" />
            <span className="text-[#888] font-mono text-[10px]">ENGINE:</span>
            <span className="text-sky-400 font-semibold font-mono text-[10px] uppercase">{engineMode === "tesseract" ? "Tesseract Local" : "Gemini Cloud"}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded border border-[#222]">
            <span className={`w-1.5 h-1.5 rounded-full ${isRealTimeActive ? "bg-green-500 animate-pulse" : "bg-zinc-650"}`} />
            <span className="text-[#888] font-mono text-[10px]">{isRealTimeActive ? "SYNC: ACTIVE" : "SYNC: IDLE"}</span>
          </div>
        </div>

        {/* Windows Control Icons */}
        <div className="flex items-center">
          <button 
            onClick={() => handleSimulatedClick("minimize")}
            className="h-12 px-3 hover:bg-slate-800 transition-colors text-slate-400 hover:text-slate-200"
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => handleSimulatedClick("maximize")}
            className="h-12 px-3 hover:bg-slate-800 transition-colors text-slate-400 hover:text-slate-200"
            title="Maximize"
          >
            <Square className="w-3 h-3" />
          </button>
          <button 
            onClick={() => handleSimulatedClick("close")}
            className="h-12 px-3 hover:bg-red-600 transition-colors text-slate-400 hover:text-white"
            title="Close Suite"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex w-full relative overflow-hidden">
        {/* Sidebar Nav */}
        <div className="w-68 bg-slate-900 border-r border-slate-800/80 flex flex-col justify-between p-4 z-20 shrink-0">
          <div className="space-y-6">
            <div className="px-2">
              <h2 className="text-[11px] font-semibold text-slate-400 tracking-wider uppercase mb-3">CAPTURE SYSTEM</h2>
              <div className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all relative ${
                        activeTab === item.id
                          ? "bg-sky-600/15 border border-sky-500/20 text-sky-400"
                          : "hover:bg-slate-800/60 border border-transparent text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${activeTab === item.id ? "text-sky-400" : "text-slate-400"}`} />
                        <div>
                          <p className="text-xs font-semibold text-slate-200">{item.label}</p>
                          <p className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                      {item.badge !== undefined && (
                        <span className="bg-sky-500 text-slate-950 font-bold text-[10px] h-4 min-w-4 px-1 rounded-full flex items-center justify-center animate-pulse">
                          {item.badge}
                        </span>
                      )}
                      
                      {activeTab === item.id && (
                        <motion.div
                          layoutId="active-nav-indicator"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-sky-500 rounded-r"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Footer Info */}
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/60 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-slate-400 font-medium uppercase tracking-wider">SYSTEM ONLINE</span>
            </div>
            <p className="text-[9px] text-slate-500 leading-normal">
              Press <kbd className="bg-slate-800 px-1 py-0.2 rounded font-mono text-slate-300">Space</kbd> to toggle play, or draw selection directly over video stream.
            </p>
          </div>
        </div>

        {/* Main Workspace Frame */}
        <div className="flex-1 bg-slate-950 relative flex flex-col overflow-hidden">
          {/* Render Active View Tab */}
          <div className="flex-1 w-full overflow-y-auto px-6 py-6 font-sans relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="h-full w-full max-w-7xl mx-auto"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Professional Polish Corporate Footer */}
          <footer className="h-8 flex items-center justify-between px-4 bg-[#141414] border-t border-[#222222] text-[10px] text-[#666666] font-mono shrink-0">
            <div className="flex gap-6">
              <span>GPU ACCEL: ENABLED (NEURAL-X)</span>
              <span>PROCESS MODE: OCR_PORTION_LOCAL_V2</span>
            </div>
            <div className="flex gap-4">
              <span>LATENCY BUDGET: NOMINAL</span>
              <span className="text-blue-500">CLIPBOARD AUTO-SYNC: {isRealTimeActive || engineMode === "tesseract" ? "YES" : "READY"}</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
