import React, { useState, useRef, useEffect, useCallback } from "react";
import { 
  Play, 
  Pause, 
  Tv, 
  Upload, 
  Volume2, 
  VolumeX,
  Maximize2, 
  ChevronRight, 
  Copy, 
  Download, 
  Sparkles, 
  FileText, 
  Layers, 
  RefreshCw, 
  Trash2, 
  Check, 
  AlertCircle,
  Clock,
  Settings,
  Flame,
  LayoutGrid,
  Circle
} from "lucide-react";
import Tesseract from "tesseract.js";
import { BatchItem, CaptureLog, CropArea } from "../types";

interface ScreenPortionOCRLimitProps {
  onAddBatchItem: (item: BatchItem) => void;
  primaryLanguage: string;
  autoCopyOnCapture: boolean;
  onRealTimeStateChange: (isActive: boolean) => void;
}

export default function ScreenPortionOCR({
  onAddBatchItem,
  primaryLanguage,
  autoCopyOnCapture,
  onRealTimeStateChange
}: ScreenPortionOCRLimitProps) {
  // Video and Streaming state
  const [videoSource, setVideoSource] = useState<"screen" | "file" | "simulation">("simulation");
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(30);
  const [streamActive, setStreamActive] = useState<boolean>(false);

  // Bounding Box Crop State (stored in percentage relative to the video viewport container 0-100)
  const [crop, setCrop] = useState<CropArea>({ x: 20, y: 25, w: 60, h: 45 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [resizeDirection, setResizeDirection] = useState<string>("");
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialCrop, setInitialCrop] = useState<CropArea>({ x: 0, y: 0, w: 0, h: 0 });

  // OCR capture and AI state
  const [isOcrProcessing, setIsOcrProcessing] = useState<boolean>(false);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrResult, setOcrResult] = useState<string>("");
  const [ocrDuration, setOcrDuration] = useState<number>(0);
  const [capturedImageUri, setCapturedImageUri] = useState<string>("");

  // Real-time OCR
  const [isRealTime, setIsRealTime] = useState<boolean>(false);
  const [realTimeStats, setRealTimeStats] = useState<{ fps: number; latency: number }>({ fps: 0, latency: 0 });

  // Gemini State
  const [aiMode, setAiMode] = useState<"markdown" | "correct" | "code" | "items">("markdown");
  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<string>("");
  
  // Historical Log
  const [logs, setLogs] = useState<CaptureLog[]>([]);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simulationCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const realTimeTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic Video Slideshow Simulation State
  const simSlideRef = useRef<number>(0);
  const simTextSnippetRef = useRef<string[]>([
    "// Welcome to Screen Portion OCR Suite",
    "import { createServer } from 'http';",
    "const server = createServer((req, res) => {",
    "  res.writeHead(200, { 'Content-Type': 'text/plain' });",
    "  res.end('OCR Running perfectly!\\n');",
    "});",
    "server.listen(3000, () => {",
    "  console.log('Server is online at port: 3000');",
    "});"
  ]);

  // Show status toasts helper
  const showStatus = (text: string, type: "success" | "error" | "info" = "success") => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // ----------------------------------------------------
  // Dynamic Presentation Simulation Engine
  // Generates real dynamic canvas coding logs for testing OCR
  // ----------------------------------------------------
  useEffect(() => {
    if (videoSource !== "simulation") {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
      return;
    }

    const canvas = simulationCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let localFrame = 0;
    const drawSimulation = () => {
      localFrame++;
      
      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e293b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid Pattern
      ctx.strokeStyle = "rgba(148, 163, 184, 0.05)";
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Title header
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.fillRect(20, 20, canvas.width - 40, 45);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      ctx.strokeRect(20, 20, canvas.width - 40, 45);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 15px 'JetBrains Mono', monospace";
      ctx.fillText("VIDEO STREAM OCR INTERACTIVE SIMULATION", 40, 48);

      // Slide indicator
      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px sans-serif";
      ctx.fillText(`Slide ${Math.floor(localFrame / 150) % 3 + 1} / 3 | Timestamp: 10:48:${Math.floor(localFrame / 30) % 60}`, canvas.width - 240, 46);

      // Main Container Box
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(40, 95, canvas.width - 80, canvas.height - 145);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.15)";
      ctx.strokeRect(40, 95, canvas.width - 80, canvas.height - 145);

      // Slide content
      const slideIndex = Math.floor(localFrame / 150) % 3;
      if (slideIndex === 0) {
        // CODE PRESENTATION
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 14px 'JetBrains Mono', monospace";
        ctx.fillText("1. JAVASCRIPT MICROSERVICE LOGS:", 60, 130);

        ctx.fillStyle = "#f8fafc";
        ctx.font = "12px 'JetBrains Mono', monospace";
        simTextSnippetRef.current.forEach((line, index) => {
          ctx.fillText(line, 80, 165 + index * 26);
        });

        // Flash caret
        if (Math.floor(localFrame / 10) % 2 === 0) {
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(80 + ctx.measureText(simTextSnippetRef.current[simTextSnippetRef.current.length - 1]).width + 4, 348, 8, 14);
        }
      } else if (slideIndex === 1) {
        // METRICS / STATS TAB
        ctx.fillStyle = "#bef264";
        ctx.font = "bold 14px 'JetBrains Mono', monospace";
        ctx.fillText("2. ACTIVE ENGINE TELEMETRY STATUS:", 60, 130);

        ctx.fillStyle = "#f8fafc";
        ctx.font = "12px sans-serif";
        ctx.fillText("[Cores Loaded] : Intel Xeon Cascade Lake v2", 80, 170);
        ctx.fillText("[Active Ports] : 22, 80, 443, 3000, 8080", 80, 200);
        ctx.fillText("[Database Log] : Sync committed to Firestore", 80, 230);
        ctx.fillText("[Security SDK] : OAUTH scope setup: validated", 80, 260);
        ctx.fillText("[Memory Lease] : Heap usage at 84.6% nominal", 80, 290);
        ctx.fillText("[Current Sync] : Success on packet index 28914", 80, 320);

        // Simulated visual bar chart inside
        ctx.fillStyle = "rgba(190, 242, 100, 0.2)";
        ctx.fillRect(450, 160, 250, 170);
        ctx.strokeStyle = "rgba(190, 242, 100, 0.4)";
        ctx.strokeRect(450, 160, 250, 170);
        
        ctx.fillStyle = "#bef264";
        ctx.fillRect(470, 210, 30, 100);
        ctx.fillRect(520, 190, 30, 120);
        ctx.fillRect(570, 240, 30, 70);
        ctx.fillRect(620, 175, 30, 135);
      } else {
        // PRESENTATION SLIDES
        ctx.fillStyle = "#f472b6";
        ctx.font = "bold 14px 'JetBrains Mono', monospace";
        ctx.fillText("3. HIGH-SPEED REAL-TIME RECOGNITION:", 60, 130);

        ctx.fillStyle = "#f8fafc";
        ctx.font = "13px sans-serif";
        ctx.fillText("OCR matches text inside dynamic display streams:", 80, 175);
        
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText("• Extracted strings are converted directly into clipboard assets.", 100, 215);
        ctx.fillText("• Fully offline-capable text compilation via Web Worker.", 100, 255);
        ctx.fillText("• Enhanced accuracy using modern machine learning APIs.", 100, 295);
        ctx.fillText("• Press Shift to snapshot immediately on coordinates.", 100, 335);
      }

      // Audio frequency wave simulation or timeline
      ctx.fillStyle = "rgba(56, 189, 248, 0.4)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x += 10) {
        const y = Math.sin(x * 0.04 + localFrame * 0.08) * 8 + (canvas.height - 20);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    simulationIntervalRef.current = setInterval(drawSimulation, 33); // ~30fps

    return () => {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    };
  }, [videoSource]);

  // ----------------------------------------------------
  // Share Screen Capture API (getDisplayMedia)
  // ----------------------------------------------------
  const handleTriggerScreenCapture = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            displaySurface: "browser",
          },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setIsPlaying(true);
          setStreamActive(true);
          setVideoSource("screen");
          showStatus("Screen Capture Feed Active!", "success");
        }
      } else {
        showStatus("getDisplayMedia API is not supported in this frame environment.", "error");
      }
    } catch (err: any) {
      console.warn("Display capture closed or rejected:", err);
      showStatus("Did not connect display stream: " + err.message, "info");
    }
  };

  // Upload custom video file to player
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setVideoSource("file");
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
        videoRef.current.load();
        videoRef.current.play();
      }
      showStatus(`Custom Video Uploaded: ${file.name}`, "success");
    }
  };

  // Safe Video play controller
  const togglePlay = () => {
    if (videoSource === "simulation") {
      setIsPlaying(!isPlaying);
      return;
    }
    const video = videoRef.current;
    if (video) {
      if (isPlaying) {
        video.pause();
        setIsPlaying(false);
      } else {
        video.play().catch(err => console.log(err));
        setIsPlaying(true);
      }
    }
  };

  // Safe volume toggler
  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !isMuted;
      setIsMuted(!isMuted);
    } else {
      setIsMuted(!isMuted);
    }
  };

  // ----------------------------------------------------
  // Crop & Box drag-and-resize mechanics
  // ----------------------------------------------------
  const handleBoxMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isResizing) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialCrop({ ...crop });
  };

  const handleAnchorMouseDown = (e: React.MouseEvent, direction: string) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setResizeDirection(direction);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialCrop({ ...crop });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!videoContainerRef.current) return;
    const rect = videoContainerRef.current.getBoundingClientRect();
    const containerWidth = rect.width;
    const containerHeight = rect.height;

    const deltaX = ((e.clientX - dragStart.x) / containerWidth) * 100;
    const deltaY = ((e.clientY - dragStart.y) / containerHeight) * 100;

    if (isDragging) {
      // Drag position bounds
      let newX = Math.max(0, Math.min(100 - crop.w, initialCrop.x + deltaX));
      let newY = Math.max(0, Math.min(100 - crop.h, initialCrop.y + deltaY));
      setCrop((prev) => ({ ...prev, x: newX, y: newY }));
    } else if (isResizing) {
      // Resize directions
      let newCrop = { ...crop };
      if (resizeDirection.includes("e")) {
        newCrop.w = Math.max(5, Math.min(100 - initialCrop.x, initialCrop.w + deltaX));
      }
      if (resizeDirection.includes("s")) {
        newCrop.h = Math.max(5, Math.min(100 - initialCrop.y, initialCrop.h + deltaY));
      }
      if (resizeDirection.includes("w")) {
        const possibleW = initialCrop.w - deltaX;
        if (possibleW >= 5 && initialCrop.x + deltaX >= 0) {
          newCrop.x = initialCrop.x + deltaX;
          newCrop.w = possibleW;
        }
      }
      if (resizeDirection.includes("n")) {
        const possibleH = initialCrop.h - deltaY;
        if (possibleH >= 5 && initialCrop.y + deltaY >= 0) {
          newCrop.y = initialCrop.y + deltaY;
          newCrop.h = possibleH;
        }
      }
      setCrop(newCrop);
    }
  }, [isDragging, isResizing, dragStart, initialCrop, crop, resizeDirection]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeDirection("");
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  // Standard crop box configurations helper
  const applyPresetCrop = (preset: "full" | "title" | "lowerThird" | "right") => {
    if (preset === "full") {
      setCrop({ x: 2, y: 2, w: 96, h: 96 });
    } else if (preset === "title") {
      setCrop({ x: 5, y: 5, w: 90, h: 22 });
    } else if (preset === "lowerThird") {
      setCrop({ x: 5, y: 70, w: 90, h: 25 });
    } else if (preset === "right") {
      setCrop({ x: 60, y: 15, w: 35, h: 70 });
    }
    showStatus(`Preset layout: ${preset} applied`, "info");
  };

  // ----------------------------------------------------
  // OCR Extraction Process via Canvas Drawing
  // ----------------------------------------------------
  const capturePortion = () => {
    return new Promise<string>((resolve, reject) => {
      const container = videoContainerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) {
        reject("UI Container references are stale.");
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject("Failed to obtain canvas coordinate context.");
        return;
      }

      // Determine actual frame size
      let sourceWidth = 1920;
      let sourceHeight = 1080;
      let sourceElement: HTMLVideoElement | HTMLCanvasElement | null = null;

      if (videoSource === "simulation") {
        const simCanvas = simulationCanvasRef.current;
        if (simCanvas) {
          sourceWidth = simCanvas.width;
          sourceHeight = simCanvas.height;
          sourceElement = simCanvas;
        }
      } else {
        const video = videoRef.current;
        if (video) {
          sourceWidth = video.videoWidth || 1920;
          sourceHeight = video.videoHeight || 1080;
          sourceElement = video;
        }
      }

      if (!sourceElement) {
        reject("No valid video stream element is running.");
        return;
      }

      // Compute cropped pixel areas
      const cropX = (crop.x / 100) * sourceWidth;
      const cropY = (crop.y / 100) * sourceHeight;
      const cropWidth = (crop.w / 100) * sourceWidth;
      const cropHeight = (crop.h / 100) * sourceHeight;

      canvas.width = cropWidth;
      canvas.height = cropHeight;

      // Draw the cropped rectangle onto storage canvas
      ctx.drawImage(
        sourceElement,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        cropWidth,
        cropHeight
      );

      // Convert to image uri
      const base64Uri = canvas.toDataURL("image/png");
      setCapturedImageUri(base64Uri);
      resolve(base64Uri);
    });
  };

  // Perform Local High-Speed OCR using tesseract.js
  const runOCR = async () => {
    if (isOcrProcessing) return;
    setIsOcrProcessing(true);
    setOcrProgress(5);
    const startTime = performance.now();

    try {
      const imageBytes = await capturePortion();
      setOcrProgress(30);

      const result = await Tesseract.recognize(
        imageBytes,
        primaryLanguage,
        {
          logger: (m) => {
            if (m.status === "recognizing text") {
              setOcrProgress(Math.floor(30 + m.progress * 60));
            }
          }
        }
      );

      const cleanText = result.data.text || "";
      setOcrResult(cleanText);
      
      const durationMs = Math.round(performance.now() - startTime);
      setOcrDuration(durationMs);
      setOcrProgress(100);

      // Add to log queue
      const newLog: CaptureLog = {
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString(),
        text: cleanText,
        engine: "Tesseract Local",
        isCopied: false,
        cropCoordinates: { 
          x: Math.round((crop.x / 100) * (simulationCanvasRef.current?.width || 1280)), 
          y: Math.round((crop.y / 100) * (simulationCanvasRef.current?.height || 720)), 
          w: Math.round((crop.w / 100) * (simulationCanvasRef.current?.width || 1280)), 
          h: Math.round((crop.h / 100) * (simulationCanvasRef.current?.height || 720)) 
        }
      };
      setLogs((prev) => [newLog, ...prev]);

      // Handle auto copy to clipboard
      if (autoCopyOnCapture && cleanText.trim().length > 0) {
        navigator.clipboard.writeText(cleanText)
          .then(() => showStatus("Extracted text of video portion copied directly to clipboard!", "success"))
          .catch(() => showStatus("Clipboard access block", "info"));
      } else {
        showStatus("Completed Screen Portion text extraction!", "success");
      }
    } catch (err: any) {
      console.error("Local OCR failed:", err);
      showStatus("OCR Error: " + err.message, "error");
    } finally {
      setIsOcrProcessing(false);
      setTimeout(() => setOcrProgress(0), 1000);
    }
  };

  // Perform Server-Side Ultra-Accuracy Multimodal Gemini OCR
  const runGeminiOCR = async () => {
    if (isOcrProcessing) return;
    setIsOcrProcessing(true);
    setOcrProgress(10);
    const startTime = performance.now();

    try {
      const imageBytes = await capturePortion();
      setOcrProgress(40);

      const response = await fetch("/api/gemini/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imageBytes,
          mimeType: "image/png"
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Server rejected OCR parsing request.");
      }

      setOcrProgress(80);
      const data = await response.json();
      const extractedText = data.text || "";

      setOcrResult(extractedText);
      const durationMs = Math.round(performance.now() - startTime);
      setOcrDuration(durationMs);
      setOcrProgress(100);

      // Add to log queue
      const newLog: CaptureLog = {
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString(),
        text: extractedText,
        engine: "Gemini Cloud",
        isCopied: false,
        cropCoordinates: { 
          x: Math.round((crop.x / 100) * 1280), 
          y: Math.round((crop.y / 100) * 720), 
          w: Math.round((crop.w / 100) * 1280), 
          h: Math.round((crop.h / 100) * 720) 
        }
      };
      setLogs((prev) => [newLog, ...prev]);

      if (autoCopyOnCapture && extractedText.trim().length > 0) {
        navigator.clipboard.writeText(extractedText)
          .then(() => showStatus("Gemini Cloud OCR text copied to clipboard!", "success"));
      } else {
        showStatus("High-Fidelity Gemini OCR completed successfully!", "success");
      }
    } catch (err: any) {
      console.error("Gemini OCR failed:", err);
      showStatus("Refined cloud OCR failure: " + err.message, "error");
    } finally {
      setIsOcrProcessing(false);
      setTimeout(() => setOcrProgress(0), 1000);
    }
  };

  // ----------------------------------------------------
  // Real-time OCR loop mechanism (Runs every 1000ms)
  // ----------------------------------------------------
  const toggleRealTimeOcr = () => {
    const nextState = !isRealTime;
    setIsRealTime(nextState);
    onRealTimeStateChange(nextState);

    if (nextState) {
      showStatus("Real-Time portion tracking is active. Sampling at 1-sec...", "success");
      const runRealTimeSample = async () => {
        const sampleStart = performance.now();
        try {
          const imageBytes = await capturePortion();
          const result = await Tesseract.recognize(
            imageBytes,
            primaryLanguage
          );
          
          if (result.data.text && result.data.text.trim()) {
            setOcrResult((prev) => {
              if (prev === result.data.text) return prev; // Avoid duplicate logging
              return result.data.text;
            });
            
            // Auto copy on real-time is disabled to avoid cluttering human's primary copy registers repetitively unless requested
            if (autoCopyOnCapture) {
              navigator.clipboard.writeText(result.data.text).catch(() => {});
            }
          }
          
          const latency = Math.round(performance.now() - sampleStart);
          setRealTimeStats({ fps: 1, latency });
        } catch (err) {
          console.error("Real-time sample error:", err);
        }
        
        // Schedule next turn
        realTimeTimerRef.current = setTimeout(runRealTimeSample, 1200);
      };
      
      // Delay first immediately to let transitions render
      realTimeTimerRef.current = setTimeout(runRealTimeSample, 400);
    } else {
      if (realTimeTimerRef.current) clearTimeout(realTimeTimerRef.current);
      setRealTimeStats({ fps: 0, latency: 0 });
      showStatus("Real-time portion extraction deactivated.", "info");
    }
  };

  useEffect(() => {
    return () => {
      if (realTimeTimerRef.current) clearTimeout(realTimeTimerRef.current);
    };
  }, []);

  // ----------------------------------------------------
  // Refine text with Gemini AI API
  // ----------------------------------------------------
  const handleRefineWithGemini = async () => {
    if (!ocrResult || !ocrResult.trim()) {
      showStatus("There is no extracted text in visual memory to refine.", "error");
      return;
    }

    setIsAiProcessing(true);
    showStatus("AI is correcting layout typos and assembling formats...", "info");

    try {
      const response = await fetch("/api/gemini/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: ocrResult,
          mode: aiMode,
          language: primaryLanguage === "eng" ? "English" : primaryLanguage
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Refiner failure");
      }

      const data = await response.json();
      setAiResult(data.refinedText || "");
      showStatus("Gemini analysis and refinement successful!", "success");
    } catch (err: any) {
      console.error(err);
      showStatus("Gemini API Client error: " + err.message, "error");
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Add the current cropped frame as a file into the Batch Center queue
  const handleAddToBatchQueue = async () => {
    try {
      const imageBytes = await capturePortion();
      const item: BatchItem = {
        id: crypto.randomUUID(),
        name: `Frame Capture ${new Date().toLocaleTimeString()}`,
        timestamp: new Date().toLocaleTimeString(),
        screenshot: imageBytes,
        status: "pending"
      };
      
      onAddBatchItem(item);
      showStatus("Added cropped portion to Batch queue centers!", "success");
    } catch (err: any) {
      showStatus("Failed to freeze frame: " + err.message, "error");
    }
  };

  // Keyboard shortcut listeners for this screen
  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      // Avoid firing normal input shortcuts
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      // Check space pause play of simulation
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }

      // Alt + C : capture and execute local OCR
      if (e.altKey && (e.key === "c" || e.key === "C")) {
        e.preventDefault();
        runOCR();
      }

      // Alt + X : clear text box
      if (e.altKey && (e.key === "x" || e.key === "X")) {
        e.preventDefault();
        setOcrResult("");
        setAiResult("");
        showStatus("Text memory cleared.", "info");
      }

      // Alt + R : Refine with Gemini
      if (e.altKey && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        handleRefineWithGemini();
      }

      // Alt + B : Add current crop frame to Batch
      if (e.altKey && (e.key === "b" || e.key === "B")) {
        e.preventDefault();
        handleAddToBatchQueue();
      }
    };

    window.addEventListener("keydown", handleShortcuts);
    return () => {
      window.removeEventListener("keydown", handleShortcuts);
    };
  }, [ocrResult, crop, videoSource, isPlaying, primaryLanguage, autoCopyOnCapture, aiMode]);

  // Clipboard copy helper
  const copyToClipboard = (text: string, logId?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => {
        if (logId) {
          setCopiedStates((prev) => ({ ...prev, [logId]: true }));
          setTimeout(() => setCopiedStates((prev) => ({ ...prev, [logId]: false })), 2000);
        }
        showStatus("Text copied to clipboard register!", "success");
      })
      .catch(() => showStatus("Clipboard access denied", "error"));
  };

  // Download raw txt file helper
  const downloadTextFile = (text: string, prefix: string = "Extracted-OCR") => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${prefix}-${new Date().toISOString().slice(0,10)}-${Math.floor(Math.random()*1000)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showStatus("Text saved and exported successfully!", "success");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Dynamic Toast System */}
      {statusMessage && (
        <div className="fixed top-12 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-xl bg-slate-900 border-slate-800 text-xs text-slate-100 max-w-sm">
          {statusMessage.type === "success" && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
          {statusMessage.type === "error" && <AlertCircle className="w-3.5 h-3.5 text-red-400" />}
          {statusMessage.type === "info" && <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />}
          <span className="font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Dynamic Video Console */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-4">
            
            {/* Source selectors */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-semibold text-slate-200">Video Signal Input</h3>
              </div>
              <div className="flex gap-1.5 p-1 bg-slate-950/80 rounded-lg border border-slate-800/80">
                <button
                  onClick={() => setVideoSource("simulation")}
                  className={`text-[11px] px-3 py-1.5 rounded-md font-semibold transition-all ${
                    videoSource === "simulation"
                      ? "bg-sky-600 text-slate-100 shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Slides Simulator
                </button>
                <button
                  onClick={handleTriggerScreenCapture}
                  className={`text-[11px] px-2.5 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
                    videoSource === "screen"
                      ? "bg-sky-600 text-slate-100 shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                  title="Share screen, custom apps or browser videos directly"
                >
                  <Tv className="w-3.5 h-3.5 text-sky-400" />
                  Screen Port
                </button>
                <label className={`text-[11px] px-2.5 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  videoSource === "file"
                    ? "bg-sky-600 text-slate-100 shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}>
                  <Upload className="w-3.5 h-3.5" />
                  <span>File Deck</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Video Player Display */}
            <div 
              ref={videoContainerRef}
              className="w-full aspect-video bg-slate-950 rounded-lg border border-slate-800/60 overflow-hidden relative cursor-crosshair group"
            >
              {/* Simulation Canvas (rendered when selected) */}
              {videoSource === "simulation" && (
                <canvas 
                  ref={simulationCanvasRef}
                  width={1280}
                  height={720}
                  className="w-full h-full object-contain"
                />
              )}

              {/* Real Video Element (rendered for custom file uploads or display capture) */}
              {videoSource !== "simulation" && (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  preload="auto"
                  controls={false}
                  muted={isMuted}
                  loop
                  playsInline
                  onTimeUpdate={() => videoRef.current && setCurrentTime(videoRef.current.currentTime)}
                  onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)}
                  className="w-full h-full object-contain bg-slate-950"
                />
              )}

              {/* Bounding Box Crop frame (Drawn absolutely over the player viewport) */}
              <div
                style={{
                  left: `${crop.x}%`,
                  top: `${crop.y}%`,
                  width: `${crop.w}%`,
                  height: `${crop.h}%`
                }}
                onMouseDown={handleBoxMouseDown}
                className="absolute border-[2px] border-sky-400 bg-sky-500/10 shadow-[0_0_12px_rgba(56,189,248,0.25)] rounded-sm group/crop"
              >
                {/* Visual coordinate badge */}
                <div className="absolute top-2 left-2 bg-slate-950/90 text-[9px] font-mono text-sky-400 py-0.5 px-2 rounded-md border border-sky-500/30">
                  {Math.round(crop.w)}% × {Math.round(crop.h)}% [X:{Math.round(crop.x)} Y:{Math.round(crop.y)}]
                </div>

                {/* Focus reticle crosses */}
                <div className="absolute inset-0 pointer-events-none border border-dashed border-sky-400/20" />

                {/* Resizing Anchor Handles */}
                <div 
                  onMouseDown={(e) => handleAnchorMouseDown(e, "n")} 
                  className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 w-6 h-3 bg-sky-400 rounded-sm cursor-ns-resize border border-slate-900" 
                />
                <div 
                  onMouseDown={(e) => handleAnchorMouseDown(e, "s")} 
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1.5 w-6 h-3 bg-sky-400 rounded-sm cursor-ns-resize border border-slate-900" 
                />
                <div 
                  onMouseDown={(e) => handleAnchorMouseDown(e, "e")} 
                  className="absolute right-0 top-1/2 translate-x-1.5 -translate-y-1/2 w-3 h-6 bg-sky-400 rounded-sm cursor-ew-resize border border-slate-900" 
                />
                <div 
                  onMouseDown={(e) => handleAnchorMouseDown(e, "w")} 
                  className="absolute left-0 top-1/2 -translate-x-1.5 -translate-y-1/2 w-3 h-6 bg-sky-400 rounded-sm cursor-ew-resize border border-slate-900" 
                />
                <div 
                  onMouseDown={(e) => handleAnchorMouseDown(e, "se")} 
                  className="absolute bottom-0 right-0 translate-x-1 translate-y-1 w-3.5 h-3.5 bg-sky-500 rounded-sm cursor-nwse-resize border-2 border-slate-900" 
                />
                <div 
                  onMouseDown={(e) => handleAnchorMouseDown(e, "nw")} 
                  className="absolute top-0 left-0 -translate-x-1 -translate-y-1 w-3.5 h-3.5 bg-sky-500 rounded-sm cursor-nwse-resize border-2 border-slate-900" 
                />
              </div>
            </div>

            {/* Custom Interactive Player Controller Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={togglePlay}
                  className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors"
                  title="Pause/Play simulation (Shortcut: Space)"
                >
                  {isPlaying ? <Pause className="w-4 h-4 text-sky-400" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={toggleMute}
                  className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                  disabled={videoSource === "simulation"}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <div className="text-xs text-slate-400 font-mono">
                  {videoSource === "simulation" 
                    ? "Dynamic Slide Stream" 
                    : `${Math.round(currentTime)}s / ${Math.round(duration || 0)}s`}
                </div>
              </div>

              {/* Bounding Presets Layout */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-500 font-mono">CROPS:</span>
                <button 
                  onClick={() => applyPresetCrop("full")}
                  className="text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1 px-2.5 rounded text-slate-300"
                >
                  Full Stream
                </button>
                <button 
                  onClick={() => applyPresetCrop("title")}
                  className="text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1 px-2.5 rounded text-slate-300"
                >
                  Title Zone
                </button>
                <button 
                  onClick={() => applyPresetCrop("lowerThird")}
                  className="text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1 px-2.5 rounded text-slate-300"
                >
                  Subtitle Zone
                </button>
              </div>
            </div>
            
          </div>

          {/* Quick crop instructions */}
          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 flex items-start gap-3">
            <Clock className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">Portion Selection Guidelines</p>
              <p>Position the blue selection bounding box accurately over the text portion of the video above. Stretch the anchor points with your mouse. Use real-time togglers to capture dynamically as frames tick by, or press **Alt+C** for instantaneous snapshot crawling.</p>
            </div>
          </div>
        </div>

        {/* Right Side: OCR control center */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Main actions container */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                <h3 className="text-sm font-semibold text-slate-200 text-shadow-sm">OCR Control Deck</h3>
              </div>
              <div className="text-[10px] font-mono text-slate-400 bg-slate-950/80 px-2.5 py-0.5 rounded border border-slate-800">
                Engine: <span className="text-sky-400 font-bold uppercase">{primaryLanguage}</span>
              </div>
            </div>

            {/* OCR Progress bar */}
            {ocrProgress > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono text-sky-400">
                  <span>Crawling selected area visual bytes...</span>
                  <span className="font-bold">{ocrProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    style={{ width: `${ocrProgress}%` }}
                    className="bg-sky-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_#38bdf8]" 
                  />
                </div>
              </div>
            )}

            {/* Main triggers row */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={runOCR}
                disabled={isOcrProcessing}
                className="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-slate-100 py-3 px-4 rounded-lg font-bold text-xs transition-all shadow-[0_4px_10px_rgba(56,189,248,0.15)] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isOcrProcessing ? "animate-spin" : ""}`} />
                <span>Local Snapshot (Alt+C)</span>
              </button>

              <button
                onClick={runGeminiOCR}
                disabled={isOcrProcessing}
                className="bg-slate-950 border border-amber-500/30 hover:border-amber-500/60 text-amber-400 py-3 px-4 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                title="Use ultra-precise multimodal Gemini model to read text crops"
              >
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>Gemini Cloud OCR</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={toggleRealTimeOcr}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all border flex items-center justify-center gap-1.5 ${
                  isRealTime
                    ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-400"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Circle className={`w-1.5 h-1.5 ${isRealTime ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                <span>Real-Time OCR</span>
              </button>

              <button
                onClick={handleAddToBatchQueue}
                className="bg-slate-950 border border-slate-800 hover:border-slate-700 py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 transition-all flex items-center justify-center gap-1.5"
                title="Snapshot portion and store for bulk export later"
              >
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <span>Append to Batch</span>
              </button>
            </div>

            {/* Realtime stream details */}
            {isRealTime && (
              <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                <span className="text-emerald-400 animate-pulse">● TRACKING PORTION ACTIVE</span>
                <span className="text-slate-400">Sampler: 1.2s | Latency: <span className="text-emerald-400 font-bold">{realTimeStats.latency || "computing"}ms</span></span>
              </div>
            )}

            {/* Raw OCR result box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Live Memory Output:</span>
                <div className="flex items-center gap-1">
                  {ocrResult && (
                    <>
                      <button
                        onClick={() => copyToClipboard(ocrResult)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => downloadTextFile(ocrResult, "OCR-Captured")}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
                        title="Export directly into clipboard-ready file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => { setOcrResult(""); setOcrDuration(0); }}
                    className="p-1 rounded hover:bg-slate-800 text-rose-500 hover:text-rose-400 transition-colors"
                    title="Clear block text (Alt+X)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Text display console */}
              <div className="w-full bg-slate-950 rounded-lg p-3 border border-slate-800 relative z-20 min-h-[140px] max-h-[220px] overflow-y-auto">
                {ocrResult ? (
                  <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed select-text font-medium">
                    {ocrResult}
                  </pre>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8 text-slate-600 gap-2">
                    <FileText className="w-8 h-8 text-slate-800" />
                    <p className="text-xs font-semibold">Ready to Read Screen Portion</p>
                    <p className="text-[10px] px-4 opacity-70">Move the crop frame above and click &quot;Local Snapshot&quot; or enable background tracking.</p>
                  </div>
                )}
              </div>

              {ocrDuration > 0 && (
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 px-1 pt-0.5">
                  <span>Portion processing: <span className="text-sky-400 font-semibold">{ocrDuration}ms</span></span>
                  <span>Clipboard auto-sync: <span className={autoCopyOnCapture ? "text-emerald-500" : "text-amber-500"}>{autoCopyOnCapture ? "ON" : "OFF"}</span></span>
                </div>
              )}
            </div>

            {/* AI Refiner Widget */}
            {ocrResult && (
              <div className="bg-slate-950/60 p-3.5 rounded-lg border border-indigo-900/30 space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Gemini AI Refiner Context</span>
                  </div>
                  <div className="flex bg-slate-900 rounded p-0.5 border border-slate-800">
                    {(["markdown", "code", "correct"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setAiMode(mode)}
                        className={`text-[9px] px-2 py-1 font-mono rounded capitalize ${
                          aiMode === mode ? "bg-indigo-600 text-slate-100" : "text-slate-400"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleRefineWithGemini}
                  disabled={isAiProcessing}
                  className="w-full bg-indigo-650 hover:bg-indigo-600 text-slate-100 py-1.5 px-3 rounded text-xs font-semibold transition-all flex items-center justify-center gap-2"
                >
                  {isAiProcessing ? "Refining Code Structure..." : "Format & Fix OCR with Gemini (Alt+R)"}
                </button>

                {aiResult && (
                  <div className="space-y-1.5 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-indigo-400">REFINED RESULT:</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => copyToClipboard(aiResult)}
                          className="text-[10px] bg-indigo-900/40 hover:bg-indigo-900/60 text-indigo-300 py-0.5 px-2 rounded flex items-center gap-1 border border-indigo-700/30"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy API</span>
                        </button>
                        <button
                          onClick={() => downloadTextFile(aiResult, "Gemini-Refined-OCR")}
                          className="text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-300 p-1 rounded"
                          title="Save as TXT file"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      value={aiResult}
                      readOnly
                      rows={4}
                      className="w-full bg-slate-900/90 text-xs font-mono text-slate-200 p-2.5 rounded border border-slate-800 leading-relaxed outline-none resize-none"
                    />
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Historical Logs List */}
          {logs.length > 0 && (
            <div className="bg-slate-900/45 p-4 rounded-xl border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>Portion Capture History ({logs.length})</span>
                </span>
                <button
                  onClick={() => setLogs([])}
                  className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-1"
                >
                  Clear Logs
                </button>
              </div>

              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div 
                    key={log.id} 
                    className="flex flex-col bg-slate-950/70 p-2.5 rounded-md border border-slate-850 hover:border-slate-800 transition-colors gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-medium text-slate-400">{log.timestamp}</span>
                        <span className="text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.2 rounded font-semibold border border-slate-800">
                          {log.engine}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => copyToClipboard(log.text, log.id)}
                          className="text-[9px] font-semibold text-sky-400 hover:text-sky-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 inline-flex items-center gap-1"
                        >
                          {copiedStates[log.id] ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                          <span>{copiedStates[log.id] ? "Saved" : "Copy"}</span>
                        </button>
                        <button
                          onClick={() => downloadTextFile(log.text, "Captured-Log")}
                          className="bg-slate-900 hover:bg-slate-850 p-1 rounded hover:text-slate-200 text-slate-400"
                          title="Download TXT"
                        >
                          <Download className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] font-mono text-slate-300 truncate tracking-wide max-w-full">
                      {log.text ? log.text : <span className="italic text-slate-600">[Empty captured OCR segment]</span>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Hidden storage canvas for grabbing crops */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
