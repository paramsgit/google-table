import { Check } from "lucide-react";
import type { ToastNotification } from "../types";

interface ToastProps {
  notification: ToastNotification | null;
}

export default function Toast({ notification }: ToastProps) {
  if (!notification) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border text-sm bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800">
      <Check className="w-4 h-4" />
      <span>{notification.message}</span>
    </div>
  );
}
