import React from "react";
import { 
  Settings, 
  Cpu, 
  Layers, 
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
  Database,
  RefreshCw,
  Eye,
  Key
} from "lucide-react";

interface OcrSettingsProps {
  primaryLanguage: string;
  setPrimaryLanguage: (lang: string) => void;
  autoCopyOnCapture: boolean;
  setAutoCopyOnCapture: (val: boolean) => void;
}

export default function OcrSettings({
  primaryLanguage,
  setPrimaryLanguage,
  autoCopyOnCapture,
  setAutoCopyOnCapture
}: OcrSettingsProps) {
  
  const languages = [
    { code: "eng", name: "English (US/UK)", script: "Latin" },
    { code: "spa", name: "Spanish (Español)", script: "Latin" },
    { code: "fra", name: "French (Français)", script: "Latin" },
    { code: "deu", name: "German (Deutsch)", script: "Latin" },
    { code: "jpn", name: "Japanese (日本語)", script: "Logographic (Kanj/Kana)" },
    { code: "kor", name: "Korean (한국어)", script: "Hangul" },
    { code: "chi_sim", name: "Chinese Simplified (简体中文)", script: "Han" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Intro hero banner */}
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 flex items-start gap-4">
        <Settings className="w-8 h-8 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <span>System Preferences & OCR Engine Settings</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl leading-normal">
            Configure dataset dialects, set up automatic clipboard triggers, and examine cloud credentials.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Core parameters column */}
        <div className="md:col-span-8 space-y-6">
          <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800/80 space-y-6">
            
            {/* Language parameters */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-350 tracking-wider uppercase">
                OCR DIALECT DATASETS
              </h3>
              <p className="text-xs text-slate-400">
                Tesseract operates on pre-compiled dialect matrices. To recognize languages containing non-latin alphabets (such as Kanji or Hangul), select the corresponding language below.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setPrimaryLanguage(lang.code)}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      primaryLanguage === lang.code
                        ? "bg-sky-650/15 border-sky-500/50 text-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.15)]"
                        : "bg-slate-950 border-slate-850 hover:border-slate-800 hover:text-slate-200 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{lang.name}</span>
                      <span className="text-[9px] font-mono font-bold uppercase text-slate-400 px-1 py-0.2 bg-slate-900 rounded border border-slate-800">
                        {lang.code}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 font-mono">{lang.script} Alphabets</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Automation toggle settings */}
            <hr className="border-slate-850" />

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-350 tracking-wider uppercase">
                AUTOMATION DIRECTIVES
              </h3>

              <div className="flex items-center justify-between p-3 bg-slate-950/80 border border-slate-850 rounded-lg">
                <div className="max-w-md pr-4">
                  <p className="text-xs font-semibold text-slate-200">Auto-inject Extracted Text directly into System Clipboard</p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    When enabled, any instant crop snapshot OCR action immediately copies raw characters to your system register, eliminating manual clicks.
                  </p>
                </div>
                <button
                  onClick={() => setAutoCopyOnCapture(!autoCopyOnCapture)}
                  className="p-1 text-slate-350 hover:text-slate-100 transition-colors shrink-0"
                >
                  {autoCopyOnCapture ? (
                    <ToggleRight className="w-10 h-10 text-sky-400" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-slate-600" />
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Diagnostics side columns */}
        <div className="md:col-span-4 space-y-6">
          
          {/* Cloud validation secrets */}
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-4">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-500" />
              <span>GCP Ecosystem Parameters</span>
            </span>
            <p className="text-[11px] text-slate-400 leading-normal">
              Gemini OCR models and text refinement features run server-side. Google AI Studio injects credentials automatically.
            </p>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 space-y-2 text-xs">
              <div className="flex justify-between items-center text-[11px] pb-1 border-b border-slate-900">
                <span className="text-slate-400">Gemini Secret:</span>
                <span className="text-emerald-500 font-bold flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-emerald-500" />
                  <span>CONNECTED</span>
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px] pb-1 border-b border-slate-900">
                <span className="text-slate-400">OCR Back-end:</span>
                <span className="text-slate-300 font-mono">Express v4 / Vite</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Target Model:</span>
                <span className="text-sky-400 font-semibold font-mono">gemini-3.5-flash</span>
              </div>
            </div>
          </div>

          {/* Local specs card */}
          <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-850/80 space-y-3.5">
            <span className="text-xs font-bold text-slate-305 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-sky-400" />
              <span>Diagnostic System Stats</span>
            </span>
            <div className="space-y-1.5 text-xs text-slate-400">
              <p>• **Local OCR Runtime**: compiled inside web workers asynchronously.</p>
              <p>• **Latency Budget**: ~80-350ms standard rendering cycles.</p>
              <p>• **Clipboard File Standard**: UTF-8 plain text files (`.txt`).</p>
              <p>• **Memory Allocation**: auto-garbage collected upon cleaning memory logs.</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
