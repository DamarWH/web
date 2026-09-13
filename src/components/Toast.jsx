// src/components/Toast.jsx
import { useEffect, useState } from'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from'lucide-react';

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
function Toast({ id, type ='success', title, message, duration = 3000, onClose }) {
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
    }, 400); // Slightly longer for smoother exit
  };

  const config = {
    success: {
      icon: CheckCircle,
      bgColor:'bg-white/80 backdrop-blur-xl',
      borderColor:'border-emerald-500/20',
      iconColor:'text-emerald-500',
      titleColor:'text-gray-900',
      textColor:'text-gray-500',
      progressColor:'bg-emerald-500',
      shadowColor:'shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)]',
    },
    error: {
      icon: XCircle,
      bgColor:'bg-white/80 backdrop-blur-xl',
      borderColor:'border-rose-500/20',
      iconColor:'text-rose-500',
      titleColor:'text-gray-900',
      textColor:'text-gray-500',
      progressColor:'bg-rose-500',
      shadowColor:'shadow-[0_20px_40px_-15px_rgba(244,63,94,0.15)]',
    },
    warning: {
      icon: AlertCircle,
      bgColor:'bg-white/80 backdrop-blur-xl',
      borderColor:'border-amber-500/20',
      iconColor:'text-amber-500',
      titleColor:'text-gray-900',
      textColor:'text-gray-500',
      progressColor:'bg-amber-500',
      shadowColor:'shadow-[0_20px_40px_-15px_rgba(245,158,11,0.15)]',
    },
    info: {
      icon: Info,
      bgColor:'bg-white/80 backdrop-blur-xl',
      borderColor:'border-sky-500/20',
      iconColor:'text-sky-500',
      titleColor:'text-gray-900',
      textColor:'text-gray-500',
      progressColor:'bg-sky-500',
      shadowColor:'shadow-[0_20px_40px_-15px_rgba(14,165,233,0.15)]',
    },
  };

  const { icon: Icon, bgColor, borderColor, iconColor, titleColor, textColor, progressColor, shadowColor } = config[type];

  return (
    <div
      className={`${bgColor} ${borderColor} ${shadowColor}
      border rounded-2xl overflow-hidden
      min-w-[320px] max-w-md
      transform transition-all duration-500 cubic-bezier(0.22, 1, 0.36, 1) pointer-events-auto
      ${isExiting 
      ?'translate-x-full opacity-0 scale-95':'-translate-x-0 opacity-100 scale-100'}`}
    >
      <div className="p-5 pr-12 relative">
        <div className="flex items-start gap-4">
          <div className={`${iconColor} flex-shrink-0 mt-0.5`}>
            <Icon className="w-6 h-6" strokeWidth={2.5}/>
          </div>
          
          <div className="flex-1 min-w-0">
            {title && (
              <h4 className={`font-black uppercase tracking-[0.2em] text-[10px] ${titleColor} mb-1.5`}>
                {title}
              </h4>
            )}
            {message && (
              <p className={`text-[11px] font-medium leading-relaxed ${textColor}`}>
                {message}
              </p>
            )}
          </div>

          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-300 hover:text-gray-900 transition-all duration-300 p-1"
          >
            <X className="w-4 h-4" strokeWidth={3}/>
          </button>
        </div>
      </div>

      {duration && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gray-100/30">
          <div
            className={`h-full ${progressColor} transition-all ease-linear shadow-[0_0_8px_rgba(0,0,0,0.1)]`}
            style={{ width:`${progress}%`}}
          />
        </div>
      )}
    </div>
  );
}

export default Toast;