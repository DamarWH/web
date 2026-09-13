import { useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, User, ShoppingBag, Sparkles, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentSuccess() {
    const navigate = useNavigate();
    const location = useLocation();
    const orderData = location.state;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="bg-[#FFFFFF] min-h-screen flex items-center justify-center px-6 overflow-hidden">
            
            {/* Background Atmosphere */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#D4AF37]/5 rounded-full blur-[120px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="max-w-2xl w-full bg-white p-12 md:p-24 shadow-2xl relative z-10 border border-[#E5E5E5] text-center"
            >
                <div className="absolute top-0 left-0 w-full h-[6px] bg-[#8B1E1E]"></div>

                <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
                    className="mb-12"
                >
                    <div className="w-24 h-24 bg-[#FFFFFF] border border-[#E5E5E5] rounded-full flex items-center justify-center mx-auto relative group">
                        <Sparkles className="w-10 h-10 text-[#D4AF37] animate-pulse" />
                    </div>
                </motion.div>

                <header className="space-y-6 mb-12">
                   <motion.span 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1 }}
                      className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest block"
                   >
                      Konfirmasi Pembayaran
                   </motion.span>
                   <h1 className="text-4xl md:text-5xl font-bold text-[#1C1C1C] uppercase tracking-tight leading-none">
                      Pesanan <br /><span className="text-[#8B1E1E]">Berhasil.</span>
                   </h1>
                   <p className="text-gray-500 font-medium text-sm lg:text-base leading-relaxed max-w-sm mx-auto">
                      Terima kasih, <strong className="text-[#1C1C1C] uppercase font-bold">{orderData?.customerName || 'Pelanggan'}</strong>. Pesanan Anda telah kami terima dan sedang diproses oleh tim kami.
                   </p>
                </header>

                <div className="bg-gray-50 p-8 mb-12 rounded-xl border border-gray-100 space-y-6">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        <span>ID Pesanan</span>
                        <span className="text-[#1C1C1C] font-mono">{orderData?.orderId || 'PENDING'}</span>
                    </div>
                    <div className="flex justify-between items-end pt-6 border-t border-dashed border-gray-200">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Total Pembayaran</span>
                        <span className="text-2xl font-bold text-[#1C1C1C]">Rp {orderData?.totalAmount?.toLocaleString('id-ID') || '-'}</span>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => navigate('/transactions')}
                        className="flex-1 py-5 bg-[#C62828] text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-[#B71C1C] transition-all duration-300 shadow-lg shadow-red-100"
                    >
                        Lacak Pesanan
                    </button>
                    <button
                        onClick={() => navigate('/shop')}
                        className="flex-1 py-5 bg-white text-[#1C1C1C] border border-gray-200 text-xs font-bold uppercase tracking-widest rounded-xl hover:border-[#1C1C1C] transition-all duration-300 group"
                    >
                        Kembali Belanja <ChevronRight size={14} className="inline-block ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                <footer className="mt-20">
                    <p className="text-[8px] text-gray-300 font-medium uppercase tracking-[0.3em] leading-relaxed">
                        May the philosophy of Batik Sekarniti bring elegance to your journey.
                    </p>
                </footer>
            </motion.div>
        </div>
    );
}
