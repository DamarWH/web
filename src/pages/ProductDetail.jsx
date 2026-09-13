import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, ArrowLeft, Package, Shield, Truck, Ruler, CheckCircle, ChevronRight, ChevronLeft, Sparkles, Heart } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useToast } from '../components/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';
import { productService, cartService, getImageUrl } from '../services/api';
import AiSizerModal from './SizeRecommendation/AiSizerModal';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showSizeModal, setShowSizeModal] = useState(false);
  // selectedVariant is now the entire varian object from the DB
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // ✅ Baca array varian relasional (bukan size_stock JSON)
  const variants = product?.varian || [];
  const currentStock = selectedVariant ? selectedVariant.stok : 0;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        // Ambil detail produk langsung by ID (termasuk varian & foto)
        const res = await productService.getById(id);
        setProduct(res.data.product || res.data);
      } catch (err) {
        console.error("Failed to load product:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const handleBuyOnShopee = () => {
    if (product && product.link_shopee) {
      window.open(product.link_shopee, '_blank', 'noopener,noreferrer');
    } else {
      toast.warning('Tautan Belum Tersedia', 'Tautan Shopee untuk produk ini belum dikonfigurasi admin.');
      window.open('https://shopee.co.id', '_blank', 'noopener,noreferrer');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF]">
        <div className="flex flex-col items-center gap-6">
          <div className="w-12 h-12 border border-[#8B1E1E] border-t-transparent animate-spin rounded-full"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-400">Memuat Mahakarya</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] pt-24 text-center px-6">
        <div className="max-w-md">
          <h1 className="text-4xl font-black uppercase tracking-tighter mb-4 italic">Mahakarya Tidak Ditemukan.</h1>
          <button onClick={() => navigate('/shop')} className="text-[10px] font-black uppercase tracking-[0.5em] text-[#8B1E1E] border-b border-[#8B1E1E] pb-2">Kembali ke Galeri</button>
        </div>
      </div>
    );
  }

  // ✅ Baca array foto_produk relasional (bukan legacy product.images)
  const allImages = [];
  if (product.foto_utama) allImages.push(getImageUrl(product.foto_utama));
  if (product.foto_produk?.length > 0) {
    product.foto_produk.forEach(img => {
      if (img.url_gambar && !img.is_utama) allImages.push(getImageUrl(img.url_gambar));
    });
  }
  // Backward compat untuk foto lama
  if (allImages.length === 0 && product.foto) allImages.push(getImageUrl(product.foto));
  if (allImages.length === 0) allImages.push('https://placehold.co/1200x1200/FAF9F6/8B1E1E?text=Collection');

  const imageUrl = allImages[currentImageIndex];

  return (
    <div className="min-h-screen bg-[#FFFFFF] selection:bg-[#8B1E1E]/10 flex flex-col lg:flex-row pt-20 lg:pt-24 overflow-hidden">

      
      {/* 1. LEFT: CINEMATIC GALLERY */}
      <section className="lg:w-[60%] h-[70vh] lg:h-[calc(100vh-6rem)] sticky top-20 lg:top-24 bg-[#1C1C1C] overflow-hidden group">

         <AnimatePresence mode="wait">
            <motion.img
               key={imageUrl}
               src={imageUrl}
               initial={{ opacity: 0, scale: 1.1 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               transition={{ duration: 1.2, ease: "easeOut" }}
               className="w-full h-full object-contain opacity-90 p-4 lg:p-12"
               alt={product.nama}
            />
         </AnimatePresence>

         <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C]/60 via-transparent to-transparent"></div>

         {/* Navigation Arrows */}
         {allImages.length > 1 && (
            <div className="absolute inset-0 flex items-center justify-between px-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
               <button onClick={() => setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length)} className="p-4 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-full hover:bg-white hover:text-black transition-all">
                  <ChevronLeft size={24} />
               </button>
               <button onClick={() => setCurrentImageIndex((prev) => (prev + 1) % allImages.length)} className="p-4 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-full hover:bg-white hover:text-black transition-all">
                  <ChevronRight size={24} />
               </button>
            </div>
         )}

         {/* Thumbnails */}
         <div className="absolute bottom-10 left-10 flex gap-4 overflow-x-auto p-2 no-scrollbar">
            {allImages.map((img, idx) => (
                <button 
                   key={idx} 
                   onClick={() => setCurrentImageIndex(idx)}
                   className={`w-16 h-20 flex-shrink-0 border-2 transition-all duration-500 overflow-hidden ${currentImageIndex === idx ? 'border-[#D4AF37] scale-110' : 'border-transparent opacity-40 hover:opacity-100'}`}
                >
                   <img src={img} className="w-full h-full object-contain bg-black/20" />
                </button>
            ))}
         </div>

         {/* Badge */}
         <div className="absolute top-10 right-10 flex flex-col items-end gap-3">
            <span className="px-6 py-2 bg-white text-[#1C1C1C] text-[10px] font-bold uppercase tracking-widest rounded-sm shadow-2xl">
               {product.nama_kategori || product.category || 'Original'}
            </span>
         </div>
      </section>

      {/* 2. RIGHT: ELEGANT DETAILS */}
      <section className="lg:w-[40%] px-8 lg:px-16 py-12 lg:py-20 flex flex-col justify-center bg-white border-l border-[#E5E5E5] overflow-y-auto">

         <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 1 }}
           className="max-w-xl mx-auto w-full"
         >
            <Link 
               to="/shop" 
               className="inline-flex items-center gap-3 px-5 py-2.5 bg-gray-50 border border-gray-100 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-gray-900 hover:bg-[#8B1E1E] hover:text-white hover:border-[#8B1E1E] transition-all duration-500 mb-10 shadow-sm"
            >
               <ArrowLeft size={12} strokeWidth={3} /> Kembali ke Galeri
            </Link>


            <header className="space-y-4 mb-10">
               <motion.span 
                  initial={{ letterSpacing: "1em", opacity: 0 }}
                  animate={{ letterSpacing: "0.2em", opacity: 1 }}
                  transition={{ duration: 1 }}
                  className="text-[#D4AF37] text-[10px] md:text-xs font-black uppercase tracking-[0.2em] block"
               >
                  Seri Buatan Tangan
               </motion.span>

               <h1 className="text-3xl md:text-5xl font-bold text-[#1C1C1C] uppercase tracking-tight leading-tight">
                  {product.nama}
               </h1>
               <p className="text-2xl font-bold text-[#8B1E1E]">
                  Rp {Number(product.harga).toLocaleString('id-ID')}
               </p>
            </header>


            <div className="space-y-8">

               {/* Description */}
               <div className="space-y-6 text-gray-500 font-light leading-relaxed text-sm lg:text-base">
                  <p className="first-letter:text-4xl first-letter:font-black first-letter:text-[#1C1C1C] first-letter:mr-3 first-letter:float-left">
                     {product.deskripsi || 'Batik tulis berkualitas tinggi dengan motif khas yang indah dan penuh makna. Setiap produk dikerjakan dengan teliti oleh pengrajin berpengalaman untuk menghasilkan batik original yang tahan lama.'}
                  </p>
               </div>

               {/* ✅ Size Selection dari tabel produk_varian */}
               {variants.length > 0 && (
                  <div className="space-y-8 pt-10 border-t border-[#E5E5E5]">
                     <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1C1C1C]">Pilih Ukuran</label>
                        <button onClick={() => setShowSizeModal(true)} className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#8B1E1E] group">
                           <Ruler size={14} className="group-hover:rotate-12 transition-transform" /> Rekomendasi ukuran
                        </button>
                     </div>
                     <div className="grid grid-cols-4 gap-4">
                        {variants.map((v) => {
                           const isAvailable = v.stok > 0;
                           const isSelected = selectedVariant?.id === v.id;
                           return (
                              <button
                                 key={v.id}
                                 onClick={() => isAvailable && setSelectedVariant(isSelected ? null : v)}
                                 disabled={!isAvailable}
                                 className={`py-4 border text-[10px] font-black transition-all duration-500 ${isSelected ? 'bg-[#1C1C1C] border-[#1C1C1C] text-white shadow-xl translate-y-[-4px]' : isAvailable ? 'bg-white border-gray-200 text-[#1C1C1C] hover:border-[#1C1C1C]' : 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed uppercase'}`}
                              >
                                 {v.ukuran}
                                 <span className="block text-[10px] font-normal opacity-50 mt-1">{isAvailable ? `Stok: ${v.stok}` : 'Habis'}</span>
                              </button>
                           );
                        })}
                     </div>
                  </div>
               )}

               {/* Actions */}
                <div className="space-y-8 pt-10 border-t border-[#E5E5E5]">
                  <div className="flex flex-col sm:flex-row gap-4">
                     <button
                        onClick={handleBuyOnShopee}
                        className="flex-1 py-6 text-[10px] font-black uppercase tracking-[0.4em] transition-all duration-500 shadow-2xl relative overflow-hidden group bg-gradient-to-r from-[#EE4D2D] to-[#FF5722] hover:from-[#F4511E] hover:to-[#E64A19] text-white rounded-sm"
                     >
                        <div className="flex items-center justify-center gap-4">
                           <ShoppingBag size={14} /> Beli di Shopee
                        </div>
                     </button>
                     <button className="p-6 bg-white border border-gray-200 text-[#1C1C1C] hover:bg-[#8B1E1E] hover:text-white transition-all duration-500 group rounded-sm">
                        <Heart size={18} className="group-hover:scale-125 transition-transform" />
                     </button>
                  </div>
                </div>

               {/* Trust Badges */}
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 py-10 border-t border-[#E5E5E5]">
                  <div className="flex flex-col items-center gap-4 text-center">
                     <Shield size={20} className="text-[#D4AF37]" />
                     <p className="text-[8px] font-black uppercase tracking-widest text-gray-400">Batik Otentik</p>
                  </div>
                  <div className="flex flex-col items-center gap-4 text-center">
                     <Package size={20} className="text-[#D4AF37]" />
                     <p className="text-[8px] font-black uppercase tracking-widest text-gray-400">Kemasan Ramah Lingkungan</p>
                  </div>
                  <div className="flex flex-col items-center gap-4 text-center">
                     <Truck size={20} className="text-[#D4AF37]" />
                     <p className="text-[8px] font-black uppercase tracking-widest text-gray-400">Pengiriman Global</p>
                  </div>
               </div>
            </div>
         </motion.div>
      </section>

      {/* Success Modal */}
      <ConfirmationModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        onConfirm={() => navigate('/cart')}
        title="Ditambahkan ke Koleksi" 
        message={`${product.nama_produk || product.nama} telah masuk ke keranjang belanja Anda.`}
        confirmText="Lihat Keranjang" 
        cancelText="Lanjut Belanja" 
        type="info" 
      />

      {/* AI Sizer */}
      <AiSizerModal
        isOpen={showSizeModal}
        onClose={() => setShowSizeModal(false)}
        onSuccess={(predictedSize) => {
          // Find the matching variant by size label
          const matched = variants.find(v => v.ukuran.toUpperCase() === predictedSize.toUpperCase());
          if (matched && matched.stok > 0) {
            setSelectedVariant(matched);
            toast.success('Ukuran Diprediksi', `Ukuran yang sempurna: ${predictedSize}`);
          } else {
            toast.warning('Ukuran Tidak Tersedia', `Ukuran ${predictedSize} sedang habis stok.`);
          }
          setShowSizeModal(false);
        }}
      />
    </div>
  );
}