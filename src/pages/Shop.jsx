import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { Search, SlidersHorizontal, Ruler, X, Sparkles, HandMetal, Heart, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useToast } from '../components/ToastContext';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import AiSizerModal from './SizeRecommendation/AiSizerModal';

export default function Shop() {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [showSizeModal, setShowSizeModal] = useState(false);
  const [predictedSize, setPredictedSize] = useState(null);

  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  const scale = useTransform(scrollY, [0, 400], [1, 1.1]);
  const yHero = useTransform(scrollY, [0, 400], [0, 100]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      const rawData = response.data?.data || response.data || [];
      const safeData = Array.isArray(rawData) ? rawData : [];
      
      const productsWithParsedSizes = safeData.map((product) => {
        if (product && product.size_stock && typeof product.size_stock === 'string') {
          try {
            product.size_stock = JSON.parse(product.size_stock);
          } catch (e) {
            console.error('Failed to parse size_stock:', e);
          }
        }
        return product;
      });
      setProducts(productsWithParsedSizes);
    } catch (err) {
      console.error('Gagal ambil produk:', err);
      toast.error('Gagal Memuat', 'Tidak dapat memuat produk. Silakan refresh halaman.');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = (Array.isArray(products) ? products : []).filter((product) => {
    if (!product) return false;
    const matchesSearch = (product.nama || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.kategori === selectedCategory;
    let matchesSize = true;
    if (predictedSize && product.size_stock && typeof product.size_stock === 'object') {
      const sizeStockMap = product.size_stock;
      const availableSizes = Object.keys(sizeStockMap).map((s) => s.toLowerCase());
      matchesSize = availableSizes.includes(predictedSize.toLowerCase());
      if (matchesSize) {
        const stockValue = sizeStockMap[predictedSize] ?? sizeStockMap[predictedSize.toLowerCase()] ?? sizeStockMap[predictedSize.toUpperCase()];
        const stock = typeof stockValue === 'number' ? stockValue : parseInt(stockValue) || 0;
        matchesSize = stock > 0;
      }
    } else if (predictedSize) {
      matchesSize = false;
    }
    return matchesSearch && matchesCategory && matchesSize;
  }).sort((a, b) => {
    // Calculate total stock for sorting
    const getStock = (p) => {
        if (!p || !p.size_stock) return 0;
        if (typeof p.size_stock === 'number') return p.size_stock;
        return Object.values(p.size_stock).reduce((sum, val) => sum + (parseInt(val) || 0), 0);
    };
    const stockA = getStock(a);
    const stockB = getStock(b);
    if (stockA > 0 && stockB === 0) return -1;
    if (stockA === 0 && stockB > 0) return 1;
    return 0;
  });

  const categories = ['all', ...new Set((Array.isArray(products) ? products : []).map((p) => p?.kategori).filter(Boolean))];

  return (
    <div className="min-h-screen bg-white selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E]">

      {/* 1. CINEMATIC GALLERY HEADER */}
      <section className="relative h-[80vh] flex items-center justify-center bg-[#1C1C1C] overflow-hidden">
        <motion.div style={{ opacity, scale }} className="absolute inset-0 z-0">
          <img
            src="/images/1.JPG"
            className="w-full h-full object-cover opacity-50 transition-all duration-[3s]"
            alt="Shop Header"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-black/80"></div>
          <div className="absolute inset-0 bg-black/40"></div>
        </motion.div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ y: yHero }}
            className="max-w-4xl mx-auto"
          >
            <motion.span
              animate={{ opacity: 1, letterSpacing: "0.2em" }}
              transition={{ duration: 2 }}
              className="text-[#D4AF37] font-black uppercase text-[10px] md:text-xs block mb-8"
            >
              Koleksi Terpilih
            </motion.span>
            <h1 className="text-6xl md:text-9xl font-black text-white italic leading-none tracking-tighter mb-10 drop-shadow-2xl">
              Galeri <span className="font-normal not-italic opacity-40">Eksklusif</span><br />
              <span className="opacity-90">Batik.</span>
            </h1>
            <div className="w-24 h-[1px] bg-[#D4AF37] mx-auto mb-10"></div>
            <p className="text-sm md:text-lg text-white font-light max-w-xl mx-auto leading-relaxed uppercase tracking-[0.2em] opacity-90">
              Eksplorasi mahakarya batik tulis dan cap dengan sentuhan modern dan eksklusivitas tanpa batas.
            </p>
          </motion.div>
        </div>

        {/* Bottom Fade to Content */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* 2. FILTER & TOOLS SECTION (Refined) */}
      <section className="sticky top-20 z-40 bg-white/80 backdrop-blur-xl border-b border-[#E5E5E5] shadow-sm">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-12">
            {/* Category Pills */}
            <div className="flex items-center gap-10 overflow-x-auto pb-4 lg:pb-0 hide-scrollbar w-full lg:w-auto">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37] flex-shrink-0">Saring</span>
              <div className="flex items-center gap-8">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all duration-500 relative pb-2 ${selectedCategory === cat ? 'text-[#1C1C1C]' : 'text-gray-300 hover:text-[#1C1C1C]'
                      }`}
                  >
                    {cat === 'all' ? 'Semua Koleksi' : cat}
                    {selectedCategory === cat && (
                      <motion.div layoutId="activeCat" className="absolute bottom-0 left-0 w-full h-[1px] bg-[#8B1E1E]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Tool */}
            <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
              <div className="relative w-full sm:w-80 group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#D4AF37] transition-all" />
                <input
                  type="text"
                  placeholder="Cari motif atau nama..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-14 pr-4 py-5 bg-white border border-gray-200 text-[#1C1C1C] text-[10px] font-black tracking-[0.1em] focus:outline-none focus:border-[#1C1C1C] focus:bg-white transition-all rounded-sm placeholder:text-gray-300 uppercase"
                />
              </div>
              <button
                onClick={() => setShowSizeModal(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-6 px-10 py-5 bg-[#1C1C1C] text-white text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#8B1E1E] transition-all duration-500 rounded-sm shadow-2xl group"
              >
                <Ruler size={14} className="group-hover:rotate-12 transition-transform" />
                Rekomendasi Ukuran Pintar
              </button>
            </div>
          </div>

          {/* Active Filter Prompt */}
          <AnimatePresence>
            {predictedSize && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-8 flex flex-col sm:flex-row items-center justify-between bg-[#1C1C1C] p-5 px-10 rounded-sm gap-6 shadow-2xl overflow-hidden relative"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-[#D4AF37]"></div>
                <div className="flex items-center gap-6">
                  <Sparkles className="text-[#D4AF37] animate-pulse" size={20} />
                  <p className="text-[10px] text-white font-black uppercase tracking-[0.3em]">
                    Menampilkan koleksi eksklusif untuk ukuran: <span className="text-[#D4AF37] text-sm ml-4">{predictedSize}</span>
                  </p>
                </div>
                <button
                  onClick={() => setPredictedSize(null)}
                  className="text-[10px] text-white/40 hover:text-white uppercase tracking-[0.2em] font-black flex items-center gap-3 transition-colors group"
                >
                  <X size={14} className="group-hover:rotate-90 transition-transform" /> Hapus Saringan
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 3. PRODUCT GRID SECTION */}
      <section className="py-24 md:py-40">
        <div className="container mx-auto px-6 md:px-12">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-8">
              <div className="w-12 h-12 border-[1px] border-[#1C1C1C] border-t-transparent animate-spin rounded-full"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-300">Menyusun Galeri</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-40 text-center border-[1px] border-[#E5E5E5] bg-white rounded-sm px-12">
              <div className="w-16 h-[1px] bg-[#D4AF37] mx-auto mb-10"></div>
              <h2 className="text-4xl md:text-9xl font-black uppercase text-[#1C1C1C] mb-8 tracking-tighter italic leading-none">Mahakarya Tidak <br /><span className="not-italic text-[#8B1E1E]">Ditemukan.</span></h2>

              <p className="text-gray-400 font-light mb-12 max-w-md mx-auto leading-relaxed text-lg">
                {predictedSize
                  ? `Maaf, produk eksklusif untuk ukuran ${predictedSize} saat ini belum tersedia dalam koleksi pilihan Anda.` : `Tidak ada mahakarya yang sesuai dengan kriteria pencarian Anda.`}
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setPredictedSize(null);
                }}
                className="px-16 py-6 bg-[#1C1C1C] text-white text-[10px] font-black uppercase tracking-[0.5em] hover:bg-[#8B1E1E] transition-all duration-500 rounded-sm shadow-2xl"
              >
                Atur Ulang Pencarian
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-24"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.8, delay: (idx % 4) * 0.1 }}
                  >
                    <ProductCard product={product} variant="gallery" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. CALL TO STORY */}
      <section className="py-32 bg-[#1C1C1C] text-white overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent"></div>
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto space-y-12"
          >
            <span className="text-[#D4AF37] font-black uppercase tracking-[0.2em] text-[10px] md:text-xs">Asal-usul</span>
            <h3 className="text-4xl md:text-9xl font-black text-white uppercase tracking-tighter leading-none">Setiap Motif <br /><span className="italic font-normal text-[#D4AF37]">Memiliki Jiwa.</span></h3>

            <p className="text-white/40 font-light leading-relaxed text-lg italic">
              "Dibalik setiap goresan canting dan ketukan cap terdapat cerita kesabaran yang tak terhitung oleh waktu."
            </p>
            <Link to="/sejarah" className="group inline-flex items-center gap-8 py-8 px-16 bg-white text-[#1C1C1C] text-[10px] font-black uppercase tracking-[0.5em] hover:bg-[#8B1E1E] hover:text-white transition-all duration-500 rounded-sm shadow-2xl">
              Temukan Kisah Kami
              <ChevronRight className="w-4 h-4 group-hover:translate-x-3 transition-transform duration-500" />
            </Link>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {showSizeModal && (
          <AiSizerModal
            isOpen={showSizeModal}
            onClose={() => setShowSizeModal(false)}
            onSuccess={(recommendedSize) => {
              setPredictedSize(recommendedSize);
              setShowSizeModal(false);
              toast.success('Prediksi Berhasil!', `Ukuran eksklusif Anda: ${recommendedSize}`);
            }}
          />
        )}
      </AnimatePresence>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
