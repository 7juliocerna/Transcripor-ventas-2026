import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface NotificationState {
  type: 'error' | 'success' | 'info';
  message: string;
}

interface NotificationBannerProps {
  notification: NotificationState | null;
  onDismiss: () => void;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notification,
  onDismiss,
}) => {
  if (!notification) return null;

  const bgColors = {
    error: 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300',
    info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-900 dark:text-blue-300',
  };

  const icons = {
    error: <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />,
    success: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />,
    info: <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />,
  };

  return (
    <div
      className={`border rounded-xl p-3.5 flex items-start justify-between gap-3 text-xs shadow-sm transition-all duration-200 ${
        bgColors[notification.type]
      }`}
    >
      <div className="flex items-start gap-2.5">
        {icons[notification.type]}
        <div className="leading-relaxed">{notification.message}</div>
      </div>
      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
