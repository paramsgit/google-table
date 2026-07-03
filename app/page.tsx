"use client";
import React, { useState, useEffect, useRef, ClipboardEvent } from "react";
import { Trash2, Table, Sparkles } from "lucide-react";
import type { CleanerOptions, TableStats, ToastNotification, TabType } from "./types";
import { extractTableFromClipboard, transformTableHtml } from "./lib/tableUtils";
import Toast from "./components/Toast";
import PastePanel from "./components/PastePanel";
import OptionsPanel from "./components/OptionsPanel";
import OutputPanel from "./components/OutputPanel";

export default function App() {
  const [rawHtml, setRawHtml] = useState<string>("");
  const [cleanedHtml, setCleanedHtml] = useState<string>("");
  const [markdownOutput, setMarkdownOutput] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabType>("preview");
  const [pasteSource, setPasteSource] = useState<string>("None yet");
  const [options, setOptions] = useState<CleanerOptions>({
    stripStyles: true,
    stripClasses: true,
    stripIds: true,
    stripWidthHeight: true,
    keepSemanticFormatting: true,
    useTailwindClasses: true,
    stripedRows: true,
    compactSpacing: false,
    headerStyles: true,
    tableBorder: true,
    removeEmptyRows: true,
  });

  const [stats, setStats] = useState<TableStats>({ rows: 0, cols: 0, cells: 0 });
  const [notification, setNotification] = useState<ToastNotification | null>(null);
  const pasteAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 3000);
    return () => clearTimeout(timer);
  }, [notification]);

  const showToast = (message: string, type: ToastNotification["type"] = "success") => {
    setNotification({ message, type });
  };

  const handleCopyText = (text: string, typeLabel: string) => {
    if (!navigator.clipboard) {
      showToast("Clipboard API unavailable.", "error");
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(`${typeLabel} copied!`, "success"))
      .catch(() => showToast("Could not copy automatically.", "error"));
  };

  const processPasteData = (htmlContent: string, plainTextContent: string) => {
    const result = extractTableFromClipboard(htmlContent, plainTextContent);
    if (!result) {
      showToast("No tabular content detected.", "error");
      return;
    }

    setRawHtml(result.targetHtml);
    setPasteSource(result.source);

    const transformed = transformTableHtml(result.targetHtml, options);
    setCleanedHtml(transformed.cleanedHtml);
    setMarkdownOutput(transformed.markdown);
    setStats(transformed.stats);
  };

  const handlePasteEvent = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const htmlData = clipboardData.getData("text/html");
    const textData = clipboardData.getData("text/plain");

    processPasteData(htmlData, textData);
    showToast("Table successfully captured!", "success");
  };

  const handleOptionChange = (key: keyof CleanerOptions) => {
    const updated = { ...options, [key]: !options[key] };
    setOptions(updated);
    if (!rawHtml) return;

    const transformed = transformTableHtml(rawHtml, updated);
    setCleanedHtml(transformed.cleanedHtml);
    setMarkdownOutput(transformed.markdown);
    setStats(transformed.stats);
  };

  const clearConverter = () => {
    setRawHtml("");
    setCleanedHtml("");
    setMarkdownOutput("");
    setPasteSource("None yet");
    setStats({ rows: 0, cols: 0, cells: 0 });
    showToast("Converter cleared", "info");
  };

  const loadDemoTable = () => {
    const demoHtml = `
      <table>
        <thead>
          <tr><th>Feature</th><th>Source Data</th><th>Output Quality</th></tr>
        </thead>
        <tbody>
          <tr><td>Inline styles</td><td>Heavy Junk</td><td>Clean & Semantic</td></tr>
          <tr><td>Tailwind Presets</td><td>None</td><td>Fully Integrated</td></tr>
        </tbody>
      </table>
    `;

    processPasteData(demoHtml, "");
    showToast("Demo table loaded!", "success");
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 flex flex-col font-sans transition-colors duration-200">
      <Toast notification={notification} />

      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md">
              <Table className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Paste-to-HTML Table Converter
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadDemoTable}
              className="px-3.5 py-1.5 text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Load Demo
            </button>
            <button
              onClick={clearConverter}
              className="px-3.5 py-1.5 text-xs font-semibold bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 rounded-lg flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 flex flex-col gap-6">
          <PastePanel
            pasteSource={pasteSource}
            stats={stats}
            pasteAreaRef={pasteAreaRef}
            handlePasteEvent={handlePasteEvent}
          />
          <OptionsPanel options={options} handleOptionChange={handleOptionChange} />
        </section>

        <OutputPanel
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          cleanedHtml={cleanedHtml}
          markdownOutput={markdownOutput}
          handleCopyText={handleCopyText}
        />
      </main>
    </div>
  );
}
