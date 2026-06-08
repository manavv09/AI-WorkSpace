import { CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts } = useApp();

  const icons = {
    success: <CheckCircle size={18} />,
    error: <AlertTriangle size={18} />,
    info: <Info size={18} />,
    warning: <AlertTriangle size={18} />,
  };

  const borderColors = {
    success: 'border-l-accentEmerald',
    error: 'border-l-accentPink',
    info: 'border-l-accentCyan',
    warning: 'border-l-accentOrange',
  };

  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-[2000]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`theme-surface border-l-4 ${borderColors[toast.type] || borderColors.info} border border-theme text-primary px-5 py-3 rounded-lg flex items-center gap-3 text-sm`}
          style={{
            animation: 'toast-in 0.35s forwards',
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {icons[toast.type] || icons.info}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
