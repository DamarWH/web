import { Link } from 'react-router-dom';
import { ShoppingCart, ShoppingBag } from 'lucide-react';
import { getImageUrl } from '../services/api';

export default function ProductCard({ product }) {
  const imageUrl = getImageUrl(product.foto);
  const isOutOfStock = product.stok <= 0;

  return (
    <Link
      to={isOutOfStock ? '#' : `/product/${product.id}`}
      onClick={(e) => {
        if (isOutOfStock) e.preventDefault();
      }}
      className={`group block w-full bg-transparent transition-all duration-700 ${isOutOfStock ? 'opacity-40 pointer-events-none' : ''}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#E5E5E5] rounded-sm mb-6">
        <img
          src={imageUrl}
          alt={product.nama}
          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-112"
          onError={(e) => {
            e.target.src = 'https://placehold.co/600x800?text=Batik+Sekarniti';
          }}
        />
        
        {/* Quick Add Overlay */}
        {!isOutOfStock && (
           <div className="absolute inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-700">
              <div className="w-full h-full bg-gradient-to-t from-black/40 via-transparent to-transparent absolute inset-0"></div>
              <div className="relative z-10 w-full p-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                 <div className="w-full py-5 bg-white text-[#1C1C1C] text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-4 shadow-2xl">
                    <ShoppingBag size={14} strokeWidth={2.5} /> View Masterpiece
                 </div>
              </div>
           </div>
        )}

        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="px-4 py-2 bg-white/90 text-[10px] font-bold uppercase tracking-widest text-gray-500 border border-gray-100">Sold Out</span>
          </div>
        )}
      </div>

      <div className="space-y-2 px-1">
        <div className="flex flex-col gap-1">
          <h3 className="text-base md:text-lg font-black text-[#1C1C1C] uppercase tracking-tight group-hover:text-[#8B1E1E] transition-colors duration-300 truncate">
            {product.nama}
          </h3>
          <p className="text-xs md:text-sm font-black text-[#8B1E1E]">
            Rp {Number(product.harga).toLocaleString('id-ID')}
          </p>
        </div>

        {/* Heritage Storytelling: Filosofi Motif */}
        <p className="text-[10px] md:text-[11px] text-gray-400 font-light italic leading-tight line-clamp-1">
           {product.philosophy || "Filosofi: Simbol kemuliaan dan kerendahan hati Javanese Heritage."}
        </p>

        <div className="pt-2 flex items-center justify-between">
           <span className="text-[9px] uppercase tracking-widest text-[#D4AF37] font-black border-l-2 border-[#D4AF37] pl-3">
              Limited Edition
           </span>
           <span className="text-[9px] uppercase tracking-[0.2em] text-gray-300 font-bold">
              Stock: {product.stok}
           </span>
        </div>
      </div>
    </Link>
  );
}
