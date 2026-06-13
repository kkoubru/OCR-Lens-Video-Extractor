import React, { useState } from "react";
import Layout from "./components/Layout";
import ScreenPortionOCR from "./components/ScreenPortionOCR";
import BatchCenter from "./components/BatchCenter";
import CheatSheet from "./components/CheatSheet";
import OcrSettings from "./components/OcrSettings";
import { BatchItem, ActiveTab } from "./types";

export default function App() {
  // Global Shared States
  const [activeTab, setActiveTab] = useState<ActiveTab>("ocr");
  const [primaryLanguage, setPrimaryLanguage] = useState<string>("eng");
  const [autoCopyOnCapture, setAutoCopyOnCapture] = useState<boolean>(true);
  const [isRealTimeActive, setIsRealTimeActive] = useState<boolean>(false);
  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([]);

  // Callback to append snapshots from ScreenPortionOCR directly to Batch queue
  const handleAddBatchItem = (item: BatchItem) => {
    setBatchQueue((prev) => [...prev, item]);
  };

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      engineMode={primaryLanguage === "eng" ? "tesseract" : "gemini"}
      isRealTimeActive={isRealTimeActive}
      batchQueueSize={batchQueue.filter((item) => item.status === "pending").length}
    >
      {activeTab === "ocr" && (
        <ScreenPortionOCR
          onAddBatchItem={handleAddBatchItem}
          primaryLanguage={primaryLanguage}
          autoCopyOnCapture={autoCopyOnCapture}
          onRealTimeStateChange={setIsRealTimeActive}
        />
      )}

      {activeTab === "batch" && (
        <BatchCenter
          batchQueue={batchQueue}
          onSetBatchQueue={setBatchQueue}
          primaryLanguage={primaryLanguage}
        />
      )}

      {activeTab === "shortcuts" && <CheatSheet />}

      {activeTab === "settings" && (
        <OcrSettings
          primaryLanguage={primaryLanguage}
          setPrimaryLanguage={setPrimaryLanguage}
          autoCopyOnCapture={autoCopyOnCapture}
          setAutoCopyOnCapture={setAutoCopyOnCapture}
        />
      )}
    </Layout>
  );
}
