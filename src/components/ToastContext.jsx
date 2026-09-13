import { createContext, useContext, useState, useEffect } from'react';
import { X, CheckCircle, XCircle, AlertCircle, Info, AlertTriangle } from'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = ({ type ='success', title, message, duration = 3500 }) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, title, message, duration }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const toast = {
    success: (title, message, duration) => addToast({ type:'success', title, message, duration }),
    error: (title, message, duration) => addToast({ type:'error', title, message, duration }),
    warning: (title, message, duration) => addToast({ type:'warning', title, message, duration }),
    info: (title, message, duration) => addToast({ type:'info', title, message, duration }),
  };

  return (
    <ToastContext.Provider value={{ toast, toasts, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

function ToastContainer({ toasts, removeToast }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-24 right-6 z-[9999] space-y-3 pointer-events-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}

function Toast({ toast, onClose }) {
  const { id, type = 'success', title, message, duration = 3500 } = toast;
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (duration > 0) {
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
    }, 400); 
  };

  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-white/80 backdrop-blur-xl',
      borderColor: 'border-emerald-500/20',
      iconColor: 'text-emerald-500',
      titleColor: 'text-gray-900',
      textColor: 'text-gray-500',
      progressColor: 'bg-emerald-500',
      shadowColor: 'shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)]',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-white/80 backdrop-blur-xl',
      borderColor: 'border-rose-500/20',
      iconColor: 'text-rose-500',
      titleColor: 'text-gray-900',
      textColor: 'text-gray-500',
      progressColor: 'bg-rose-500',
      shadowColor: 'shadow-[0_20px_40px_-15px_rgba(244,63,94,0.15)]',
    },
    warning: {
      icon: AlertTriangle,
      bgColor: 'bg-white/80 backdrop-blur-xl',
      borderColor: 'border-amber-500/20',
      iconColor: 'text-amber-500',
      titleColor: 'text-gray-900',
      textColor: 'text-gray-500',
      progressColor: 'bg-amber-500',
      shadowColor: 'shadow-[0_20px_40px_-15px_rgba(245,158,11,0.15)]',
    },
    info: {
      icon: Info,
      bgColor: 'bg-white/80 backdrop-blur-xl',
      borderColor: 'border-sky-500/20',
      iconColor: 'text-sky-500',
      titleColor: 'text-gray-900',
      textColor: 'text-gray-500',
      progressColor: 'bg-sky-500',
      shadowColor: 'shadow-[0_20px_40px_-15px_rgba(14,165,233,0.15)]',
    },
  };

  const currentConfig = config[type] || config.info;
  const { icon: Icon, bgColor, borderColor, iconColor, titleColor, textColor, progressColor, shadowColor } = currentConfig;

  return (
    <div
      className={`${bgColor} ${borderColor} ${shadowColor}
      border rounded-2xl overflow-hidden
      min-w-[320px] max-w-sm
      transform transition-all duration-500 cubic-bezier(0.22, 1, 0.36, 1) pointer-events-auto
      ${isExiting ? 'translate-x-full opacity-0 scale-95 blur-sm' : 'translate-x-0 opacity-100 scale-100 blur-none animate-toast-enter'}`}
    >
      <div className="p-5 pr-12 relative">
        <div className="flex items-start gap-4">
          <div className={`${iconColor} flex-shrink-0 mt-0.5 bg-white p-1.5 rounded-full shadow-sm border border-black/5`}>
            <Icon className="w-5 h-5" strokeWidth={2.5}/>
          </div>
          
          <div className="flex-1 min-w-0 py-0.5">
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
            className="absolute top-4 right-4 text-gray-300 hover:text-gray-900 transition-all duration-300 p-1 rounded-xl hover:bg-black/5"
          >
            <X className="w-4 h-4" strokeWidth={3}/>
          </button>
        </div>
      </div>

      {duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gray-100/30">
          <div
            className={`h-full ${progressColor} transition-all ease-linear shadow-[0_0_8px_rgba(0,0,0,0.1)]`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <style>{`
        @keyframes toastEnter {
          0% { opacity: 0; transform: translateX(80px) scale(0.9); filter: blur(10px); }
          100% { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
        }
        .animate-toast-enter {
          animation: toastEnter 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  );
}