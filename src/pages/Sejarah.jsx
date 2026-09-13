import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { Sparkles, Calendar, TrendingUp, ChevronRight, History, Award, Users } from 'lucide-react';
import { motion, useScroll, useTransform, AnimatePresence, useSpring } from 'framer-motion';

const SECTION_SPACING = "py-24 md:py-32 lg:py-40";

export default function Sejarah() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Background Morphing
  const bgColor = useTransform(
    scrollYProgress,
    [0, 0.1, 0.2],
    ["#1C1C1C", "#1C1C1C", "#FFFFFF"]
  );

  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 1.1]);
  const y = useTransform(scrollYProgress, [0, 0.2], [0, 100]);

  const timeline = [
    { year: '2008', title: 'Awal Mula', description: 'Usaha keluarga yang berfokus pada bahan batik tulis, dikelola dengan ketekunan dan komitmen terhadap kualitas.', icon: Sparkles },
    { year: '2009', title: 'Pembinaan Pemerintah', description: 'Mulai memahami struktur UMKM dan memperkuat fondasi sebagai usaha mikro yang berpotensi berkembang.', icon: TrendingUp },
    { year: '2010', title: 'Pameran Manggar Fair', description: 'Kepercayaan untuk mewakili daerah di tingkat regional, menjadi validasi atas kualitas produk.', icon: Sparkles },
    { year: '2011', title: 'Transformasi Produk', description: 'Peralihan dari bahan batik ke produk jadi bernilai ekonomis dan estetis.', icon: TrendingUp },
    { year: '2012 – Sekarang', title: 'Pengembangan & Kolaborasi', description: 'Pembinaan berkelanjutan, kolaborasi akademik, dan jejaring hingga tingkat internasional.', icon: Sparkles },
  ];

  return (
    <motion.div 
      ref={containerRef}
      style={{ backgroundColor: useSpring(bgColor, { damping: 20, stiffness: 100 }) }}
      className="min-h-screen selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E] transition-colors duration-1000"
    >
      
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-[#1C1C1C]">
        <motion.div style={{ opacity, scale }} className="absolute inset-0 z-0">
          <img 
            src="/images/2.JPG" 
            className="w-full h-full object-cover opacity-50 transition-all duration-[3s]" 
            alt="Sejarah Heritage" 
          />
          {/* Enhanced cinematic overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-black/60"></div>
          <div className="absolute inset-0 bg-black/20"></div>
        </motion.div>
  
        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ y }}
          >
            <motion.div
              initial={{ opacity: 0, letterSpacing: "1em" }}
              animate={{ opacity: 1, letterSpacing: "0.2em" }}
              transition={{ duration: 2 }}
              className="text-[#D4AF37] font-black uppercase text-[10px] md:text-xs mb-8 block"
            >
              A Legacy in Every Stitch
            </motion.div>
            <h1 className="text-6xl md:text-9xl font-black text-white italic mb-10 leading-none tracking-tighter">
              The Journey <br />
              <span className="font-normal not-italic opacity-40 text-7xl md:text-8xl">of Heritage.</span>
            </h1>

            <div className="w-24 h-[1px] bg-[#D4AF37] mx-auto mb-10"></div>
            <p className="text-sm md:text-lg text-white/50 font-light max-w-2xl mx-auto leading-relaxed uppercase tracking-[0.2em]">
              Dari usaha keluarga sederhana hingga menjadi pilar pelestarian budaya batik tulis Indonesia.
            </p>
          </motion.div>
        </div>

        {/* Scroll Prompt */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
        >
          <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.5em] rotate-90 mb-4">Explore</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent"></div>
        </motion.div>
      </section>

      {/* 2. THE CHRONICLE (Redesigned Timeline) */}
      <section className={`${SECTION_SPACING} bg-white relative z-10 shadow-[0_-50px_100px_rgba(0,0,0,0.05)]`}>
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center mb-32 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-4xl md:text-7xl font-black text-[#1C1C1C] uppercase tracking-tighter leading-none">
                The <span className="italic font-normal text-[#8B1E1E]">Chronicle.</span>
              </h2>

              <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.4em]">Momen Bersejarah Perjalanan Kami</p>
              <div className="w-12 h-[2px] bg-[#D4AF37] mx-auto mt-8"></div>
            </motion.div>
          </div>

          <div className="relative">
            {/* Minimalist Center Line */}
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-[1px] bg-gray-300 transform -translate-x-1/2"></div>

            <div className="space-y-32 md:space-y-56">
              {timeline.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div key={index} className={`flex flex-col lg:flex-row items-center gap-16 lg:gap-32 ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
                    
                    {/* Content Column */}
                    <motion.div
                      initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1 }}
                      className={`w-full lg:w-1/2 ${isEven ? 'lg:text-right' : 'lg:text-left'}`}
                    >
                       <div className={`mb-8 flex items-center gap-6 ${isEven ? 'lg:justify-end' : 'lg:justify-start'}`}>
                          <span className="text-5xl font-black text-[#8B1E1E] font-serif italic">
                            {item.year}
                          </span>
                       </div>
                       <h3 className="text-3xl md:text-5xl font-black text-[#1C1C1C] uppercase tracking-tighter mb-8 leading-tight">{item.title}</h3>
                       <p className="text-gray-500 font-light text-xl leading-relaxed max-w-xl transition-colors">
                          {item.description}
                       </p>
                    </motion.div>

                    {/* Image Column */}
                    <motion.div
                      initial={{ opacity: 0, x: isEven ? 50 : -50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1 }}
                      className="w-full lg:w-1/2"
                    >
                       <div className="relative group overflow-hidden">
                          <img 
                             src={`/images/${index % 4 + 1}.JPG`} 
                             className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-all duration-[1.5s]" 
                             alt={item.title} 
                          />
                          <div className="absolute inset-0 border-[1px] border-white/20 m-4"></div>
                       </div>
                    </motion.div>

                    {/* Center Point */}
                    <div className="hidden lg:flex w-4 h-4 absolute left-1/2 transform -translate-x-1/2 bg-[#1C1C1C] rounded-full z-10">
                       <div className="w-2 h-2 m-1 bg-[#D4AF37] rounded-full animate-pulse"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. PHILOSOPHY OF EXCELLENCE - AGGRESSIVELY COMPACTED */}
      <section className="py-12 bg-[#1C1C1C] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/4 h-full bg-[#8B1E1E]/5 -skew-x-12 translate-x-1/2"></div>
        
        <div className="container mx-auto px-6 relative z-10">
           <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12">
              <div className="max-w-md">
                 <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic leading-none mb-6">
                    The Soul <br /><span className="not-italic text-[#D4AF37]">of Craft.</span>
                 </h2>

                 <p className="text-white/40 text-xs font-light leading-relaxed uppercase tracking-[0.3em] max-w-xs">
                    Dedikasi kami melampaui waktu, menjaga setiap detail tetap murni dan bermakna.
                 </p>
              </div>
              
              <div className="flex-1 grid md:grid-cols-2 gap-6 max-w-2xl lg:ml-auto">
                 <div className="p-6 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all duration-500 group">
                    <div className="flex items-center gap-3 mb-4">
                       <History className="text-[#D4AF37] group-hover:scale-110 transition-transform" size={20} />
                       <div className="h-px flex-1 bg-white/5"></div>
                    </div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em] mb-3 text-white/90">Warisan Terjaga</h3>
                    <p className="text-white/30 font-light text-xs leading-relaxed">Lebih dari 17 tahun menjaga teknik tradisional batik tulis agar tetap relevan dan megah.</p>
                 </div>
                 <div className="p-6 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all duration-500 group">
                    <div className="flex items-center gap-3 mb-4">
                       <Award className="text-[#D4AF37] group-hover:scale-110 transition-transform" size={20} />
                       <div className="h-px flex-1 bg-white/5"></div>
                    </div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em] mb-3 text-white/90">Autentisitas Mutlak</h3>
                    <p className="text-white/30 font-light text-xs leading-relaxed">Setiap produk adalah karya seni orisinal yang melalui proses pewarnaan alami dan teliti.</p>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* 4. FINAL STORY SECTION */}
      <section className="py-24 md:py-32 bg-white">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-5xl mx-auto">

            {/* Editorial Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16 pb-12 border-b border-gray-100"
            >
              <span className="text-[#8B1E1E] font-black uppercase tracking-[0.4em] text-[10px] block mb-6">Our Story</span>
              <h2 className="text-4xl md:text-5xl font-black text-[#1C1C1C] uppercase tracking-tighter leading-tight">
                Batik Sekarniti adalah <br />
                <span className="italic font-normal text-[#8B1E1E]">Pernyataan Visual.</span>
              </h2>
            </motion.div>

            {/* Two-column content */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="grid md:grid-cols-2 gap-12 mb-16"
            >
              <div className="space-y-4">
                <div className="w-8 h-[2px] bg-[#8B1E1E] mb-6"></div>
                <p className="text-gray-500 text-base font-light leading-relaxed">Memulai langkah di tahun 2008 sebagai usaha keluarga kecil, kami memegang teguh prinsip bahwa kualitas tidak bisa diburu-buru. Ketekunan istri pendiri dalam menyeleksi setiap helai kain menjadi pondasi kepercayaan yang kami nikmati hari ini.</p>
              </div>
              <div className="space-y-4">
                <div className="w-8 h-[2px] bg-gray-200 mb-6"></div>
                <p className="text-gray-500 text-base font-light leading-relaxed">Melalui pembinaan intensif dan kolaborasi dengan berbagai institusi, kami bertransformasi dari penyedia bahan menjadi rumah produksi mahakarya batik siap pakai yang mendunia.</p>
              </div>
            </motion.div>

            {/* Compact Quote */}
            <motion.blockquote
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-start gap-6 p-10 bg-[#1C1C1C] text-white mb-16"
            >
              <div className="shrink-0 w-10 h-10 bg-[#8B1E1E] flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <p className="text-lg md:text-xl text-white/80 italic font-light leading-relaxed m-0">
                "Hingga hari ini, kami tetap berdiri dengan satu komitmen utama: melestarikan batik tulis sebagai warisan budaya Indonesia yang paling anggun."
              </p>
            </motion.blockquote>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="pt-10 border-t border-gray-100 flex items-center justify-between"
            >
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-300">Experience the Heritage</span>
              <Link
                to="/shop"
                className="group inline-flex items-center gap-6 py-5 px-12 bg-[#1C1C1C] text-white text-[10px] font-black uppercase tracking-[0.5em] hover:bg-[#8B1E1E] transition-all duration-500"
              >
                Explore Gallery
                <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
