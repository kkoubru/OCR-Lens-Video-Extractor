import React, { useState } from "react";
import { 
  Layers, 
  Play, 
  Trash2, 
  Download, 
  Copy, 
  Check, 
  Loader2, 
  FileImage, 
  AlertCircle,
  Sparkles,
  FileText
} from "lucide-react";
import Tesseract from "tesseract.js";
import { BatchItem } from "../types";

interface BatchCenterProps {
  batchQueue: BatchItem[];
  onSetBatchQueue: React.Dispatch<React.SetStateAction<BatchItem[]>>;
  primaryLanguage: string;
}

export default function BatchCenter({
  batchQueue,
  onSetBatchQueue,
  primaryLanguage
}: BatchCenterProps) {
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentItemIndex, setCurrentItemIndex] = useState<number>(-1);
  const [compiledResult, setCompiledResult] = useState<string>("");
  const [copiedCompiled, setCopiedCompiled] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Drag and drop or manual file selection to batch
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Uri = reader.result as string;
        const newItem: BatchItem = {
          id: crypto.randomUUID(),
          name: file.name,
          timestamp: new Date().toLocaleTimeString(),
          screenshot: base64Uri,
          status: "pending"
        };
        onSetBatchQueue((prev) => [...prev, newItem]);
      };
      reader.readAsDataURL(file);
    });
    showToast(`Added ${files.length} custom files to OCR batch catalog!`);
  };

  // Run sequential batch processing
  const runBatchOCR = async () => {
    if (batchQueue.length === 0) {
      showToast("Batch queue is currently empty.");
      return;
    }
    setIsProcessing(true);
    showToast("Commencing sequential local OCR dispatch...");

    const updatedQueue = [...batchQueue];

    for (let i = 0; i < updatedQueue.length; i++) {
      if (updatedQueue[i].status === "done") continue; // Skip already ran frames

      setCurrentItemIndex(i);
      updatedQueue[i].status = "processing";
      onSetBatchQueue([...updatedQueue]);

      try {
        const result = await Tesseract.recognize(
          updatedQueue[i].screenshot,
          primaryLanguage
        );

        updatedQueue[i].status = "done";
        updatedQueue[i].text = result.data.text || "";
      } catch (err: any) {
        console.error("Batch OCR err at item:", i, err);
        updatedQueue[i].status = "failed";
        updatedQueue[i].errorMessage = err.message || "Failed during Tesseract translation.";
      }

      onSetBatchQueue([...updatedQueue]);
    }

    setIsProcessing(false);
    setCurrentItemIndex(-1);
    showToast("Batch pipeline OCR sequence completed nominal!");
    
    // Automatically auto-assemble the master text
    generateMasterCompilation(updatedQueue);
  };

  // Compile individual OCR parts into a singular, beautiful structured document
  const generateMasterCompilation = (currentQueue: BatchItem[]) => {
    let result = "";
    result += `====================================================\n`;
    result += `   SCREEN PORTION OCR SUITE - BATCH MASTER EXPORT   \n`;
    result += `   Compiled on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}  \n`;
    result += `====================================================\n\n`;

    currentQueue.forEach((item, idx) => {
      result += `## ${idx + 1}. SECTION TITLE: ${item.name} (${item.timestamp})\n`;
      result += `----------------------------------------------------\n`;
      if (item.status === "done") {
        result += item.text ? item.text.trim() : "[Empty text block caught]";
      } else if (item.status === "failed") {
        result += `[ERROR FILE EXTACT: ${item.errorMessage || "Fault error occurred during scanning"}]`;
      } else {
        result += `[STATUS PENDING: Non-processed item]`;
      }
      result += `\n\n====================================================\n\n`;
    });

    setCompiledResult(result);
  };

  // Copy compiled logs to system clipboard
  const handleCopyCompiled = () => {
    if (!compiledResult) return;
    navigator.clipboard.writeText(compiledResult)
      .then(() => {
        setCopiedCompiled(true);
        setTimeout(() => setCopiedCompiled(false), 2500);
        showToast("Master aggregate batch copied directly to clipboard!");
      })
      .catch(() => showToast("Fail secure clipboard check."));
  };

  // Download compiled file
  const handleDownloadCompiled = () => {
    if (!compiledResult) return;
    const blob = new Blob([compiledResult], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `OCR-BatchMaster-${new Date().toISOString().slice(0,10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Aggregated text file exported successfully!");
  };

  // Clear single items
  const handleRemoveItem = (id: string) => {
    onSetBatchQueue((prev) => prev.filter((item) => item.id !== id));
  };

  // Flush Queue
  const handleClearAll = () => {
    onSetBatchQueue([]);
    setCompiledResult("");
    showToast("Batch catalogs purged.");
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-12 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-xl bg-slate-900 border-slate-800 text-xs text-sky-400">
          <div className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header and Core Setup Row */}
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <span>Workflow Batch Processing Center</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Append snapshot chunks directly from the live video, or drag in slides, presentation screenshots, or system image buffers to OCR transcode all in bulk.
          </p>
        </div>

        <div className="flex gap-2">
          {batchQueue.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs text-red-400 hover:text-red-300 bg-slate-950 px-3 py-2 rounded-lg border border-red-950/40 hover:border-red-900/50 font-bold transition-all"
            >
              Clear Catalog
            </button>
          )}

          <label className="text-xs text-slate-300 hover:text-slate-100 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 hover:border-slate-700 font-semibold cursor-pointer transition-all flex items-center gap-1.5">
            <FileImage className="w-4 h-4 text-sky-400" />
            <span>Add Screenshots</span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={runBatchOCR}
            disabled={isProcessing || batchQueue.length === 0}
            className="text-xs bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-slate-100 px-4 py-2 rounded-lg font-bold transition-all disabled:opacity-40 flex items-center gap-2 shadow-[0_4px_10px_rgba(56,189,248,0.15)]"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>Run Sequencer OCR</span>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Film Strip Queue */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/80 min-h-[400px]">
            <div className="flex justify-between items-center border-b border-slate-850 pb-3 mb-4">
              <span className="text-xs font-bold text-slate-300 tracking-wider uppercase">Active Batch Pipeline Queue ({batchQueue.length} segments)</span>
              {batchQueue.length > 0 && (
                <button
                  onClick={() => generateMasterCompilation(batchQueue)}
                  className="text-[10px] text-sky-400 font-semibold"
                  title="Recalculate textual alignments"
                >
                  Regenerate Manifest
                </button>
              )}
            </div>

            {batchQueue.length === 0 ? (
              <div className="h-[300px] flex flex-col items-center justify-center text-center text-slate-600 gap-3">
                <Layers className="w-12 h-12 text-slate-820" />
                <div>
                  <p className="text-sm font-semibold text-slate-400">Batch Processing is Empty</p>
                  <p className="text-xs max-w-xs px-4 opacity-75 mt-1">To add frames, go to &apos;Selected Video OCR&apos; and click &quot;Append to Batch&quot; or import files directly.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {batchQueue.map((item, index) => (
                  <div 
                    key={item.id}
                    className={`bg-slate-950/80 rounded-lg border transition-all p-3 flex flex-col justify-between h-48 group relative ${
                      currentItemIndex === index 
                        ? "border-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.3)] bg-slate-900/30" 
                        : item.status === "done" 
                        ? "border-emerald-950/60 bg-emerald-950/5 hover:border-emerald-900" 
                        : item.status === "failed" 
                        ? "border-red-950 bg-red-950/10" 
                        : "border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    {/* Item header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="truncate">
                        <span className="text-[10px] font-mono text-sky-400 pr-1">[{index + 1}]</span>
                        <span className="text-xs font-semibold text-slate-200" title={item.name}>{item.name}</span>
                        <p className="text-[9px] text-slate-500 font-mono leading-none mt-1">{item.timestamp}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={isProcessing}
                        className="text-slate-550 hover:text-red-400 p-1 rounded hover:bg-slate-900 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete source capture"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Image visual thumbnail & text overlay */}
                    <div className="flex gap-3 my-2.5 overflow-hidden flex-1 items-center">
                      <img 
                        src={item.screenshot} 
                        alt="Crop Slice" 
                        className="h-16 w-16 object-cover bg-slate-900 rounded border border-slate-800 shrink-0" 
                      />
                      <div className="flex-1 overflow-hidden h-full flex flex-col justify-center">
                        {item.status === "pending" && (
                          <div className="text-[11px] text-slate-500 italic">Pending OCR processing...</div>
                        )}
                        {item.status === "processing" && (
                          <div className="flex items-center gap-1.5 text-xs text-sky-400 font-mono">
                            <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                            <span>Parsing glyphs...</span>
                          </div>
                        )}
                        {item.status === "done" && (
                          <p className="text-[11px] font-mono text-slate-350 line-clamp-3 select-none leading-relaxed">
                            {item.text ? item.text : <span className="italic opacity-40">[No text derived]</span>}
                          </p>
                        )}
                        {item.status === "failed" && (
                          <div className="flex items-start gap-1 p-1 bg-red-950/30 rounded text-[10px] text-red-400">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span className="line-clamp-2">{item.errorMessage}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status Ribbon overlay */}
                    <div className="flex items-center justify-between border-t border-slate-900 pt-2 text-[10px]">
                      <span className="font-mono text-[9px] text-slate-500">Source: Crop Port</span>
                      <div className="flex items-center gap-1">
                        {item.status === "done" && (
                          <>
                            <span className="text-emerald-400 font-bold bg-emerald-950/70 border border-emerald-900/50 py-0.2 px-2 rounded-full">
                              Completed Simple Local
                            </span>
                            {item.text && (
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(item.text || "");
                                  showToast(`Copied Item #${index+1} text!`);
                                }}
                                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-slate-200"
                                title="Copy single block"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            )}
                          </>
                        )}
                        {item.status === "pending" && (
                          <span className="text-slate-500 bg-slate-900 border border-slate-800 py-0.2 px-2 rounded-full">
                            Pending State
                          </span>
                        )}
                        {item.status === "failed" && (
                          <span className="text-rose-400 bg-rose-950/60 border border-rose-900 py-0.2 px-1.5 rounded-full">
                            Fault Error
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Aggregate Master Compiled Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Aggregated Master Export</span>
              </span>
              {compiledResult && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleCopyCompiled}
                    className="p-1 rounded hover:bg-slate-800 text-slate-300"
                    title="Copy compiled bundle"
                  >
                    {copiedCompiled ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={handleDownloadCompiled}
                    className="p-1 rounded hover:bg-slate-800 text-slate-350"
                    title="Export clipboard ready txt log file"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {compiledResult ? (
              <div className="space-y-4">
                <div className="w-full bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-xs max-h-[380px] overflow-y-auto leading-relaxed select-text text-slate-200">
                  <pre className="whitespace-pre-wrap">{compiledResult}</pre>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-center">
                  <button
                    onClick={handleCopyCompiled}
                    className="bg-indigo-650 hover:bg-indigo-600 text-slate-100 py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Master File</span>
                  </button>
                  <button
                    onClick={handleDownloadCompiled}
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 py-2 rounded text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download TXT File</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/60 p-6 rounded-lg text-center text-slate-650 border border-dashed border-slate-800/80 flex flex-col items-center justify-center min-h-[300px] gap-2">
                <FileText className="w-10 h-10 text-slate-800" />
                <p className="text-xs font-semibold text-slate-500">Aggregate Document Not Created</p>
                <p className="text-[10px] text-slate-600 px-4">Once you initiate the sequential OCR queue or manually click &quot;Regenerate Manifest,&quot; a clean aggregated workbook will compile right here.</p>
              </div>
            )}
          </div>

          {/* Workflow Integration Pro-tip card */}
          <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-850 space-y-2 text-xs">
            <h4 className="font-semibold text-slate-300">Continuous Capture Workflow:</h4>
            <ol className="list-decimal list-inside text-slate-400 space-y-1.5 pl-1 leading-relaxed">
              <li>Open a video or screen loop deck.</li>
              <li>Position your bounding selector over slide/text portion.</li>
              <li>Keep hitting <kbd className="bg-slate-900 px-1 rounded text-slate-300">Alt+B</kbd> as slides update/seek.</li>
              <li>Open this tab and run batch to compile all frames into one cleanly structured copy.</li>
            </ol>
          </div>
        </div>

      </div>

    </div>
  );
}
