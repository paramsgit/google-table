import { Clipboard, FileSpreadsheet } from "lucide-react";
import type { TableStats } from "../types";
import type { ClipboardEvent, RefObject } from "react";

interface PastePanelProps {
  pasteSource: string;
  stats: TableStats;
  pasteAreaRef: RefObject<HTMLDivElement | null>;
  handlePasteEvent: (e: ClipboardEvent<HTMLDivElement>) => void;
}

export default function PastePanel({
  pasteSource,
  stats,
  pasteAreaRef,
  handlePasteEvent,
}: PastePanelProps) {
  return (
    <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-sm">
      <h2 className="text-sm font-bold text-neutral-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
        <Clipboard className="w-4 h-4 text-indigo-600" /> 1. Paste Table Target
      </h2>
      <div
        ref={pasteAreaRef}
        onPaste={handlePasteEvent}
        tabIndex={0}
        className="w-full h-40 border-2 border-dashed border-neutral-300 dark:border-neutral-800 hover:border-indigo-400 dark:hover:border-indigo-600 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer focus:outline-none focus:border-indigo-500 transition-all"
      >
        <FileSpreadsheet className="w-6 h-6 text-neutral-400" />
        <p className="text-xs font-semibold">
          Click here and press{" "}
          <kbd className="px-1.5 py-0.5 bg-neutral-200 dark:bg-neutral-700 rounded text-[10px] shadow-sm">
            Ctrl+V
          </kbd>
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs bg-neutral-50 dark:bg-neutral-900 p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800/50">
        <span>
          Source:{" "}
          <strong className="text-indigo-600 dark:text-indigo-400">
            {pasteSource}
          </strong>
        </span>
        {stats.cells > 0 && (
          <span className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
            {stats.rows}x{stats.cols}
          </span>
        )}
      </div>
    </div>
  );
}
