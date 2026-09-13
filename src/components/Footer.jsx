import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, MessageCircle, ArrowUpRight, MapPin, Mail } from 'lucide-react';
import logo from "../assets/batiksekarniti.png";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#050505] text-white pt-24 pb-12 relative overflow-hidden border-t border-white/5 print:hidden">
      {/* Refined Background Pattern */}
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none grayscale brightness-200">
        <div className="batik-pattern-overlay w-full h-full scale-125"></div>
      </div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row justify-between gap-20 lg:gap-32 mb-20 md:mb-24">
          
          {/* Brand Identity & Narrative */}
          <div className="max-w-md space-y-10">
            <Link to="/" className="inline-block hover:opacity-80 transition-opacity">
              <img src={logo} alt="Batik Sekarniti" className="h-14 w-auto" />
            </Link>
            <p className="text-lg text-white/40 font-light leading-relaxed italic">
              Memberdayakan jiwa warisan budaya Indonesia melalui keterampilan batik otentik dan kemewahan modern.
            </p>
            <div className="flex items-center gap-4 text-[8px] font-black uppercase tracking-[0.5em] text-[#D4AF37] opacity-40">
              <span>Kemurnian</span>
              <span className="w-1 h-1 rounded-full bg-white/20"></span>
              <span>Warisan</span>
              <span className="w-1 h-1 rounded-full bg-white/20"></span>
              <span>Keanggunan</span>
            </div>
          </div>

          {/* Navigation & Presence Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-16 lg:gap-24">
            {/* The Gallery */}
            <div className="space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]/60">Galeri</h4>
              <nav className="flex flex-col gap-4 text-xs font-bold uppercase tracking-[0.2em] text-white/40">
                <Link to="/shop" className="hover:text-white transition-colors flex items-center gap-2 group">
                  Koleksi <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-all -translate-y-0.5" />
                </Link>
                <Link to="/sejarah" className="hover:text-white transition-colors flex items-center gap-2 group">
                  Sejarah <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-all -translate-y-0.5" />
                </Link>
                <Link to="/filosofi" className="hover:text-white transition-colors flex items-center gap-2 group">
                  Filosofi <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-all -translate-y-0.5" />
                </Link>
              </nav>
            </div>

            {/* Presence */}
            <div className="space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]/60">Media Sosial</h4>
              <div className="flex flex-col gap-4 text-xs font-bold uppercase tracking-[0.2em] text-white/40">
                <a href="#" className="hover:text-white transition-colors">Instagram</a>
                <a href="#" className="hover:text-white transition-colors">Facebook</a>
                <a href="#" className="hover:text-white transition-colors">WhatsApp</a>
              </div>
            </div>

            {/* Archive / Legal */}
            <div className="hidden sm:block space-y-8">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]/60">Arsip</h4>
              <div className="flex flex-col gap-4 text-xs font-bold uppercase tracking-[0.2em] text-white/40">
                <Link to="#" className="hover:text-white transition-colors">Syarat</Link>
                <Link to="#" className="hover:text-white transition-colors">Privasi</Link>
                <Link to="#" className="hover:text-white transition-colors">Pers</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Global Signature Line */}
        <div className="mt-12 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col md:flex-row items-center gap-8 text-[10px] font-medium uppercase tracking-[0.3em] text-white/10 text-center md:text-left">
            <span>&copy; {currentYear} Batik Sekarniti Gallery</span>
            <span className="hidden md:block w-[1px] h-3 bg-white/10"></span>
            <span>Hak Cipta Dilindungi</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 text-white/10 group cursor-pointer hover:text-white transition-colors pb-1">
              <MapPin size={12} strokeWidth={2} />
              <span className="text-[10px] font-bold uppercase tracking-widest italic">Yogyakarta</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-white/10"></span>
            <div className="flex items-center gap-3 text-white/10 group cursor-pointer hover:text-white transition-colors pb-1">
              <Mail size={12} strokeWidth={2} />
              <span className="text-[10px] font-bold uppercase tracking-widest italic">Hubungi Kami</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}