import React from "react";
import { 
  Keyboard, 
  HelpCircle, 
  Settings, 
  Terminal, 
  CheckCircle2, 
  CornerDownRight, 
  Monitor,
  Zap
} from "lucide-react";

export default function CheatSheet() {
  const shortcuts = [
    {
      combination: "Alt + C",
      action: "Instant OCR Scan",
      desc: "Triggers immediate snapshot crop and local OCR translation on the video box.",
      category: "OCR Scanning"
    },
    {
      combination: "Spacebar",
      action: "Simulated Play / Pause",
      desc: "Controls the active play state of the slideshow presenting stream dynamically.",
      category: "Video Controls"
    },
    {
      combination: "Alt + B",
      action: "Buffer to Batch Queue",
      desc: "Instant freezing of the visible text coordinates and pushes it into bulk pipelines.",
      category: "Batch Operations"
    },
    {
      combination: "Alt + R",
      action: "Structured Gemini Refinement",
      desc: "Sends captured OCR to cloud Gemini Flash model to reorganize text formats into Markdown/Markdown lists.",
      category: "AI Correction"
    },
    {
      combination: "Alt + X",
      action: "Flush Memory Registry",
      desc: "Piles down visible text parameters and cleans workspace outputs instantly.",
      category: "System Cleaning"
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Intro Hero Section */}
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 flex items-start gap-4">
        <Keyboard className="w-8 h-8 text-sky-450 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <span>High-Speed Keyboard Integration Desk</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Boost your productivity by binding your workflow to local key triggers. Speed up high-frequency screen-capturing by running OCR instantly while streaming movies, lecture slideshows, or code webinars in the background.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Shortcuts list */}
        <div className="md:col-span-8 space-y-4">
          <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800/80">
            <h3 className="text-xs font-bold text-slate-300 tracking-wider uppercase border-b border-slate-850 pb-3 mb-4">
              ACTIVE SUITE HOTKEY INTERFACES
            </h3>

            <div className="space-y-3">
              {shortcuts.map((sh, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-950 p-4 rounded-lg border border-slate-850 hover:border-slate-800 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-xs font-bold text-slate-200">{sh.action}</span>
                      <span className="text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.2 rounded font-mono border border-slate-800">
                        {sh.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-normal max-w-md">{sh.desc}</p>
                  </div>

                  <div className="shrink-0 flex items-center">
                    <kbd className="bg-slate-900 px-3 py-1.5 rounded-lg border-b-2 border-slate-800 font-mono text-xs font-bold text-sky-400 select-all group-hover:bg-slate-850 transition-colors">
                      {sh.combination}
                    </kbd>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Workflow Tips and setup */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-sky-400" />
              <span>Interactive Quick-Test Terminal</span>
            </span>
            <p className="text-[11px] text-slate-400 leading-normal">
              Activate the selected video screen portion of a running video, then write, slide, or drag. While playing your simulation slideshow, focus outside of input fields and try pressing <kbd className="bg-slate-950 px-1 text-slate-300 font-mono">Space</kbd> or <kbd className="bg-slate-950 px-1 text-slate-300 font-mono">Alt+C</kbd> to see keyboard actions execute!
            </p>

            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/80 space-y-2">
              <p className="text-[9px] font-mono text-slate-500 uppercase">Automation Telemetry Status</p>
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between border-b border-slate-900 pb-1">
                  <span className="text-slate-400 text-[11px]">System Listerners:</span>
                  <span className="text-emerald-400 font-mono font-semibold text-[11px]">ARMED & ACTIVE</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-900 pb-1">
                  <span className="text-slate-400 text-[11px]">Input Interception:</span>
                  <span className="text-teal-400 font-mono text-[11px]">DISABLED IN TEXTAREAS</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Hotkeys Mapping:</span>
                  <span className="text-slate-300 font-mono text-[11px]">ALT KEY STANDARD</span>
                </div>
              </div>
            </div>
          </div>

          {/* Workflow blueprint */}
          <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-850 space-y-2.5 text-xs">
            <h4 className="font-bold text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Perfect Workflow Blueprints</span>
            </h4>
            <div className="space-y-2 text-slate-400 leading-relaxed font-sans">
              <div className="flex gap-2">
                <CornerDownRight className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <p><strong>Lecture Snippets:</strong> Drag selector over text column. Press **Alt+B** sequentially as presentation updates. Download batch master block once done.</p>
              </div>
              <div className="flex gap-2">
                <CornerDownRight className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <p><strong>Speed Code-Mining:</strong> Set Selector over code windows. Hit **Alt+C** to extract, then **Alt+R** to format cleanly with Gemini, ensuring zero syntax errors.</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
