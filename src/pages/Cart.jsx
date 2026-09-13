import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, X, AlertTriangle, ArrowRight, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useToast } from '../components/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';
import { cartService, getImageUrl } from '../services/api';

export default function Cart() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  const yHeader = useTransform(scrollY, [0, 400], [0, 100]);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: 'removeItem',
    itemId: null,
    title: '',
    message: ''
  });

  useEffect(() => {
    fetchCart();
    window.scrollTo(0, 0);
  }, []);

  const fetchCart = async () => {
    try {
      // ✅ GET /cart sekarang sudah JOIN otomatis ke produk & varian
      const response = await cartService.get();
      const cartData = Array.isArray(response.data) ? response.data : [];
      setCartItems(cartData);
    } catch (err) {
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    setUpdating(true);
    const oldItems = [...cartItems];
    setCartItems(cartItems.map(item => item.id === itemId ? { ...item, quantity: newQuantity } : item));
    try {
      await cartService.updateQty(itemId, newQuantity);
    } catch (err) {
      setCartItems(oldItems);
      toast.error('Gagal', err.response?.data?.error || 'Tidak dapat memperbarui jumlah');
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = (id) => {
    const item = cartItems.find(i => i.id === id);
    setConfirmModal({
      isOpen: true,
      type: 'removeItem',
      itemId: id,
      title: 'Hapus Produk?',
      message: `Apakah Anda yakin ingin menghapus "${item?.nama || 'produk ini'}" dari keranjang?`
    });
  };

  const confirmRemoveItem = async () => {
    const id = confirmModal.itemId;
    setUpdating(true);
    const oldItems = [...cartItems];
    setCartItems(cartItems.filter(i => i.id !== id));
    try {
      await cartService.remove(id);
    } catch (err) {
      setCartItems(oldItems);
      toast.error('Gagal', 'Gagal menghapus item');
    } finally {
      setUpdating(false);
      setConfirmModal({ ...confirmModal, isOpen: false });
    }
  };

  const calculateTotal = () => cartItems.reduce((sum, item) => sum + (parseInt(item.harga || 0) * (parseInt(item.quantity) || 1)), 0);

  // ✅ Validasi apakah ada item yang melebihi stok tersedia
  const hasOutOfStockItems = cartItems.some(item => (parseInt(item.quantity) || 1) > (Number(item.stock_tersedia) || 0));

  if (loading) {
    return (
       <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF]">
          <div className="flex flex-col items-center gap-6">
             <div className="w-12 h-12 border border-[#8B1E1E] border-t-transparent animate-spin rounded-full"></div>
             <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-400">Meninjau Keranjang Anda</p>
          </div>
       </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] selection:bg-[#8B1E1E]/10 pb-40">
      
      {/* 1. CINEMATIC HEADER */}
      <section className="relative h-[60vh] flex items-center justify-center bg-[#1C1C1C] overflow-hidden">
         <motion.div style={{ opacity }} className="absolute inset-0">
            <img 
               src="/images/2.JPG" 
               className="w-full h-full object-cover opacity-40" 
               alt="Cart Header" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-black/60"></div>
         </motion.div>
         
         <div className="container mx-auto px-6 relative z-10 text-center">
            <motion.div
               style={{ y: yHeader }}
               initial={{ opacity: 0, y: 30 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 1.5 }}
            >
               <span className="text-[#D4AF37] font-serif italic text-[14px] tracking-widest block mb-4">Seleksi Produk</span>
               <h1 className="text-5xl md:text-7xl font-serif text-white leading-none mb-6">
                  Keranjang <span className="italic">Belanja.</span>
               </h1>
               <div className="w-16 h-[2px] bg-[#D4AF37] mx-auto"></div>
            </motion.div>
         </div>
      </section>

      {/* 2. MAIN CONTENT */}
      <div className="container mx-auto px-6 -mt-20 relative z-20">
         {cartItems.length === 0 ? (
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="bg-white p-20 lg:p-40 text-center shadow-2xl rounded-sm border border-[#E5E5E5]"
            >
               <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-10 stroke-[1]" />
               <h2 className="text-4xl font-serif italic mb-8">Keranjang Belanja <span className="opacity-30">Kosong.</span></h2>
               <p className="text-[#1C1C1C] font-light mb-16 tracking-widest text-[10px] uppercase max-w-sm mx-auto leading-relaxed">Keindahan mahakarya Nusantara menanti untuk Anda miliki kembali.</p>
               <Link to="/shop" className="inline-flex items-center gap-4 py-5 px-10 bg-[#1C1C1C] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#8B1E1E] transition-all duration-500 rounded-xl">
                  Mulai Belanja
                  <ChevronRight size={14} />
               </Link>
            </motion.div>
         ) : (
            <div className="grid lg:grid-cols-12 gap-12 items-start">
               
               {/* Collection List */}
               <div className="lg:col-span-8 space-y-8">
                  <AnimatePresence mode="popLayout">
                     {cartItems.map((item, idx) => (
                        <motion.div
                           key={item.id}
                           layout
                           initial={{ opacity: 0, y: 30 }}
                           animate={{ opacity: 1, y: 0 }}
                           exit={{ opacity: 0, x: -50 }}
                           transition={{ duration: 0.8, delay: idx * 0.1 }}
                           className="group flex flex-col md:flex-row gap-10 p-10 bg-white border border-[#E5E5E5] hover:border-[#D4AF37]/30 transition-all duration-700 shadow-sm hover:shadow-2xl rounded-sm relative"
                        >
                           <button onClick={() => removeItem(item.id)} className="absolute top-8 right-8 text-gray-300 hover:text-[#8B1E1E] transition-colors">
                              <X size={20} />
                           </button>

                           <div className="w-full md:w-48 h-64 bg-[#FFFFFF] overflow-hidden rounded-sm">
                              <img src={getImageUrl(item.foto)} className="w-full h-full object-cover transition-all duration-[2s] group-hover:scale-110" />
                           </div>

                           <div className="flex-1 flex flex-col justify-between py-2">
                              <div>
                                 <span className="text-[#D4AF37] font-serif italic text-[12px] tracking-widest mb-2 block">Motif Asli</span>
                                 <h3 className="text-2xl md:text-4xl font-outfit font-bold text-[#1C1C1C] uppercase tracking-tight mb-4 group-hover:text-[#8B1E1E] transition-colors leading-tight">{item.nama}</h3>
                                 <div className="flex flex-wrap gap-4 items-center">
                                    {item.size && (
                                       <span className="px-3 py-1 bg-gray-50 border border-gray-100 text-[9px] font-bold tracking-[0.2em] text-gray-400 rounded-sm">UKURAN {item.size}</span>
                                    )}
                                    <span className="text-[#1C1C1C] text-xl font-light font-outfit">Rp {parseInt(item.harga).toLocaleString('id-ID')}</span>
                                    
                                    {/* ✅ Real-time Stock Indicator */}
                                    <div className="flex items-center gap-3">
                                       <span className={`text-[10px] font-black uppercase tracking-widest ${Number(item.stock_tersedia) <= 5 ? 'text-red-500' : 'text-green-600'}`}>
                                          Stok: {item.stock_tersedia}
                                       </span>
                                       {(parseInt(item.quantity) || 1) > (Number(item.stock_tersedia) || 0) && (
                                          <div className="flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 border border-red-100 rounded-full animate-pulse">
                                             <AlertTriangle size={10} />
                                             <span className="text-[9px] font-black uppercase tracking-widest">Stok Tidak Cukup</span>
                                          </div>
                                       )}
                                    </div>
                                 </div>
                              </div>

                              <div className="flex items-center justify-between mt-12 pt-8 border-t border-[#E5E5E5]">
                                 <div className="flex items-center border border-[#E5E5E5] bg-[#FFFFFF]">
                                    <button onClick={() => updateQuantity(item.id, (parseInt(item.quantity) || 1) - 1)} className="p-4 hover:bg-white transition-colors"><Minus size={12} /></button>
                                    <span className="w-12 text-center text-[10px] font-black">{(parseInt(item.quantity) || 1)}</span>
                                    <button onClick={() => updateQuantity(item.id, (parseInt(item.quantity) || 1) + 1)} className="p-4 hover:bg-white transition-colors"><Plus size={12} /></button>
                                 </div>
                                 <div className="text-right">
                                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-[0.2em] mb-1">Subtotal Item</p>
                                    <p className="text-2xl font-outfit font-bold text-[#1C1C1C] tracking-tight">Rp {(parseInt(item.harga) * (parseInt(item.quantity) || 1)).toLocaleString('id-ID')}</p>
                                 </div>
                              </div>
                           </div>
                        </motion.div>
                     ))}
                  </AnimatePresence>
               </div>

               {/* Summary Sidebar */}
               <div className="lg:col-span-4 sticky top-28">
                  <motion.div 
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     className="bg-white p-12 border border-[#E5E5E5] shadow-2xl rounded-sm text-center relative overflow-hidden"
                  >
                     <div className="absolute top-0 left-0 w-full h-[6px] bg-[#D4AF37]"></div>
                     
                     <header className="mb-12">
                        <Sparkles className="text-[#D4AF37] mx-auto mb-8 animate-pulse" size={24} />
                        <h3 className="text-2xl font-serif italic text-[#1C1C1C]">Ringkasan <span className="opacity-30">Pesanan.</span></h3>
                     </header>

                     <div className="space-y-8 border-y border-[#E5E5E5] py-12 mb-12">
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                           <span>Harga Produk</span>
                           <span className="text-[#1C1C1C] font-outfit">Rp {calculateTotal().toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                           <span>Biaya Layanan</span>
                           <span className="text-[#1C1C1C] font-outfit">Rp 50.000</span>
                        </div>
                        <div className="flex justify-between items-center pt-8 border-t border-dashed border-gray-200">
                           <span className="text-[11px] font-bold uppercase tracking-widest text-[#8B1E1E]">Total Pesanan</span>
                           <span className="text-4xl font-outfit font-bold text-[#1C1C1C] tracking-tighter">Rp {(calculateTotal() + 50000).toLocaleString('id-ID')}</span>
                        </div>
                     </div>

                     <button
                        onClick={() => navigate('/checkout', { state: { cartItems } })}
                        disabled={hasOutOfStockItems || updating}
                        className={`w-full py-8 text-[10px] font-black uppercase tracking-[0.5em] transition-all duration-500 shadow-xl group ${hasOutOfStockItems ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#1C1C1C] text-white hover:bg-[#8B1E1E]'}`}
                     >
                        {hasOutOfStockItems ? 'Perbaiki Masalah Stok' : 'Selesaikan Pesanan'}
                        {!hasOutOfStockItems && <ChevronRight size={14} className="inline-block ml-4 group-hover:translate-x-2 transition-transform" />}
                     </button>

                     <p className="mt-8 text-[8px] text-gray-300 font-medium uppercase tracking-[0.2em] leading-relaxed">
                        Dengan melanjutkan, Anda setuju untuk menjaga warisan seni kerajinan Jawa yang telah berusia berabad-abad.
                     </p>
                  </motion.div>
               </div>

            </div>
         )}
      </div>

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmRemoveItem}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText="Hapus" 
        cancelText="Batal" 
        type="danger" 
      />

    </div>
  );
}