import type { CleanerOptions } from "../types";

interface OptionsPanelProps {
  options: CleanerOptions;
  handleOptionChange: (key: keyof CleanerOptions) => void;
}

export default function OptionsPanel({
  options,
  handleOptionChange,
}: OptionsPanelProps) {
  const optionItems = [
    { key: "stripStyles", label: "Strip Inline CSS" },
    { key: "stripClasses", label: "Strip Classes" },
    { key: "useTailwindClasses", label: "Apply Tailwind Utilities" },
  ] as const;

  return (
    <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-sm">
      <h2 className="text-sm font-bold text-neutral-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
        <span className="text-indigo-600">⚙️</span> 2. Configuration Options
      </h2>
      <div className="space-y-3">
        {optionItems.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between p-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 cursor-pointer"
          >
            <span className="text-xs font-semibold">{item.label}</span>
            <input
              type="checkbox"
              checked={options[item.key]}
              onChange={() => handleOptionChange(item.key)}
              className="rounded text-indigo-600 w-4 h-4"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
