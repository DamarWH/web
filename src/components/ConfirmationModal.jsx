// src/components/ConfirmationModal.jsx
import { X, AlertTriangle, CheckCircle } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  type = 'danger' // 'danger'|'info'|'success'|'warning'
}) {
  if (!isOpen) return null;
  const getStyleConfig = () => {
    switch (type) {
      case 'danger':
        return {
          icon: <AlertTriangle className="w-8 h-8 text-red-500" />,
          bg: 'bg-red-500/10',
          border: 'border-red-500/20',
          buttonBg: 'bg-red-600 hover:bg-red-700',
          buttonText: 'text-white',
          glow: 'bg-red-500/20'
        };
      case 'success':
        return {
          icon: <CheckCircle className="w-8 h-8 text-emerald-500" />,
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/20',
          buttonBg: 'bg-emerald-600 hover:bg-emerald-700',
          buttonText: 'text-white',
          glow: 'bg-emerald-500/20'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-8 h-8 text-amber-500" />,
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/20',
          buttonBg: 'bg-amber-500 hover:bg-amber-600',
          buttonText: 'text-white',
          glow: 'bg-amber-500/20'
        };
      case 'info':
      default:
        return {
          icon: <CheckCircle className="w-8 h-8 text-[#D4AF37]" />,
          bg: 'bg-[#D4AF37]/5',
          border: 'border-[#D4AF37]/20',
          buttonBg: 'bg-[#1C1C1C] hover:bg-[#8B1E1E]',
          buttonText: 'text-white',
          glow: 'bg-[#D4AF37]/10'
        };
    }
  };

  const config = getStyleConfig();

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] animate-fade-in" onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-[#FFFFFF] rounded-sm shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)] max-w-sm w-full p-10 pointer-events-auto relative border border-[#E5E5E5] animate-scale-up overflow-hidden" onClick={(e) => e.stopPropagation()}
        >
          {/* Decorative Glow */}
          <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl pointer-events-none ${config.glow}`} />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-black/30 hover:text-black/70 transition-colors p-2 rounded-full hover:bg-black/5 z-10">
            <X className="w-4 h-4" />
          </button>

          {/* Icon */}
          <div className={`w-16 h-20 ${config.bg} ${config.border} border rounded-sm flex items-center justify-center mb-8 relative z-10 shadow-sm`}>
            <div>
              {config.icon}
            </div>
          </div>

          {/* Title */}
          <h3 className="text-xl font-black uppercase tracking-tighter text-[#1C1C1C] mb-4 relative z-10 pr-6 italic">
            {title}
          </h3>

          {/* Message */}
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-400 mb-10 leading-relaxed relative z-10">
            {message}
          </p>

          {/* Buttons */}
          <div className="flex gap-3 relative z-10">
            <button
              onClick={onClose}
              className="flex-1 py-4 px-4 bg-white border border-gray-100 hover:border-[#8B1E1E] text-[#1C1C1C] text-[10px] font-black uppercase tracking-[0.2em] rounded-sm transition-all active:scale-95">
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`flex-1 py-4 px-4 ${config.buttonBg} ${config.buttonText} text-[10px] font-black uppercase tracking-[0.2em] rounded-sm transition-all active:scale-95 shadow-xl hover:shadow-2xl`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes fadeInModal {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleUpModal {
          0% { opacity: 0; transform: scale(0.95) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fade-in { animation: fadeInModal 0.2s ease-out forwards; }
        .animate-scale-up { animation: scaleUpModal 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }`}</style>
    </>
  );
}