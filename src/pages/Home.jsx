import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Sparkles, ThumbsUp, Heart, MapPin, ChevronLeft, ChevronRight, ShoppingBag, MessageCircle, Play } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import api, { getImageUrl } from '../services/api';
import ProductCard from '../components/ProductCard';
import SizeRecommendationInfo from '../components/SizeRecommendationInfo';
import logo from "../assets/batiksekarniti.png";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon path issues with webpack/vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const SECTION_SPACING = "py-16 md:py-20 lg:py-24";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const containerRef = useRef(null);

  // Scroll-Triggered Color Morphing
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.15, 0.3], // Smoother transition range
    ["#0A0A0A", "#0A0A0A", "#FFFFFF"] // Deep black start
  );

  const containerBg = useSpring(backgroundColor, { damping: 20, stiffness: 100 });
  

  // Hero carousel images - Cinematic Selection
  const heroImages = [
    { src: '/images/1.JPG', title: 'Seni Murni', subtitle: 'Rasakan jiwa warisan Indonesia melalui mahakarya buatan tangan kami.', theme: 'Warisan' },
    { src: '/images/2.JPG', title: 'Keanggunan Abadi', subtitle: 'Motif abadi yang dikonsep ulang untuk estetika modern.', theme: 'Warisan Budaya' },
    { src: '/images/3.JPG', title: 'Jiwa Pengrajin', subtitle: 'Setiap tetesan malam menceritakan kisah kesabaran dan kesempurnaan.', theme: 'Intisari' }
  ];

  // Craftsmanship images
  const productionImages = [
    { src: '/images/1.JPG', label: 'Mencanting', desc: 'Tarian presisi malam cair, merinci jiwa setiap motif.' },
    { src: '/images/2.JPG', label: 'Pewarnaan', desc: 'Membasuh kain dengan warna alami untuk menghidupkan pola.' },
    { src: '/images/4.JPG', label: 'Pengeringan', desc: 'Penantian sabar saat alam menyatukan warna ke dalam serat kain.' },
    { src: '/images/5.JPG', label: 'Pelarutan Malam', desc: 'Pencucian terakhir untuk mengungkap mahakarya yang tersembunyi di balik malam.' }
  ];

  const [activeCraftIndex, setActiveCraftIndex] = useState(0);
  const craftIntervalRef = useRef(null);

  useEffect(() => {
    api.get('/products')
      .then((res) => {
        const prodData = res.data.data || res.data;
        setProducts(Array.isArray(prodData) ? prodData.slice(0, 4) : []);
      })
      .catch((err) => console.error('Gagal ambil produk:', err))
      .finally(() => setLoading(false));

    // Leaflet Manual Init (Prevents 'Already Initialized' Error)
    let mapInstance = null;
    const mapContainer = document.getElementById('map-showroom');
    if (mapContainer && !mapContainer._leaflet_id) {
      mapInstance = L.map('map-showroom', {
        center: [-7.777974, 110.212942],
        zoom: 15,
        scrollWheelZoom: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance);

      const marker = L.marker([-7.777974, 110.212942]).addTo(mapInstance);
      marker.bindPopup(`
        <div class="p-2 font-sans">
          <strong style="color: #8B1E1E; text-transform: uppercase;">Batik Sekarniti Gallery</strong><br />
          <span style="font-size: 10px; color: #666; text-transform: uppercase;">Showroom • Yogyakarta</span>
        </div>
      `).openPopup();
    }

    // Hero Interval (10s)
    const heroInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 10000);

    // Anatomy of Craft Interval (5s)
    craftIntervalRef.current = setInterval(() => {
      setActiveCraftIndex((prev) => (prev + 1) % productionImages.length);
    }, 5000);

    return () => {
      clearInterval(heroInterval);
      clearInterval(craftIntervalRef.current);
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);

  return (
    <motion.div 
      ref={containerRef}
      style={{ backgroundColor: containerBg }}
      className="selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E] transition-colors duration-1000"
    >

      {/* 1. HERO SECTION (CINEMATIC) */}
      <section className="relative h-screen w-full overflow-hidden flex items-center bg-[#050505]">
        {/* Cinematic Video Background */}
        <div className="absolute inset-0 z-0">
          <video 
            autoPlay 
            muted 
            loop 
            playsInline
            poster={heroImages[0].src}
            className="w-full h-full object-cover opacity-60"
          >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-close-up-of-traditional-batik-fabric-making-41005-large.mp4" type="video/mp4" />
            {/* Fallback to image if video fails or on slow networks */}
            <img src={heroImages[currentSlide].src} className="w-full h-full object-cover" alt="Hero Fallback" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-[#0A0A0A]"></div>
        </div>

        {/* Section Divider - Soft Gradient Overlay */}
        <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-black/80 to-transparent z-10 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-full h-px bg-white/5 z-10"></div>

        <div className="relative z-20 container mx-auto px-6 md:px-12">
          <motion.div
            key={`content-${currentSlide}`}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="max-w-4xl"
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 1 }}
              className="mb-6 flex items-center gap-6"
            >
              <div className="w-12 h-[1px] bg-[#D4AF37]"></div>
              <span className="text-[#D4AF37] font-black uppercase tracking-[0.6em] text-[10px] md:text-xs">
                Edisi {heroImages[currentSlide].theme}
              </span>
            </motion.div>
 
            <h1 className="text-5xl md:text-[6rem] lg:text-[8rem] text-white italic font-black mb-8 leading-none tracking-tighter drop-shadow-2xl">
              {heroImages[currentSlide].title.split(' ').map((word, i) => (
                <motion.span 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: 0.4 + (i * 0.2), duration: 0.8 }}
                   className={i === 1 ? 'font-normal not-italic text-white/40 block md:inline-block md:-ml-8' : 'block md:inline-block'}
                >
                  {word}{' '}
                </motion.span>
              ))}
            </h1>
 
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 1, duration: 2 }}
              className="text-base md:text-lg text-white font-light mb-16 max-w-xl font-sans tracking-[0.1em] leading-relaxed italic"
            >
              {heroImages[currentSlide].subtitle}
            </motion.p>

            <div className="flex flex-col sm:flex-row gap-10">
              <Link to="/shop" className="relative group px-16 py-7 bg-white text-[#1C1C1C] text-[10px] font-black uppercase tracking-[0.4em] overflow-hidden rounded-none transition-all duration-700 shadow-2xl hover:text-white">
                <span className="relative z-10 transition-colors duration-500 group-hover:text-white">Jelajahi Koleksi</span>
                <div className="absolute inset-0 bg-[#8B1E1E] scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left"></div>
              </Link>
              <Link to="/sejarah" className="px-12 py-7 bg-transparent border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white/[0.03] hover:border-white/30 transition-all duration-700 rounded-none flex items-center gap-6 group">
                Kisah Warisan
                <ArrowRight size={18} className="group-hover:translate-x-3 transition-transform duration-500 text-[#D4AF37]" />
              </Link>
            </div>
 
            {/* Rotating Luxury Seal */}

          </motion.div>
        </div>

        {/* Carousel Indicators & Controls */}
        <div className="absolute bottom-16 right-12 z-30 flex items-center gap-12">
          <div className="flex flex-col gap-4">
            {heroImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className="group flex items-center gap-4 transition-all"
              >
                <span className={`text-[10px] font-bold uppercase tracking-widest transition-all ${i === currentSlide ? 'text-[#D4AF37] opacity-100' : 'text-white/20 opacity-0 group-hover:opacity-100'}`}>0{i + 1}</span>
                <div className={`h-[2px] transition-all duration-700 ${i === currentSlide ? 'bg-[#D4AF37] w-12' : 'bg-white/10 w-6'}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Smooth scroll prompt */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-4"
        >
          <div className="w-[1px] h-12 bg-[#D4AF37]"></div>
        </motion.div>
      </section>

      {/* Decorative Batik Section Divider */}
      <div className="relative h-24 w-full z-20 -mt-12 overflow-hidden pointer-events-none">
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full fill-white" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,149.3C672,149,768,203,864,213.3C960,224,1056,192,1152,176C1248,160,1344,160,1392,160L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
        <div className="absolute inset-0 batik-parang opacity-[0.03]"></div>
      </div>

      {/* 2. BRAND STORY SECTION */}
      <section className="py-24 md:py-40 relative overflow-hidden bg-white">
        {/* Background Decors */}
        <div className="absolute top-0 right-0 p-20 hidden lg:block opacity-[0.03] pointer-events-none select-none">
          <span className="text-[15rem] font-black tracking-tighter leading-none italic [writing-mode:vertical-rl]">EST. 2010</span>
        </div>
 
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid lg:grid-cols-12 gap-16 lg:gap-8 items-center">
            
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="lg:col-span-6 xl:col-span-5 space-y-12 relative z-10"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-[1px] bg-[#D4AF37]"></div>
                  <span className="text-[#D4AF37] font-black uppercase tracking-[0.4em] text-[10px]">Warisan yang Berlanjut</span>
                </div>
                <h2 className="text-4xl md:text-6xl lg:text-7xl font-black text-[#1C1C1C] leading-[0.85] tracking-tighter uppercase">
                  Seni Mulia,<br />
                  <span className="italic font-normal text-[#8B1E1E]">Jiwa Abadi.</span>
                </h2>
              </div>
 
              <div className="space-y-8 text-[#6B6B6B] text-lg font-light leading-relaxed max-w-md border-l-2 border-[#E5E5E5] pl-10">
                <p>Batik Sekarniti adalah bukti keindahan warisan budaya Jawa yang tidak lekang oleh waktu. Berdiri di atas nilai kesabaran dan keaslian, kami melestarikan seni tradisional batik tulis tangan yang penuh ketelitian.</p>
                <p>Setiap goresan motif merupakan sebuah narasi—sebuah bisikan filosofi yang ditenun ke dalam helai kain terbaik, diciptakan untuk dikenakan dengan kebanggaan.</p>
              </div>
 
              <Link to="/filosofi" className="inline-flex items-center gap-6 text-[#1C1C1C] font-black uppercase tracking-[0.3em] text-xs group py-4">
                Jelajahi Filosofi
                <div className="w-12 h-[2px] bg-[#D4AF37] group-hover:w-20 transition-all duration-500"></div>
              </Link>
            </motion.div>
 
            <div className="lg:col-span-6 xl:col-offset-1 relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="relative z-10"
              >
                <div className="aspect-[4/5] overflow-hidden rounded-none bg-[#E5E5E5] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] relative group">
                  <img src="/images/5.JPG" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-[2s] scale-110 group-hover:scale-100" alt="Batik Artisan" />
                  <div className="absolute inset-0 border-[20px] border-white/10 pointer-events-none"></div>
                </div>
              </motion.div>
 
              {/* Floating Decorative Elements - OVERLAPPING STRUCTURE */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 1 }}
                className="absolute -top-16 -left-8 lg:-left-24 bg-[#1C1C1C] text-white p-10 md:p-14 z-20 shadow-[-20px_20px_60px_rgba(0,0,0,0.3)] border-r-4 border-[#8B1E1E]"
              >
                <Sparkles className="text-[#D4AF37] mb-6 w-8 h-8" />
                <p className="text-3xl md:text-5xl font-black text-[#D4AF37] leading-none mb-2">15+</p>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 whitespace-nowrap">Tahun Dedikasi Pengrajin</p>
              </motion.div>
 

            </div>
 
          </div>
        </div>
      </section>







      {/* 3. FEATURED PRODUCTS */}
      <section className="py-24 md:py-40 bg-white transition-colors duration-300 relative overflow-hidden">
        {/* Soft Decorative Pattern */}
        <div className="absolute inset-0 batik-parang opacity-[0.02] pointer-events-none"></div>
 
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8 relative z-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-[1px] bg-[#D4AF37]"></div>
                <span className="text-[#D4AF37] font-black uppercase tracking-[0.4em] text-[10px]">Kurasi Pilihan</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-[#1C1C1C] uppercase tracking-tighter leading-none">
                Edisi <span className="italic font-normal text-black/30">Unggulan.</span>
              </h2>
            </div>
            <Link to="/shop" className="group flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.4em] text-[#1C1C1C] py-2">
              Lihat Semua Mahakarya
              <ArrowRight size={18} className="text-[#D4AF37] group-hover:translate-x-3 transition-transform duration-500" />
            </Link>
          </div>
 
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-6">
              <div className="w-10 h-10 border-2 border-[#1C1C1C] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">Memuat Mahakarya</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16">
              {products.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: idx * 0.15, ease: "easeOut" }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. THE ANATOMY OF CRAFT (REIMAGINED SLIDER) */}
      <section className="bg-[#0A0A0A] py-24 lg:py-48 overflow-hidden relative min-h-[90vh] flex flex-col justify-center">
        <div className="absolute inset-0 batik-parang opacity-[0.03] pointer-events-none"></div>
 
        <div className="container mx-auto px-6 md:px-12 mb-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div className="space-y-4">
              <span className="text-[#D4AF37] font-black uppercase tracking-[0.6em] text-[10px] block">Kesabaran Tak Terhingga</span>
              <h2 className="text-5xl md:text-6xl text-white italic font-black uppercase leading-none tracking-tighter">
                Anatomi <br />
                <span className="font-normal not-italic text-white/20">Kerajinan.</span>
              </h2>
            </div>
            
            {/* Pagination / Progress */}
            <div className="flex items-center gap-10">
              <div className="flex items-center gap-4">
                <span className="text-[#D4AF37] font-black text-xs tracking-widest">0{activeCraftIndex + 1}</span>
                <div className="w-24 h-[1px] bg-white/10 relative overflow-hidden">
                  <motion.div 
                    key={activeCraftIndex}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 5, ease: "linear" }}
                    className="absolute inset-y-0 left-0 w-full bg-[#D4AF37] origin-left"
                  ></motion.div>
                </div>
                <span className="text-white/20 font-black text-xs tracking-widest">0{productionImages.length}</span>
              </div>
            </div>
          </motion.div>
        </div>
 
        {/* Slider Container */}
        <div className="relative z-10">
          <div className="container mx-auto px-6 md:px-12 pointer-events-none absolute inset-0 z-20 flex items-center justify-between">
            <button 
              onClick={() => {
                setActiveCraftIndex((prev) => (prev - 1 + productionImages.length) % productionImages.length);
                if (craftIntervalRef.current) clearInterval(craftIntervalRef.current);
              }}
              className="w-16 h-16 border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-500 rounded-none pointer-events-auto"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => {
                setActiveCraftIndex((prev) => (prev + 1) % productionImages.length);
                if (craftIntervalRef.current) clearInterval(craftIntervalRef.current);
              }}
              className="w-16 h-16 border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-500 rounded-none pointer-events-auto"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="overflow-hidden">
             <motion.div 
               animate={{ x: `-${activeCraftIndex * 100}%` }}
               transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
               className="flex w-full"
             >
               {productionImages.map((img, idx) => (
                 <div key={idx} className="w-full flex-shrink-0 px-6 md:px-12">
                   <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">
                     
                     {/* Big Image Side */}
                     <div className="lg:col-span-12 relative group h-[60vh] md:h-[70vh] overflow-hidden">
                       <img 
                         src={img.src} 
                         className="w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-[3s] scale-110 group-hover:scale-100" 
                         alt={img.label} 
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
                       
                       {/* Floating Label Over Image */}
                       <div className="absolute bottom-16 left-16 right-16">
                         <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                            <div className="space-y-6 max-w-2xl">
                               <div className="flex items-center gap-4">
                                  <span className="text-[#D4AF37] font-black text-[10px] uppercase tracking-[0.4em]">Stage 0{idx + 1}</span>
                                  <div className="w-12 h-[1px] bg-[#D4AF37]"></div>
                               </div>
                               <h3 className="text-5xl md:text-7xl font-black text-white uppercase italic leading-none tracking-tighter drop-shadow-2xl">
                                 {img.label}.
                               </h3>
                               <p className="text-lg md:text-xl text-white font-light italic leading-relaxed text-balance opacity-80 border-l border-white/20 pl-10 max-w-xl">
                                 {img.desc}
                               </p>
                            </div>

                            <Link to="/sejarah" className="px-12 py-6 bg-white text-[#1C1C1C] text-[10px] font-black uppercase tracking-[0.4em] mb-4 hover:bg-[#8B1E1E] hover:text-white transition-all duration-700">
                               Temukan Prosesnya
                            </Link>
                         </div>
                       </div>
                     </div>

                   </div>
                 </div>
               ))}
             </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-40 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid md:grid-cols-3 gap-12 lg:gap-24 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 1 }}
              className="space-y-10 p-12 bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-black/5 hover:shadow-2xl transition-all duration-700 group relative"
            >
              <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center text-[#8B1E1E] bg-[#8B1E1E]/5 group-hover:bg-[#8B1E1E] group-hover:text-white transition-all duration-700 relative z-10">
                <ShoppingBag size={28} strokeWidth={1} />
              </div>
              <div className="space-y-4 relative z-10">
                <h3 className="text-xl font-black uppercase tracking-[0.3em] text-[#1C1C1C]">Batik Otentik</h3>
                <p className="text-gray-500 font-light leading-relaxed text-base italic">Tanpa cetak massal. <span className="text-[#8B1E1E] font-bold not-italic">Hanya canting tulis tangan</span> dan cap presisi di atas kain premium.</p>
              </div>
            </motion.div>
 
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 1 }}
              className="space-y-10 p-12 bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-black/5 hover:shadow-2xl transition-all duration-700 group relative"
            >
              <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center text-[#8B1E1E] bg-[#8B1E1E]/5 group-hover:bg-[#8B1E1E] group-hover:text-white transition-all duration-700 relative z-10">
                <Sparkles size={28} strokeWidth={1} />
              </div>
              <div className="space-y-4 relative z-10">
                <h3 className="text-xl font-black uppercase tracking-[0.3em] text-[#1C1C1C]">Detail Buatan Tangan</h3>
                <p className="text-gray-500 font-light leading-relaxed text-base italic">Setiap helai melewati <span className="text-[#D4AF37] font-bold not-italic">pemeriksaan kualitas ketat</span> melalui berbagai tahap ketelitian pengrajin.</p>
              </div>
            </motion.div>
 
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 1 }}
              className="space-y-10 p-12 bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-black/5 hover:shadow-2xl transition-all duration-700 group relative"
            >
              <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center text-[#8B1E1E] bg-[#8B1E1E]/5 group-hover:bg-[#8B1E1E] group-hover:text-white transition-all duration-700 relative z-10">
                <Heart size={28} strokeWidth={1} />
              </div>
              <div className="space-y-4 relative z-10">
                <h3 className="text-xl font-black uppercase tracking-[0.3em] text-[#1C1C1C]">Dukung Pengrajin</h3>
                <p className="text-gray-500 font-light leading-relaxed text-base italic">Kami memberdayakan <span className="text-[#8B1E1E] font-bold not-italic">tangan pengrajin lokal</span> untuk menjaga kelestarian motif klasik Indonesia.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. SIZE RECOMMENDATION */}
      <SizeRecommendationInfo />


      <section className="py-20 md:py-32 bg-white relative overflow-hidden">
        {/* Editorial Branding Margin - Thinner */}
        <div className="absolute top-0 left-6 md:left-12 bottom-0 w-[0.5px] bg-black/5 hidden xl:block"></div>
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -rotate-90 hidden xl:flex items-center gap-6 whitespace-nowrap opacity-[0.05]">
           <span className="text-[9px] font-black uppercase tracking-[0.8em] text-[#1C1C1C]">Yogyakarta • Indonesia</span>
           <div className="w-16 h-[0.5px] bg-[#1C1C1C]"></div>
           <span className="text-[9px] font-black uppercase tracking-[0.8em] text-[#1C1C1C]">The Gallery Experience</span>
        </div>

        <div className="container mx-auto px-6 md:px-12 relative z-10">
          <div className="flex flex-col lg:grid lg:grid-cols-12 gap-12 items-center">
            
            {/* 1. ARCHITECTURAL MAP CANVAS - COMPACT */}
            <div className="lg:col-span-7 relative w-full">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="relative z-20"
              >
                {/* Floating Map Frame - Contained */}
                <div className="relative aspect-[4/3] w-full bg-[#E5E5E5] border border-black/5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
                  <div id="map-showroom" className="w-full h-full z-10"></div>
                  
                  <div className="absolute top-6 right-6 z-20">
                     <div className="px-4 py-2 bg-white/95 shadow-xl border border-black/5 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#8B1E1E] animate-pulse"></div>
                        <span className="text-[7px] font-black uppercase tracking-[0.4em] text-[#1C1C1C]">Live Presence</span>
                     </div>
                  </div>
                </div>

                {/* Subtler Shadow Ornament */}
                <div className="absolute -bottom-6 -left-6 w-48 h-48 border border-[#D4AF37]/10 -z-10 hidden lg:block opacity-40"></div>
              </motion.div>
            </div>

            {/* 2. EDITORIAL CONTENT - REFINED SCALE */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.2 }}
              className="lg:col-span-5 lg:pl-20 space-y-12 relative z-30"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="text-[#D4AF37] font-black uppercase tracking-[0.6em] text-[9px]">Showroom Kami</span>
                  <div className="w-12 h-[0.5px] bg-black/10"></div>
                </div>
                <h2 className="text-3xl md:text-4xl xl:text-5xl font-black text-[#1C1C1C] uppercase leading-[0.85] tracking-tighter">
                  Kehadiran <br />
                  <span className="text-transparent font-outline-black [-webkit-text-stroke:0.5px_#1C1C1C] opacity-30">Fisik.</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-black/10 pt-12">
                 <div className="space-y-4">
                    <span className="text-[8px] font-black uppercase tracking-[0.4em] text-[#8B1E1E]">Lokasi.</span>
                    <p className="text-xl text-[#1C1C1C] font-black uppercase tracking-tight leading-none">
                       Temanggal, <br />
                       Wijimulyo, <br />
                       Kulon Progo.
                    </p>
                    <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Yogyakarta, Indonesia</p>
                 </div>
                 <div className="space-y-4">
                    <span className="text-[8px] font-black uppercase tracking-[0.4em] text-[#8B1E1E]">Jam Operasional.</span>
                    <div className="flex flex-col gap-1">
                       <p className="text-xl text-[#1C1C1C] font-black uppercase tracking-tight leading-none italic">Buka Setiap Hari.</p>
                       <p className="text-lg text-gray-400 font-light italic">09:00 — 16:00 <span className="text-[9px] font-black not-italic ml-2">WIB</span></p>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <motion.a 
                  href="https://www.google.com/maps/search/?api=1&query=-7.777974,110.212942" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  whileHover={{ y: -2 }}
                  className="flex-1 p-6 bg-white text-[#1C1C1C] border border-black/5 flex flex-col justify-between aspect-square lg:aspect-[1/1] xl:aspect-[4/3] group shadow-xl hover:border-[#8B1E1E] transition-all duration-500"
                >
                  <MapPin size={16} strokeWidth={1} className="text-[#8B1E1E]" />
                  <div className="space-y-1">
                    <span className="block text-[7px] font-black uppercase tracking-[0.3em] text-gray-400">Petunjuk Arah</span>
                    <span className="block text-[10px] font-black uppercase tracking-[0.2em]">Buka Peta</span>
                  </div>
                </motion.a>

                <motion.a 
                  href="https://wa.me/6281234567890" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  whileHover={{ y: -2 }}
                  className="flex-1 p-6 bg-white text-[#1C1C1C] border border-black/5 flex flex-col justify-between aspect-square lg:aspect-[1/1] xl:aspect-[4/3] group shadow-xl hover:border-[#8B1E1E] transition-all duration-500"
                >
                  <MessageCircle size={16} strokeWidth={1} className="text-gray-300 group-hover:text-[#8B1E1E]" />
                  <div className="space-y-1">
                    <span className="block text-[7px] font-black uppercase tracking-[0.3em] text-gray-400">Butik Pribadi</span>
                    <span className="block text-[10px] font-black uppercase tracking-[0.2em]">Hubungi Kami</span>
                  </div>
                </motion.a>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </motion.div>
  );
}