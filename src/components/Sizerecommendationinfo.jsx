import { Link } from 'react-router-dom';
import { Sparkles, Ruler, Scale, Target, Cpu, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SizeRecommendationInfo() {
  const protocolSteps = [
    { icon: <Target size={20} />, title: "Collection Selection", desc: "Pilih mahakarya batik dari galeri terkurasi kami." },
    { icon: <Cpu size={20} />, title: "Neural Activation", desc: "Aktifkan protokol pengukuran cerdas kami." },
    { icon: <Ruler size={20} />, title: "Physical Analysis", desc: "Masukkan dimensi fisik Anda dengan presisi." },
    { icon: <Scale size={20} />, title: "Pattern Synthesis", desc: "Algoritma kami menghitung ukuran yang sempurna." },
    { icon: <ShieldCheck size={20} />, title: "Masterpiece Delivery", desc: "Terima produk Anda dengan kepercayaan diri penuh." }
  ];

  return (
    <section className="py-24 md:py-40 bg-[#0A0A0A] relative overflow-hidden">
      {/* Precision Grid Background - Slightly more visible */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#D4AF37 0.8px, transparent 0.8px)', backgroundSize: '60px 60px' }}></div>
      <div className="absolute top-0 right-0 w-full h-full batik-parang opacity-[0.02] pointer-events-none"></div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        
        {/* 1. HEADER - CLEAN & READABLE */}
        <div className="max-w-7xl mx-auto mb-24 md:mb-32">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 lg:gap-32">
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-6"
              >
                <div className="w-12 h-[1px] bg-[#D4AF37]"></div>
                <span className="text-[#D4AF37] font-black uppercase tracking-[0.6em] text-xs">Precision Engineering</span>
              </motion.div>
              
              <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-5xl md:text-6xl xl:text-7xl font-black text-white uppercase leading-[0.9] tracking-tighter"
              >
                A Perfect <br />
                <span className="text-white/20 italic">Blueprint.</span>
              </motion.h2>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="max-w-md lg:mb-2"
            >
              <p className="text-sm md:text-lg text-white/80 font-light italic leading-relaxed border-l-2 border-[#8B1E1E] pl-8">
                Sistem rekomendasi pintar kami memastikan setiap helai mahakarya Batik Sekarniti memeluk tubuh dengan kesempurnaan yang tak ternilai, menggabungkan tradisi dengan akurasi digital.
              </p>
            </motion.div>
          </div>
        </div>

        {/* 2. DYNAMIC ARCHITECTURAL GRID */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-24 items-center">
          
          {/* Left: Visible Silhouette Diagram */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="aspect-square bg-white/[0.03] border border-white/10 relative flex items-center justify-center overflow-hidden shadow-2xl"
            >
              {/* Technical Drawing Background */}
              <div className="absolute inset-0 opacity-10" 
                   style={{ backgroundImage: 'linear-gradient(rgba(212,175,55,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.1) 1px, transparent 1px)', backgroundSize: '100% 10%' }}></div>
              
              <div className="absolute top-8 right-8 text-[#D4AF37] opacity-40">
                <span className="text-4xl font-black italic tracking-tighter">PROTOCOL.v2</span>
              </div>

              <div className="relative flex items-center justify-center h-full w-full py-20">
                {/* Redesigned Silhouette - Solid Glass Styling */}
                <div className="relative z-10 flex flex-col items-center">
                   {/* Head - more visible */}
                   <div className="w-20 h-20 rounded-full bg-white/10 border-2 border-white/30 mb-4 backdrop-blur-md"></div>
                   {/* Torso - more visible */}
                   <div className="w-36 h-48 bg-white/5 border-2 border-white/20 relative rounded-t-[3rem] backdrop-blur-sm">
                      <div className="absolute top-1/2 left-0 w-full h-[2px] bg-[#D4AF37]/60"></div>
                      <div className="absolute top-1/2 -left-16 text-[10px] font-black tracking-widest text-[#D4AF37] bg-[#0A0A0A] px-2 border border-[#D4AF37]/20">CHEST_LINE</div>
                   </div>
                   {/* Lower - more visible */}
                   <div className="flex gap-3">
                      <div className="w-16 h-44 bg-white/[0.03] border-x-2 border-b-2 border-white/10 rounded-b-2xl"></div>
                      <div className="w-16 h-44 bg-white/[0.03] border-x-2 border-b-2 border-white/10 rounded-b-2xl"></div>
                   </div>

                   {/* Main Measurement Axis */}
                   <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-[#8B1E1E]/40 to-transparent"></div>
                </div>

                {/* Clearer Metrics */}
                <div className="absolute bottom-10 left-10 right-10 flex justify-between items-center">
                   <div className="flex items-center gap-4 group">
                      <div className="w-10 h-2 bg-[#8B1E1E]"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8B1E1E]">Height Index</span>
                        <span className="text-[8px] text-white/30">STATUE.REF</span>
                      </div>
                   </div>
                   <div className="flex items-center gap-4 group">
                      <div className="flex flex-col text-right">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4AF37]">Mass Ratio</span>
                        <span className="text-[8px] text-white/30">DENSITY.VAL</span>
                      </div>
                      <div className="w-10 h-2 bg-[#D4AF37]"></div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right: Scientific Protocol Specs - Legible Pass */}
          <div className="lg:col-span-6 flex flex-col justify-center h-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {protocolSteps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/[0.03] border border-white/10 p-8 space-y-6 group hover:bg-white/[0.06] hover:border-[#D4AF37]/30 transition-all duration-500"
                >
                  <div className="flex justify-between items-start">
                    <div className="text-[#D4AF37] group-hover:scale-110 transition-transform">
                      {step.icon}
                    </div>
                    <span className="text-xl font-black text-white/10 group-hover:text-[#D4AF37]/20 transition-colors italic">0{i + 1}</span>
                  </div>
                  <div className="space-y-3">
                    <h5 className="text-sm font-black uppercase tracking-[0.1em] text-white group-hover:text-[#D4AF37] transition-colors">{step.title}</h5>
                    <p className="text-xs text-white/60 font-light leading-relaxed group-hover:text-white/90 transition-colors">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
              
              {/* CTA Entrance Card - Compact & Clear */}
              <div className="md:col-span-1 bg-[#1C1C1C] border border-[#D4AF37]/20 p-8 flex flex-col justify-between relative overflow-hidden group/btn hover:bg-[#8B1E1E] transition-all duration-700">
                <Link to="/shop" className="relative z-10 w-full h-full flex flex-col justify-between gap-8">
                  <div className="space-y-2">
                    <span className="block text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37] group-hover/btn:text-white">Start Protocol</span>
                    <h6 className="text-base font-black uppercase text-white leading-tight">Access Digital Gallery</h6>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center bg-white/5 transition-all group-hover/btn:scale-110 group-hover/btn:bg-white/20">
                      <Target size={16} className="text-[#D4AF37] group-hover/btn:text-white" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] group-hover/btn:text-white">Begin Session</span>
                  </div>
                </Link>
                {/* Decorative Pattern overlay */}
                <div className="absolute inset-0 batik-parang opacity-[0.03] pointer-events-none"></div>
              </div>
            </div>

            {/* Bottom Insight - Larger */}
            <div className="pt-12 hidden lg:block">
               <div className="flex items-center gap-8 opacity-40">
                  <span className="text-[9px] font-black uppercase tracking-[0.8em] text-[#D4AF37] whitespace-nowrap">Algorithm Precision v2.0.4</span>
                  <div className="flex-1 h-[0.5px] bg-[#D4AF37]"></div>
                  <Cpu size={12} className="text-[#D4AF37]" strokeWidth={1} />
               </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
