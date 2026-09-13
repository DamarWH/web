// src/pages/Admin/ProductsManagement.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Edit2, Trash2, Package, AlertCircle, Loader2 } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useToast } from '../../components/ToastContext';

const formatPrice = (price) => {
  return (price ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const calculateTotalStock = (varian) => {
  if (!Array.isArray(varian)) return 0;
  return varian.reduce((total, v) => total + (Number(v.stok) || 0), 0);
};

const ConfirmDialog = ({ title, message, confirmLabel, danger, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-[#FDFBF7] rounded-[2rem] max-w-sm w-full p-8 shadow-2xl border border-white/50 transform transition-all scale-100">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-6 shadow-inner ${danger ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
        {danger ? <AlertCircle className="w-7 h-7" /> : <Package className="w-7 h-7" />}
      </div>
      <h3 className="text-xl font-black text-gray-900 mb-3 uppercase tracking-widest">{title}</h3>
      <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed whitespace-pre-line">{message}</p>
      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 px-4 py-3 border-2 border-gray-200 bg-white/50 text-gray-700 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white transition-all">
          Batal
        </button>
        <button onClick={onConfirm}
          className={`flex-1 px-4 py-3 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg ${danger ? 'bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 hover:shadow-red-500/30' : 'bg-gradient-to-r from-green-600 to-green-700 hover:to-green-800 hover:shadow-green-500/30'}`}>
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

const ProductImage = ({ product }) => {
  const [imgError, setImgError] = useState(false);
  const imageUrl = getImageUrl(product?.foto);

  if (!imageUrl || imgError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-2xl border border-gray-100">
        <Package className="w-12 h-12 text-gray-300" />
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={product?.nama || 'Produk'}
      className="w-full h-full object-cover rounded-2xl"
      onError={() => setImgError(true)}
    />
  );
};

const ProductsManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/products');
      if (response.data) {
        // Backend maps to response.data.data
        const data = response.data.data || response.data;
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Koneksi Gagal', 'Tidak dapat mengambil data produk.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = (id, name) => {
    setConfirm({
      title: 'Hapus Produk',
      message: `Apakah Anda yakin ingin menghapus produk:\n"${name}"?`,
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        try {
          const response = await api.delete(`/admin/products/${id}`);
          if (response.status === 200 || response.status === 204) {
            toast.success('Berhasil', 'Produk berhasil dihapus');
            fetchProducts();
          }
        } catch (error) {
          console.error('Error deleting product:', error);
          toast.error('Gagal', 'Gagal menghapus produk');
        }
      }
    });
  };

  const filteredProducts = (Array.isArray(products) ? products : []).filter(product =>
    product?.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product?.kategori?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-white shadow-sm border border-gray-100 rounded-3xl p-6 md:p-8">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-wide">Manajemen Produk</h2>
          <p className="text-gray-500 font-medium text-xs md:text-sm">Total {products.length} koleksi batik aktif</p>
        </div>
        <button
          onClick={() => navigate('/admin/products/add')}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#1A1A1A] text-white px-8 py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-[#8B1E1E] transition-all shadow-lg active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white shadow-sm border border-gray-100 rounded-3xl p-4 md:p-6">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-300 group-focus-within:text-[#8B1E1E] w-5 h-5 transition-colors" />
          <input
            type="text"
            placeholder="Cari koleksi berdasarkan nama atau kategori..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-5 py-4 bg-gray-50/50 border border-transparent focus:border-[#8B1E1E]/20 focus:bg-white focus:outline-none rounded-2xl transition-all text-sm font-medium"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-6">
          <div className="relative w-16 h-16">
            <Loader2 className="w-16 h-16 text-[#8B1E1E] animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Package className="w-6 h-6 text-gray-300" />
            </div>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 animate-pulse">Menghubungkan ke Server...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const totalStok = calculateTotalStock(product?.varian);
            return (
              <div key={product?.id || Math.random()} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:border-[#8B1E1E]/10 transition-all group flex flex-col">
                <div className="relative h-56 bg-gray-50 p-3 overflow-hidden">
                  <ProductImage product={product} />
                  <div className="absolute top-5 right-5 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-gray-800 shadow-sm border border-white">
                    {product?.kategori || 'Tanpa Kategori'}
                  </div>
                </div>

                <div className="p-7 flex flex-col flex-1">
                  <h3 className="font-black text-lg text-[#1A1A1A] mb-2 line-clamp-2 uppercase tracking-wide group-hover:text-[#8B1E1E] transition-colors">
                    {product?.nama}
                  </h3>
                  <p className="text-gray-400 text-xs mb-6 line-clamp-2 font-medium leading-relaxed">
                    {product?.deskripsi || 'Tidak ada deskripsi tersedia untuk produk ini.'}
                  </p>

                  <div className="mt-auto space-y-6">
                    <div className="flex items-center justify-between bg-gray-50/80 p-5 rounded-2xl">
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Harga Koleksi</p>
                        <p className="text-lg font-black text-[#8B1E1E]">Rp {formatPrice(product?.harga)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Total Unit</p>
                        <p className={`text-lg font-black ${totalStok > 5 ? 'text-green-600' : totalStok > 0 ? 'text-orange-500' : 'text-red-500'}`}>
                          {totalStok}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => navigate(`/admin/products/edit/${product.id}`)}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#F5F5F5] text-[#1A1A1A] px-4 py-4 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white transition-all shadow-sm"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit Koleksi</span>
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id, product.nama)}
                        className="flex items-center justify-center p-4 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm group/del"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <div className="text-center py-24 bg-white border border-gray-100 rounded-3xl animate-in zoom-in duration-500">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
            <Package className="w-10 h-10 text-gray-200" />
          </div>
          <h3 className="text-lg font-black text-[#1A1A1A] mb-2 uppercase tracking-widest">Katalog Kosong</h3>
          <p className="text-gray-400 font-medium text-sm">Tidak ditemukan produk yang sesuai dengan pencarian Anda.</p>
        </div>
      )}
    </div>
  );
};

export default ProductsManagement;