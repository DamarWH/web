// src/components/Toast.jsx
import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

// Toast Container Component
export function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="fixed top-24 right-6 z-[9999] space-y-3 pointer-events-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}

// Individual Toast Component
function Toast({ id, type = 'success', title, message, duration = 3000, onClose }) {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (duration) {
      const startTime = Date.now();
      const endTime = startTime + duration;

      const progressInterval = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, endTime - now);
        const progressPercent = (remaining / duration) * 100;
        setProgress(progressPercent);

        if (remaining === 0) {
          clearInterval(progressInterval);
        }
      }, 16);

      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => {
        clearTimeout(timer);
        clearInterval(progressInterval);
      };
    }
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-gradient-to-r from-green-50 to-emerald-50',
      borderColor: 'border-green-500',
      iconColor: 'text-green-600',
      titleColor: 'text-green-900',
      textColor: 'text-green-700',
      progressColor: 'bg-green-500',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-gradient-to-r from-red-50 to-rose-50',
      borderColor: 'border-red-500',
      iconColor: 'text-red-600',
      titleColor: 'text-red-900',
      textColor: 'text-red-700',
      progressColor: 'bg-red-500',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-gradient-to-r from-yellow-50 to-amber-50',
      borderColor: 'border-yellow-500',
      iconColor: 'text-yellow-600',
      titleColor: 'text-yellow-900',
      textColor: 'text-yellow-700',
      progressColor: 'bg-yellow-500',
    },
    info: {
      icon: Info,
      bgColor: 'bg-gradient-to-r from-blue-50 to-cyan-50',
      borderColor: 'border-blue-500',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900',
      textColor: 'text-blue-700',
      progressColor: 'bg-blue-500',
    },
  };

  const { icon: Icon, bgColor, borderColor, iconColor, titleColor, textColor, progressColor } = config[type];

  return (
    <div
      className={`
        ${bgColor} ${borderColor}
        border-l-4 rounded-xl shadow-2xl overflow-hidden
        min-w-[320px] max-w-md
        transform transition-all duration-300 ease-in-out pointer-events-auto
        ${isExiting 
          ? 'translate-x-full opacity-0 scale-95' 
          : 'translate-x-0 opacity-100 scale-100'
        }
      `}
    >
      <div className="p-4 pr-12 relative">
        <div className="flex items-start gap-3">
          <div className={`${iconColor} flex-shrink-0 mt-0.5`}>
            <Icon className="w-6 h-6" />
          </div>
          
          <div className="flex-1 min-w-0">
            {title && (
              <h4 className={`font-bold ${titleColor} mb-1 text-sm`}>
                {title}
              </h4>
            )}
            {message && (
              <p className={`text-sm ${textColor} leading-relaxed`}>
                {message}
              </p>
            )}
          </div>

          <button
            onClick={handleClose}
            className={`absolute top-3 right-3 ${iconColor} hover:opacity-70 transition`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {duration && (
        <div className="h-1 bg-black/5">
          <div
            className={`h-full ${progressColor} transition-all ease-linear`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default Toast;