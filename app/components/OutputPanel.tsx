import { Eye, Code, FileText, Copy } from "lucide-react";
import type { TabType } from "../types";

interface OutputPanelProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  cleanedHtml: string;
  markdownOutput: string;
  handleCopyText: (text: string, typeLabel: string) => void;
}

const tabItems: Array<{ key: TabType; label: string; icon: typeof Eye }> = [
  { key: "preview", label: "Preview", icon: Eye },
  { key: "html", label: "Cleaned HTML", icon: Code },
  { key: "markdown", label: "Markdown", icon: FileText },
];

export default function OutputPanel({
  activeTab,
  setActiveTab,
  cleanedHtml,
  markdownOutput,
  handleCopyText,
}: OutputPanelProps) {
  return (
    <section className="lg:col-span-7 flex flex-col bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900">
        <div className="flex gap-1">
          {tabItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                activeTab === key
                  ? "bg-white dark:bg-neutral-800 shadow-sm text-indigo-600 dark:text-indigo-400 font-bold"
                  : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {cleanedHtml && (
          <button
            onClick={() =>
              handleCopyText(
                activeTab === "markdown" ? markdownOutput : cleanedHtml,
                activeTab === "markdown" ? "Markdown" : "HTML Blueprint",
              )
            }
            className="p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 rounded-md transition-colors"
            title="Copy Content"
          >
            <Copy className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-5 flex-1 overflow-auto max-h-130 min-h-85 bg-white ">
        {!cleanedHtml ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 p-8">
            <div className="w-10 h-10 mb-2 opacity-50 text-indigo-500 rounded-full border border-current flex items-center justify-center">
              <span className="text-xl">📊</span>
            </div>
            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
              No output compiled yet
            </p>
            <p className="text-xs max-w-xs mt-1">
              Paste or import a rich text table template in Section 1 to view
              live code rendering.
            </p>
          </div>
        ) : (
          <>
            {activeTab === "preview" && (
              <div className="w-full overflow-x-auto p-2">
                <div dangerouslySetInnerHTML={{ __html: cleanedHtml }} />
              </div>
            )}

            {activeTab === "html" && (
              <pre className="text-xs font-mono bg-neutral-900 text-neutral-100 p-4 rounded-xl overflow-x-auto whitespace-pre">
                <code>{cleanedHtml}</code>
              </pre>
            )}

            {activeTab === "markdown" && (
              <pre className="text-xs font-mono bg-neutral-900 text-neutral-100 p-4 rounded-xl overflow-x-auto whitespace-pre">
                <code>{markdownOutput}</code>
              </pre>
            )}
          </>
        )}
      </div>
    </section>
  );
}
