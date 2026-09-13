import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, CheckCircle, XCircle, Loader, Upload, Image as ImageIcon, Copy, Check, ShieldCheck, Sparkles, ChevronRight } from 'lucide-react';
import { orderService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../components/ToastContext';

export default function Payment() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const [paymentProof, setPaymentProof] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [copied, setCopied] = useState(false);

  const hasInitializedRef = useRef(false);

  const totalAmount = location.state?.totalAmount;
  const cartItems = location.state?.cartItems;
  const metode_pembayaran = location.state?.metode_pembayaran || 'Transfer Bank BCA';

  useEffect(() => {
    if (hasInitializedRef.current) return;
    if (!location.state || !cartItems?.length || !totalAmount) {
      navigate('/cart', { replace: true });
      return;
    }
    hasInitializedRef.current = true;
    setTimeout(() => setLoading(false), 600);
    window.scrollTo(0, 0);
  }, [location, navigate, cartItems, totalAmount]);

  const getUserIdFromToken = () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return null;
      const decoded = jwtDecode(token);
      return decoded.id || decoded.email || decoded.sub;
    } catch (err) { return null; }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { 
        toast.warning('File Terlalu Besar', 'Maksimal ukuran file adalah 5MB');
        return; 
      }
      setPaymentProof(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleProcessPayment = async () => {
    if (!paymentProof) { setError('Please upload your transfer proof to proceed.'); return; }
    setProcessing(true);
    setError(null);
    try {
      // Step 1: Buat pesanan (checkout) — backend handle stok, snapshot, dan clear cart
      const checkoutRes = await orderService.checkout(metode_pembayaran, 'Reguler');
      const newDbId = checkoutRes.data.id;
      const newOrderId = checkoutRes.data.orderId;

      // Step 2: Upload bukti pembayaran
      await orderService.uploadPaymentProof(newDbId, paymentProof);

      navigate('/payment-success', {
        state: { orderId: newOrderId, totalAmount: totalAmount },
        replace: true
      });
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Process failed. Please try again.';
      setError(msg);
      setProcessing(false);
    }
  };

  const handleCopyReq = () => {
    navigator.clipboard.writeText('1234567890');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF]">
        <div className="flex flex-col items-center gap-6">
          <div className="w-12 h-12 border border-[#8B1E1E] border-t-transparent animate-spin rounded-full"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-400">Authenticating Transfer Protocol</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] selection:bg-[#8B1E1E]/10 pt-32 pb-40 px-6">
      <div className="container mx-auto max-w-7xl">
         
         <header className="mb-20 text-center lg:text-left">
            <button onClick={() => !processing && navigate('/checkout', { state: { cartItems } })} className="inline-flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 hover:text-[#8B1E1E] transition-colors mb-12">
               <ArrowLeft size={14} /> Back to Shipping
            </button>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-[#1C1C1C] uppercase tracking-tighter leading-none italic">
               Prestige <br /><span className="opacity-40">Validation.</span>
            </h1>
         </header>

         <div className="grid lg:grid-cols-12 gap-16 items-start">
            
            {/* 1. PAYMENT DETAILS */}
            <motion.div 
               initial={{ opacity: 0, x: -30 }}
               animate={{ opacity: 1, x: 0 }}
               className="lg:col-span-6 space-y-12"
            >
               <div className="bg-[#1C1C1C] p-12 lg:p-20 shadow-2xl relative overflow-hidden text-white">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                  <Sparkles className="text-[#D4AF37] mb-12 animate-pulse" size={32} />
                  
                  <div className="space-y-4 mb-20 text-center lg:text-left">
                     <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-500">Amount Required</p>
                     <p className="text-5xl lg:text-7xl font-black tracking-tighter">Rp {totalAmount?.toLocaleString('id-ID')}</p>
                  </div>

                  <div className="pt-12 border-t border-white/10 space-y-12">
                     <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
                        <div className="text-center lg:text-left">
                           <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#D4AF37] mb-6">Master Account</p>
                           <p className="text-2xl font-black tracking-widest mb-2 select-all">1234 5678 90</p>
                           <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-gray-400">PT Batik Sekarniti (BCA)</p>
                        </div>
                        <button onClick={handleCopyReq} className="p-6 bg-white/5 border border-white/10 hover:bg-[#8B1E1E] transition-all group rounded-full">
                           {copied ? <Check className="text-green-400" size={24} /> : <Copy className="group-hover:scale-110 transition-transform" size={24} />}
                        </button>
                     </div>
                  </div>
               </div>

               <div className="bg-white p-12 border border-[#E5E5E5] shadow-xl">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1C1C1C] mb-8">Langkah Verifikasi</h3>
                  <div className="space-y-8">
                     {["Pastikan jumlah yang ditransfer sesuai dengan nominal di atas.", "Ambil bukti transfer digital atau struk transaksi yang jelas.", "Unggah bukti transfer tersebut melalui portal verifikasi di samping.", "Kurator kami akan memvalidasi pembayaran Anda dan memulai proses pengemasan."].map((step, i) => (
                        <div key={i} className="flex gap-8 group">
                           <span className="text-[10px] font-black opacity-20 group-hover:opacity-100 transition-opacity">0{i+1}</span>
                           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 leading-relaxed group-hover:text-[#1C1C1C] transition-colors">{step}</p>
                        </div>
                     ))}
                  </div>
               </div>
            </motion.div>

            {/* 2. UPLOAD PORTAL */}
            <motion.div 
               initial={{ opacity: 0, x: 30 }}
               animate={{ opacity: 1, x: 0 }}
               className="lg:col-span-6 sticky top-28"
            >
               <div className="bg-white p-12 lg:p-16 border border-[#E5E5E5] shadow-2xl relative">
                  <div className="absolute top-0 left-0 w-full h-[6px] bg-[#8B1E1E]"></div>
                  
                  <div className="mb-12">
                     <h2 className="text-2xl font-black uppercase tracking-tighter italic mb-4">Verification <span className="opacity-40">Portal.</span></h2>
                     <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-400">Upload your digital receipt here.</p>
                  </div>

                  <AnimatePresence>
                     {error && (
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-10 p-6 bg-[#8B1E1E]/5 text-[#8B1E1E] text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-4">
                           <XCircle size={14} /> {error}
                        </motion.div>
                     )}
                  </AnimatePresence>

                  <div className="mb-12">
                     <input type="file" id="paymentProof" accept="image/*" onChange={handleFileChange} className="hidden" />
                     {previewUrl ? (
                        <div className="relative aspect-video bg-[#FFFFFF] border border-[#E5E5E5] overflow-hidden group">
                           <img src={previewUrl} className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-700" />
                           <label htmlFor="paymentProof" className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer text-white text-[10px] font-black uppercase tracking-[0.4em]">
                              <ImageIcon size={14} className="mr-4" /> Replace Image
                           </label>
                        </div>
                     ) : (
                        <label htmlFor="paymentProof" className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-gray-200 bg-[#FFFFFF] hover:bg-white hover:border-[#1C1C1C] cursor-pointer transition-all group">
                           <Upload className="text-gray-300 group-hover:text-[#8B1E1E] group-hover:scale-125 transition-all mb-8" size={32} />
                           <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-hover:text-[#1C1C1C]">Drop Manifest Receipt</p>
                        </label>
                     )}
                  </div>

                  <button
                     onClick={handleProcessPayment}
                     disabled={processing || !paymentProof}
                     className={`w-full py-8 text-[10px] font-black uppercase tracking-[0.5em] flex items-center justify-center gap-6 transition-all duration-500 shadow-xl ${processing || !paymentProof ? 'bg-gray-100 text-gray-400' : 'bg-[#1C1C1C] text-white hover:bg-[#8B1E1E]'}`}
                  >
                     {processing ? (
                        <>
                           <div className="w-4 h-4 border-2 border-white/20 border-t-white animate-spin rounded-full"></div> VALDIATING...
                        </>
                     ) : (
                        <>
                           Complete Acquisition <ChevronRight size={14} />
                        </>
                     )}
                  </button>

                  <div className="mt-12 flex items-center justify-center gap-6">
                     <ShieldCheck className="text-gray-300" size={16} />
                     <p className="text-[8px] font-black uppercase tracking-widest text-gray-300">Certified Authentic Channel</p>
                  </div>
               </div>
            </motion.div>

         </div>
      </div>
    </div>
  );
}