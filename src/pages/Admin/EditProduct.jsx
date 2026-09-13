// src/pages/Admin/EditProduct.jsx
import React, { useState, useEffect, useRef } from'react';
import { useNavigate, useParams } from'react-router-dom';
import { ArrowLeft, Upload, X, Save, Loader, Plus, Trash2 } from'lucide-react';
import api, { getImageUrl } from'../../services/api';
import { useToast } from'../../components/ToastContext';



const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

const EditProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();

  // ── Guard: prevent double-fetch in React Strict Mode ──────────────
  const hasFetched = useRef(false);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [formData, setFormData] = useState({
    nama:'',
    harga:'',
    kategori:'',
    warna:'',
    deskripsi:'',
    link_shopee:''});

  const [isActive, setIsActive] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [currentImages, setCurrentImages] = useState([]);   // raw URLs dari DB (mungkin relatif)
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const MAX_IMAGES = 5;

  // ── Size state ────────────────────────────────────────────────────
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [stockControllers, setStockControllers] = useState({});
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [dynamicSizes, setDynamicSizes] = useState([]); // Ukuran tambahan diluar AVAILABLE_SIZES


  // ── Total stock ───────────────────────────────────────────────────
  const totalStock = [...selectedSizes].reduce((sum, size) => {
    return sum + (parseInt(stockControllers[size] ?? '0') || 0);
  }, 0);

  // ── Single fetch, guarded by ref ──────────────────────────────────
  useEffect(() => {
    if (!id) return;
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchProductData(id);
  }, [id]);

  const fetchProductData = async (productId) => {
    setInitialLoading(true);
    try {
      const response = await api.get(`/admin/products/${productId}`);

      console.log('📡 Response status:', response.status);

      if (response.data) {
        const product = response.data.product ?? response.data;
        console.log('✅ Product data:', product);

        setFormData({
          nama: product.nama_produk || product.nama || '',
          harga: product.harga?.toString() || '',
          // FIX: backend returns nama_kategori
          kategori: product.nama_kategori || product.kategori || '',
          warna: product.warna || '',
          deskripsi: product.deskripsi || '',
          link_shopee: product.link_shopee || ''
        });

        setIsActive(product.is_active ?? true);
        setLastUpdatedAt(product.updated_at || null);

        // ── Load existing images ───────────────────────────────────
        // Simpan raw URL dari DB (relatif/absolute), resolveImageUrl
        // dipakai saat render <img src>
        let rawUrls = [];
        if (Array.isArray(product.fotos) && product.fotos.length > 0) {
          rawUrls = product.fotos.filter(Boolean);
        } else if (Array.isArray(product.gambar) && product.gambar.length > 0) {
          rawUrls = product.gambar.filter(Boolean);
        } else if (product.foto && typeof product.foto ==='string') {
          rawUrls = [product.foto];
        } else if (product.gambar && typeof product.gambar ==='string') {
          rawUrls = [product.gambar];
        }

        console.log('📸 Raw image URLs from DB:', rawUrls);
        console.log('📸 Resolved URLs:', rawUrls.map(getImageUrl));
        setCurrentImages(rawUrls);

        // ── Load size stock (3NF RELATIONAL SYNC) ─────────────────
        const variants = product.varian || [];
        const newStockControllers = {};
        const newSelectedSizes = new Set();
        const newCustomSizes = [];

        variants.forEach(v => {
          const size = v.ukuran;
          const stock = Number(v.stok) || 0;
          
          newStockControllers[size] = stock.toString();
          newSelectedSizes.add(size);

          // Jika ukuran tidak ada di PRESET, masukkan ke dynamicSizes
          if (!AVAILABLE_SIZES.includes(size)) {
            newCustomSizes.push(size);
          }
        });

        if (newCustomSizes.length > 0) setDynamicSizes(newCustomSizes);
        setStockControllers(newStockControllers);
        setSelectedSizes(newSelectedSizes);

      }
    } catch (error) {
      console.error('❌ Error fetching product:', error);
      toast.error('Kesalahan Memuat','Terjadi kesalahan saat memuat data:'+ error.message);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ── Image handlers ────────────────────────────────────────────────
  const handleNewImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = currentImages.length + newImages.length + files.length;

    if (totalImages > MAX_IMAGES) {
      toast.warning('Penuh',`Maksimal ${MAX_IMAGES} foto`);
      return;
    }

    setNewImages(prev => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value ='';
  };

  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeCurrentImage = (index) => {
    // Simpan raw URL (seperti di DB) untuk dikirim ke backend
    const imageToRemove = currentImages[index];
    setImagesToDelete(prev => [...prev, imageToRemove]);
    setCurrentImages(prev => prev.filter((_, i) => i !== index));
  };

  // ── Size handlers ─────────────────────────────────────────────────
  const toggleSize = (size) => {
    setSelectedSizes(prev => {
      const next = new Set(prev);
      if (next.has(size)) {
        next.delete(size);
        setStockControllers(c => ({ ...c, [size]:'0'}));
      } else {
        next.add(size);
      }
      return next;
    });
  };

  const handleStockChange = (size, value) => {
    setStockControllers(prev => ({ ...prev, [size]: value }));
  };

  const addCustomSize = () => {
    const size = customSizeInput.trim().toUpperCase();
    if (!size) return;
    if (AVAILABLE_SIZES.includes(size) || dynamicSizes.includes(size)) {
      toast.warning('Duplikat', 'Ukuran sudah ada');
      return;
    }
    setDynamicSizes(prev => [...prev, size]);
    setSelectedSizes(prev => new Set(prev).add(size));
    setCustomSizeInput('');
  };

  // ── Validation & Submit ───────────────────────────────────────────
  const handleSubmit = () => {
    if (!formData.nama || !formData.harga || !formData.kategori || !formData.warna || !formData.deskripsi) {
      toast.warning('Input Tidak Lengkap','Harap lengkapi semua field');
      return;
    }

    const harga = parseInt(formData.harga);
    if (!harga || harga <= 0) {
      toast.warning('Harga Tidak Valid','Harga tidak boleh 0 atau kosong');
      return;
    }

    const totalImages = currentImages.length + newImages.length;
    if (totalImages === 0) {
      toast.warning('Foto Kosong','Minimal 1 foto produk');
      return;
    }

    if (!formData.kategori) {
      toast.warning('Kategori Kosong','Pilih kategori produk');
      return;
    }

    if (formData.kategori ==='Pakaian') {
      if (selectedSizes.size === 0) {
        toast.warning('Ukuran Kosong','Pilih minimal 1 ukuran untuk kategori Pakaian');
        return;
      }

      const hasStock = [...selectedSizes].some(
        size => (parseInt(stockControllers[size] ??'0') || 0) > 0
      );
      if (!hasStock) {
        toast.warning('Stok Kosong','Minimal 1 ukuran harus memiliki stok > 0');
        return;
      }
    }

    submitUpdate();
  };

  const submitUpdate = async () => {
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      formDataToSend.append('nama_produk', formData.nama.trim());
      formDataToSend.append('harga', formData.harga.trim());
      formDataToSend.append('nama_kategori', formData.kategori);
      formDataToSend.append('warna', formData.warna.trim());
      formDataToSend.append('deskripsi', formData.deskripsi.trim());
      formDataToSend.append('link_shopee', formData.link_shopee.trim());
      formDataToSend.append('is_active', isActive.toString());
      if (lastUpdatedAt) formDataToSend.append('last_updated_at', lastUpdatedAt);

      if (formData.kategori ==='Pakaian') {
        const variants = [];
        selectedSizes.forEach(size => {
          const stock = parseInt(stockControllers[size] ?? '0') || 0;
          variants.push({
            ukuran: size,
            stok: stock,
            harga: parseInt(formData.harga) // Default variant price same as master
          });
        });
        formDataToSend.append('varian_json', JSON.stringify(variants));
      }

      // Kirim raw URL (seperti yang ada di DB) — bukan resolved URL
      formDataToSend.append('existing_images', JSON.stringify(currentImages));

      if (imagesToDelete.length > 0) {
        formDataToSend.append('remove_image_urls', JSON.stringify(imagesToDelete));
      }

      newImages.forEach((image) => {
        formDataToSend.append('files', image);
      });

      const response = await api.put(`/admin/products/${id}`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.status === 200) {
        const result = response.data;
        if (result.success) {
          toast.success('Berhasil','✓ Produk berhasil diperbarui');
          navigate('/admin/dashboard');
        } else {
          toast.error('Gagal',result.message || result.error ||'Gagal memperbarui produk');
        }
      } else {
        const error = response.data || {};
        toast.error('Gagal',error.error || error.message ||'Gagal memperbarui produk');
      }
    } catch (error) {
      toast.error('Gagal','Terjadi kesalahan:'+ error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => navigate('/admin/dashboard');

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4"/>
          <p className="text-gray-600 font-medium mb-2">Memuat data produk...</p>
          <p className="text-sm text-gray-400">ID: {id}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] relative font-sans pb-10 w-full overflow-x-hidden">
      {/* AMBIENT BACKGROUND */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#C62828]/5 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-900/5 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl shadow-sm sticky top-0 z-40 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-5">
          <div className="flex items-center gap-5">
            <button
              onClick={handleBack}
              className="p-3 bg-white border border-gray-200 shadow-sm hover:shadow hover:bg-gray-50 rounded-2xl transition-all active:scale-95 group">
              <ArrowLeft className="w-5 h-5 text-gray-700 group-hover:-translate-x-0.5 transition-transform"/>
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-black uppercase tracking-widest text-gray-900">Edit Produk</h1>
              <p className="text-xs md:text-sm text-gray-500 mt-1 font-medium">Perbarui informasi produk batik Anda</p>
            </div>
          </div>
        </div>
      </header>

      {/* Form */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Informasi Produk */}
        <div className="bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-white/50 rounded-3xl p-8">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2 pb-4 border-b border-white/60">
            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">i</span> Informasi Produk
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Nama Produk *</label>
              <input
                type="text"name="nama"value={formData.nama}
                onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all"placeholder="contoh: Batik Tulis Parang"/>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Harga (Rp) *</label>
                <input
                  type="number"name="harga"value={formData.harga}
                  onChange={handleInputChange}
                  className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all font-mono"placeholder="150000"/>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Kategori *</label>
                <select
                  name="kategori"value={formData.kategori}
                  onChange={handleInputChange}
                  className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all font-bold">
                  <option value="">Pilih Kategori</option>
                  <option value="Pakaian">Pakaian</option>
                  <option value="Bahan">Bahan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Warna *</label>
              <input
                type="text"name="warna"value={formData.warna}
                onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all"placeholder="contoh: Biru Navy"/>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Deskripsi *</label>
              <textarea
                name="deskripsi"value={formData.deskripsi}
                onChange={handleInputChange}
                rows="4"className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all resize-none leading-relaxed"placeholder="Deskripsi detail produk..."/>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Link Shopee</label>
              <input
                type="text"name="link_shopee"value={formData.link_shopee}
                onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all"placeholder="contoh: https://shopee.co.id/produk-batik-sekarniti"/>
            </div>

            {/* Status Aktif */}
            <div className="flex items-center justify-between p-5 bg-white/40 border border-white/80 rounded-2xl">
              <div>
                <label className="block text-sm font-black uppercase tracking-widest text-gray-900">Status Produk</label>
                <p className="text-xs font-medium text-gray-500 mt-1">
                  {isActive ?'Aktif — tampil di halaman user':'Nonaktif — disembunyikan dari user'}
                </p>
              </div>
              <button
                type="button"onClick={() => setIsActive(!isActive)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${isActive ?'bg-[#C62828] shadow-inner':'bg-gray-300'}`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isActive ?'translate-x-7':'translate-x-1'}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Foto Produk */}
        <div className="bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-white/50 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/60">
            <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs">📷</span> Foto Produk
            </h2>
            <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-[10px] font-black uppercase tracking-widest text-gray-500 shadow-sm">{currentImages.length + newImages.length}/{MAX_IMAGES}</span>
          </div>

          {currentImages.length + newImages.length < MAX_IMAGES && (
            <label className="block mb-6 cursor-pointer group">
              <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-3 bg-white/40 hover:border-[#C62828] hover:bg-red-50/50 transition-all group-hover:scale-[1.01]">
                <Upload className="w-8 h-8 text-gray-400 group-hover:text-[#C62828] transition-colors"/>
                <p className="text-sm font-bold text-gray-500 group-hover:text-[#C62828] transition-colors">Ketuk untuk tambah foto</p>
                <p className="text-xs text-gray-400">Maksimal {MAX_IMAGES} foto</p>
              </div>
              <input
                type="file"accept="image/*"multiple
                onChange={handleNewImageSelect}
                className="hidden"/>
            </label>
          )}

          {(currentImages.length > 0 || newImages.length > 0) && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* Existing images dari backend */}
              {currentImages.map((rawUrl, index) => {
                const displayUrl = getImageUrl(rawUrl);
                return (
                  <div key={`current-${index}-${rawUrl}`} className="relative group rounded-2xl overflow-hidden shadow-sm border border-white">
                    <img
                      src={displayUrl}
                      alt={`Foto ${index + 1}`}
                      className={`w-full aspect-square object-cover transition-transform group-hover:scale-105 duration-500 ${index === 0 ?'border-2 border-[#C62828]':''}`}
                      onError={(e) => {
                        console.error('❌ Gagal load gambar:', displayUrl);
                        e.target.style.display ='none';
                        const fallback = e.target.parentElement.querySelector('.img-fallback');
                        if (fallback) fallback.style.display ='flex';
                      }}
                    />
                    {/* Fallback tile jika gambar gagal */}
                    <div
                      className="img-fallback w-full aspect-square rounded-2xl border-2 border-dashed border-gray-300 bg-gray-100 flex-col items-center justify-center text-gray-400 text-xs text-center p-2 gap-1"style={{ display:'none'}}
                    >
                      <span className="text-xl">🖼️</span>
                      <span className="font-bold">Gagal memuat</span>
                    </div>
                    {index === 0 && (
                      <span className="absolute top-2 left-2 bg-[#C62828] text-white text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-widest shadow-md">
                        Utama
                      </span>
                    )}
                    <button
                      type="button"onClick={() => removeCurrentImage(index)}
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-red-600 p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-[#C62828] hover:text-white">
                      <X className="w-4 h-4"/>
                    </button>
                  </div>
                );
              })}

              {/* Gambar baru yang dipilih user */}
              {newImagePreviews.map((preview, index) => {
                const globalIndex = currentImages.length + index;
                return (
                  <div key={`new-${index}`} className="relative group rounded-2xl overflow-hidden shadow-sm border border-white">
                    <img
                      src={preview}
                      alt={`Baru ${index + 1}`}
                      className={`w-full aspect-square object-cover transition-transform group-hover:scale-105 duration-500 ${globalIndex === 0 ?'border-2 border-[#C62828]':'border-2 border-green-500'}`}
                    />
                    {globalIndex === 0 ? (
                      <span className="absolute top-2 left-2 bg-[#C62828] text-white text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-widest shadow-md">
                        Utama
                      </span>
                    ) : (
                      <span className="absolute top-2 left-2 bg-green-500 text-white text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-widest shadow-md">
                        Baru
                      </span>
                    )}
                    <button
                      type="button"onClick={() => removeNewImage(index)}
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-red-600 p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-[#C62828] hover:text-white">
                      <X className="w-4 h-4"/>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ukuran & Stok — HANYA untuk Pakaian */}
        {formData.kategori ==='Pakaian'&& (
          <div className="bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-white/50 rounded-3xl p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/60">
              <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs">📏</span> Pilih Ukuran & Stok
              </h2>
              <span className="px-4 py-1.5 bg-gray-900 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                Total: {totalStock}
              </span>
            </div>

            {/* Size rows */}
            <div className="space-y-3">
              {[...AVAILABLE_SIZES, ...dynamicSizes].map(size => {
                const isSelected = selectedSizes.has(size);

                return (
                  <div
                    key={size}
                    className={`flex items-center gap-4 px-4 py-3 rounded-2xl border-2 transition-all shadow-sm ${isSelected
 ?'border-[#C62828] bg-red-50/50':'border-white/80 bg-white/50 hover:bg-white hover:border-gray-200'}`}
                  >
                    <input
                      type="checkbox"checked={isSelected}
                      onChange={() => toggleSize(size)}
                      className="w-5 h-5 rounded text-[#C62828] focus:ring-[#C62828] flex-shrink-0 cursor-pointer"/>
                    <div
                      className={`min-w-[60px] px-3 py-1.5 rounded-xl text-center text-xs font-black tracking-widest flex-shrink-0 shadow-sm ${isSelected ?'bg-[#C62828] text-white border border-red-800':'bg-white border border-gray-200 text-gray-700'}`}
                    >
                      {size}
                    </div>
                    {isSelected ? (
                      <input
                        type="number"value={stockControllers[size] ?? '0'}
                        onChange={(e) => handleStockChange(size, e.target.value)}
                        className="flex-1 px-4 py-2 bg-white border-2 border-white rounded-xl text-sm font-bold font-mono focus:outline-none focus:border-[#C62828] shadow-inner"placeholder="Jumlah stok"min="0"/>
                    ) : (
                      <span className="flex-1 text-xs font-bold uppercase tracking-widest text-gray-400">Tidak dipilih</span>
                    )}
                    {dynamicSizes.includes(size) && (
                       <button 
                         type="button" 
                         onClick={() => {
                           setDynamicSizes(prev => prev.filter(s => s !== size));
                           setSelectedSizes(prev => {
                             const next = new Set(prev);
                             next.delete(size);
                             return next;
                           });
                         }}
                         className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Tambah Custom Size */}
            <div className="mt-6 pt-6 border-t border-white/60">
               <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Tambah Ukuran Lain (Contoh: 4L, 5XL atau FREESIZE)</label>
               <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={customSizeInput}
                    onChange={(e) => setCustomSizeInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCustomSize()}
                    className="flex-1 px-5 py-3 bg-white/50 border-2 border-white/80 rounded-xl text-sm focus:outline-none focus:border-[#C62828] transition-all"
                    placeholder="Masukkan nama ukuran..."
                  />
                  <button 
                    type="button"
                    onClick={addCustomSize}
                    className="px-6 py-3 bg-gray-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#C62828] transition-all active:scale-95"
                  >
                    Tambah
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button
            type="button"onClick={handleBack}
            className="flex-1 px-6 py-4 bg-white/70 backdrop-blur-md border-2 border-white/80 shadow-sm text-gray-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all active:scale-95">
            Batal
          </button>
          <button
            type="button"onClick={handleSubmit}
            disabled={loading}
            className="flex-[2] px-6 py-4 bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-[0_12px_32px_rgba(198,40,40,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 border border-red-500 active:scale-95">
            {loading ? (
              <>
                <div className="w-5 h-5 border-[3px] border-white/30 border-t-white rounded-full animate-spin"/>
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5"/>
                <span>Simpan Perubahan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;