import { useState } from 'react';
import { Sparkles, Target, CheckCircle2, Heart, Shield, Leaf, ChevronRight, Zap, ArrowRight } from 'lucide-react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';

const SECTION_SPACING = "py-24 md:py-32 lg:py-40";

export default function Filosofi() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  const scale = useTransform(scrollY, [0, 400], [1, 1.1]);
  const yHero = useTransform(scrollY, [0, 400], [0, 100]);

  const misiList = [
    { title: 'Melestarikan Batik Tulis', desc: 'Menjaga warisan budaya Indonesia melalui proses dan karya yang autentik.' },
    { title: 'Kualitas & Estetika', desc: 'Menghasilkan produk batik berkualitas tinggi dengan nilai estetika dan makna mendalam.' },
    { title: 'Kepercayaan Konsumen', desc: 'Membangun kepercayaan melalui mutu, kejujuran, dan ketepatan layanan.' },
    { title: 'Pemasaran Modern', desc: 'Mengembangkan ekosistem digital agar batik menjangkau pecinta seni global.' },
    { title: 'Edukasi & Riset', desc: 'Mendukung kolaborasi akademik untuk menjaga keberlanjutan tradisi batik.' },
  ];

  const nilaiList = [
    { icon: Heart, title: 'Keaslian', desc: 'Menjaga keaslian batik tulis dan cap sebagai warisan yang harus dilestarikan.' },
    { icon: Shield, title: 'Integritas', desc: 'Setiap proses dikerjakan dengan perhatian detail dan standar tinggi tanpa kompromi.' },
    { icon: Leaf, title: 'Harmoni', desc: 'Keseimbangan antara nilai tradisional dan relevansi modern dalam setiap serat kain.' },
  ];

  return (
    <div className="bg-white min-h-screen selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E]">

      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-[#1C1C1C]">
        <motion.div style={{ opacity, scale }} className="absolute inset-0 z-0">
          <img 
            src="/images/3.JPG" 
            className="w-full h-full object-cover opacity-50 transition-all duration-[3s]" 
            alt="Philosophy Heritage" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-black/70"></div>
          <div className="absolute inset-0 bg-black/30"></div>
        </motion.div>
  
        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ y: yHero }}
          >
            <motion.div
              initial={{ opacity: 0, letterSpacing: "1em" }}
              animate={{ opacity: 1, letterSpacing: "0.2em" }}
              transition={{ duration: 2 }}
              className="text-white/50 font-black uppercase text-[10px] md:text-xs mb-8 block"
            >
              The Core Essence
            </motion.div>
            <h1 className="text-6xl md:text-9xl font-black text-white italic mb-10 leading-none tracking-tighter">
              The Soul <br />
              <span className="font-normal not-italic opacity-40 text-7xl md:text-8xl">of Creation.</span>
            </h1>

            <div className="w-24 h-[1px] bg-white/30 mx-auto mb-10"></div>
            <p className="text-sm md:text-lg text-white/50 font-light max-w-2xl mx-auto leading-relaxed uppercase tracking-[0.2em]">
              Sebuah ikrar untuk merawat jiwa, identitas, dan pusaka budaya nusantara.
            </p>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
        >
          <div className="w-[1px] h-12 bg-gradient-to-b from-white/40 to-transparent"></div>
        </motion.div>
      </section>

      {/* 2. THE MANIFESTO — Compact Two-Column */}
      <section className="py-20 md:py-24 bg-white">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

            {/* Left: Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="space-y-8"
            >
              <div>
                <span className="text-[#8B1E1E] font-black uppercase tracking-[0.2em] text-[10px] block mb-4">The Manifesto</span>
                <h2 className="text-4xl md:text-6xl font-black text-[#1C1C1C] uppercase tracking-tighter leading-none">
                  Filosofi <span className="italic font-normal text-[#8B1E1E]">Karya.</span>
                </h2>
                <div className="w-12 h-[2px] bg-[#1C1C1C] mt-6"></div>
              </div>

              <p className="text-gray-500 text-base font-light leading-relaxed">
                Batik bukanlah sekadar kain bermotif. Ia adalah bahasa visual yang lahir dari proses kesabaran: menggambar dengan malam, mencelup warna, dan meluruhkan segalanya untuk melahirkan makna baru.
              </p>

              <div className="border-l-4 border-[#1C1C1C] pl-6 py-2">
                <p className="text-[#1C1C1C] font-normal text-lg leading-relaxed italic">
                  "Kami memposisikan batik sebagai media budaya. Setiap titik malam adalah doa, setiap warna adalah cerita."
                </p>
              </div>

              <p className="text-gray-500 text-base font-light leading-relaxed">
                Mulai dari batik tulis hingga cap, kami berkomitmen menjaga kejujuran proses. Menghormati tradisi adalah satu-satunya cara kami melangkah ke masa depan.
              </p>
            </motion.div>

            {/* Right: Vision Card — Tighter */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2 }}
              className="bg-[#1C1C1C] p-12 text-white shadow-2xl overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#8B1E1E]/20 translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
              <Target className="w-10 h-10 text-[#8B1E1E] mb-8" />
              <h3 className="text-2xl font-black text-white uppercase mb-4 tracking-tighter leading-none italic">
                Our <span className="not-italic text-white">Vision.</span>
              </h3>
              <p className="font-light text-base leading-relaxed text-white/60 italic mb-8">
                Menjadi mercusuar budaya batik yang berdaya saing global, dengan tetap menjaga kemurnian dan marwah tradisi nusantara.
              </p>
              <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                <span className="text-[10px] text-white/40 font-black uppercase tracking-[0.4em]">Sekarniti Heritage</span>
                <Sparkles className="text-[#8B1E1E]" size={18} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. MISI STRATEGIS — Clean Horizontal Layout */}
      <section className="py-20 bg-[#1C1C1C] text-white">
        <div className="container mx-auto px-6 md:px-12">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 pb-8 border-b border-white/10"
          >
            <div>
              <span className="text-[#8B1E1E] font-black uppercase tracking-[0.4em] text-[10px] block mb-4">Fundamental</span>
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none">
                Misi <span className="italic font-normal text-white/30">Strategis.</span>
              </h2>
            </div>
            <p className="text-white/40 text-sm font-light max-w-xs leading-relaxed">
              Lima pilar utama yang menjadi fondasi setiap langkah kami dalam melestarikan batik nusantara.
            </p>
          </motion.div>

          {/* Mission List — Horizontal Rows */}
          <div className="space-y-0">
            {misiList.map((misi, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="group flex items-center gap-8 py-6 border-b border-white/5 hover:border-white/20 transition-all duration-500 cursor-default"
              >
                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest w-8 shrink-0 group-hover:text-[#8B1E1E] transition-colors">0{idx + 1}</span>
                <div className="w-px h-8 bg-white/10 shrink-0"></div>
                <h4 className="text-sm md:text-base font-black uppercase tracking-[0.15em] text-white/70 group-hover:text-white transition-colors w-56 shrink-0">{misi.title}</h4>
                <p className="text-white/30 font-light text-sm leading-relaxed group-hover:text-white/50 transition-colors flex-1">{misi.desc}</p>
                <ArrowRight size={14} className="text-white/10 group-hover:text-[#8B1E1E] group-hover:translate-x-1 transition-all shrink-0" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. VALUES OF THE LEGACY */}
      <section className="py-20 md:py-24 bg-white border-t border-gray-100">
        <div className="container mx-auto px-6 md:px-12">

          {/* Compact header row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
          >
            <div>
              <span className="text-[#8B1E1E] font-black uppercase tracking-[0.3em] text-[10px] block mb-3">Principles</span>
              <h2 className="text-3xl md:text-5xl font-black uppercase text-[#1C1C1C] tracking-tighter italic leading-none">
                Nilai <span className="not-italic font-normal text-gray-300">Keabadian.</span>
              </h2>
            </div>
            <p className="text-gray-400 text-sm font-light max-w-xs leading-relaxed">
              Tiga pilar yang menjadi jiwa dari setiap helai batik yang kami hadirkan.
            </p>
          </motion.div>

          {/* Cards — compact horizontal row */}
          <div className="grid md:grid-cols-3 gap-6">
            {nilaiList.map((nilai, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group flex items-start gap-5 p-8 border border-gray-100 hover:border-[#1C1C1C] hover:shadow-lg transition-all duration-500"
              >
                <div className="shrink-0 w-12 h-12 bg-gray-50 flex items-center justify-center group-hover:bg-[#1C1C1C] transition-all duration-500">
                  <nilai.icon className="w-5 h-5 text-[#8B1E1E] group-hover:text-white transition-all duration-500" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-[#1C1C1C] mb-2">{nilai.title}</h3>
                  <p className="text-gray-400 font-light text-sm leading-relaxed">{nilai.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
