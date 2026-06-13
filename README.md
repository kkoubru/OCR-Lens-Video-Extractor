# Remix: Screen Portion OCR Suite

An advanced, hybrid local/cloud OCR productivity application designed to capture, extract, structure, and refine text content from running videos, stream tabs, screen shares, or regional camera crops in real time. 

Built with **React (Vite)** on the frontend and an **Express.js** backend, the suite combines local, offline-ready browser-based OCR with server-side multimodal AI processing using **Gemini 3.5 Flash** for high-precision formatting.

---

## 🎨 Visual Preview & Design Theme
The application is wrapped in a highly polished, high-contrast, corporate dark theme ("Cosmic Slate") consisting of:
*   **Deep Charcoal Dark Mode**: Elegant, eye-saving backgrounds (`#141414`) with thin subtle borders (`#333333`).
*   **Vibrant Blue Accent Colors**: High-fidelity sky and blue highlighting for active widgets, crops, and controls.
*   **Responsive Fluid Layouts**: Elegant bento-style design with rounded corners, custom-styled modern scrollbars, and micro-interactions.

---

## ✨ Features Checklist

### 1. Advanced Screen Portioned Crop & Capture
*   **Browser-native Screen Sharing**: Stream individual browser tabs, custom applications, or full monitors directly inside the app.
*   **Interactive Crop Overlay**: Drag, resize, and position a custom region-of-interest box anywhere on top of the live video stream.
*   **Instant Freezing & Snapshots**: Lock a specific frame, adjust coordinates, and run OCR instantaneously.

### 2. Hybrid OCR Processing Architecture
*   **Local Tesseract.js Model**: Zero-delay OCR running fully in-browser for typical English text streams.
*   **Gemini 3.5 Flash Multimodal OCR**: High-accuracy visual reasoning that takes base64 image crops and extracts complex layouts, multi-language symbols, formulas, indentations, and low-contrast text.

### 3. Smart One-Click Refinement Modes
Use Gemini AI to polish raw OCR artifact streams:
*   **Markdown Structure**: Recovers header structures, bulleted lists, standard paragraphs, and table grids from unstructured screen dumps.
*   **Code Correcting**: Cleans syntax bugs, fixes missing curly braces, brackets, or symbol scrambles, and wraps the result in proper markdown code blocks.
*   **Structured Item Lists**: Normalizes crawled lists into clean, line-by-line arrays, eliminating duplicates and extraneous noise.
*   **Standard Polish**: Smooths scanning noise, patches broken phrases, and recovers cut-off words.

### 4. Interactive Batch Queue Center
*   Queue up multiple snapshots or text snippets to process them in sequence.
*   Analyze status (Pending, Processing, Done, or Failed) and download or copy fully refined text sets individually or in bulk.

### 5. Extreme Accessibility & Productivity Shortcuts
Command your terminal lightning-fast via pre-configured global hotkeys:
*   `Alt + C`: Trigger instant regional crop capture and OCR analysis.
*   `Space`: Play or pause the active video background stream.
*   `Alt + X`: Quickly clear output buffers or reset selection boxes.
*   `Alt + R`: Direct immediate trigger to refine selected output.
*   `Alt + B`: Stage the current screenshot directly into the Batch Queue.

---

## 🗃️ Application Architecture & Folder Layout

```text
/
├── server.ts                  # Production-ready Express API & Vite dev server
├── metadata.json              # Applet deployment properties & permissions
├── vite.config.ts             # Vite setup with disabled HMR for stability
├── tsconfig.json              # TypeScript compilation specifications
├── package.json               # Node dependency mappings (React 19, Tesseract.js, GenAI)
└── src/
    ├── main.tsx               # Frontend startup entrypoint
    ├── App.tsx                # Master state controller (Shared settings, queue buffers)
    ├── index.css              # Custom font bindings (Inter, JetBrains Mono) & Tailwind theme
    ├── types.ts               # Structured TypeScript schemas (Crop coordinates, configurations)
    └── components/
        ├── Layout.tsx         # Unified dashboard frame, side navigations, and logs
        ├── ScreenPortionOCR.tsx# Live stream handler, canvas capture context, and Tesseract binding
        ├── BatchCenter.tsx    # Multi-task queue pipeline and bulk operations UI
        ├── CheatSheet.tsx     # Visually polished hotkey keyboard dashboard
        └── OcrSettings.tsx    # Primary configurations, default engine settings, languages
```

---

## 🚀 Getting Started & Local Setup

### System Prerequisites
Ensure you have **Node.js (version 18 or above)** installed on your machine.

### Installation
1. Clone your exported repository and open the project directory.
2. Install external package dependencies:
   ```bash
   npm install
   ```

### Configuration Setup
The Express backend relies on your personalized Google Gemini API key to drive high-accuracy multimodal OCR and text structural refinements.
1. Create a `.env` file in your root workspace:
   ```bash
   cp .env.example .env
   ```
2. Paste your Google AI Studio API Key:
   ```env
   GEMINI_API_KEY="AIzaSyYourSecretAPIKeyHere..."
   ```

### Running the Project Locally
Start the unified full-stack server (runs both API endpoints and hosts the static React bundle synchronously on port `3000`):
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to start extracting text.

---

## 🌐 Deploying & Exporting to GitHub

When exporting from Google AI Studio directly to your personal GitHub account:
1. Ensure `GEMINI_API_KEY` is added to your target deployment hosting environments (such as Render, Heroku, or Cloud Run environment variables).
2. The custom `package.json` build pipeline will automatically bundled-build the server using `esbuild` into high-performance `dist/server.cjs` when calling:
   ```bash
   npm run build
   ```
3. Run `npm run start` to host the compiled production assets.
