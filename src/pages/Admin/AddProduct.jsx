// src/pages/Admin/AddProduct.jsx
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Plus, Save, Trash2, Images, ImagePlus, CheckCircle, AlertCircle, Package } from 'lucide-react';

import api from'../../services/api';

import { useToast } from '../../components/ToastContext';

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export default function AddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { toast } = useToast();

  const showSnackbar = useCallback((message, success = false) => {
    if (success) toast.success('Berhasil', message);
    else toast.error('Gagal', message);
  }, [toast]);

  // ── Form data ─────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    nama: '',
    harga: '',
    kategori: '',    // null default identik Flutter _selectedCategory = null
    warna: '',
    deskripsi: '',
    link_shopee: ''
  });

  // ── Images ────────────────────────────────────────────────────────
  const [images, setImages] = useState([]);          // List<File> identik Flutter _pickedImageFiles
  const [imagePreviews, setImagePreviews] = useState([]);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const MAX_IMAGES = 5;                               // _maxImages = 5

  // ── Size state — identik Flutter ──────────────────────────────────
  // _availableSizes: XS, S, M, L, XL, XXL, XXXL
  const [selectedSizes, setSelectedSizes] = useState(new Set()); // _selectedSizes
  const [stockControllers, setStockControllers] = useState(  // _stockControllers + _sizeStock
    // initState: semua preset size inisialisasi dengan '0'
    Object.fromEntries(AVAILABLE_SIZES.map(s => [s, '0']))
  );
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [dynamicSizes, setDynamicSizes] = useState([]);


  // ── Total stock — identik Flutter _totalStock getter ─────────────
  const totalStock = [...selectedSizes].reduce((sum, size) => {
    return sum + (parseInt(stockControllers[size] ?? '0') || 0);
  }, 0);

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ── _pickImage + _buildImageSourceOption ──────────────────────────
  // Flutter: check length >= _maxImages → snackbar → return
  const handlePickImage = () => {
    if (images.length >= MAX_IMAGES) {
      showSnackbar(`Maksimal ${MAX_IMAGES} foto yang dapat dipilih`);
      return;
    }
    setShowImagePicker(true);
  };

  // Flutter: for each picked file, if length < _maxImages → add
  const processFiles = (files) => {
    const fileArr = Array.from(files);
    const toAdd = [];
    for (const file of fileArr) {
      if (images.length + toAdd.length < MAX_IMAGES) {
        toAdd.push(file);
      }
    }
    if (toAdd.length === 0) return;
    setImages(prev => [...prev, ...toAdd]);
    toAdd.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreviews(prev => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  // Flutter: _removeImage → _pickedImageFiles.removeAt(index)
  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // ── Checkbox onChange — identik Flutter ───────────────────────────
  // val == true => add; false => remove + reset stok ke '0'
  const toggleSize = (size) => {
    setSelectedSizes(prev => {
      const next = new Set(prev);
      if (next.has(size)) {
        next.delete(size);
        // Flutter: _sizeStock[size] = 0; _stockControllers[size]?.text = '0'
        setStockControllers(c => ({ ...c, [size]: '0' }));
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
      showSnackbar('Ukuran sudah ada');
      return;
    }
    setDynamicSizes(prev => [...prev, size]);
    setSelectedSizes(prev => new Set(prev).add(size));
    setCustomSizeInput('');
  };

  // ── _addProduct — IDENTIK TOTAL DENGAN FLUTTER ────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    const nama = formData.nama.trim();
    const hargaStr = formData.harga.trim();
    const harga = parseInt(hargaStr);
    const kategori = formData.kategori;
    const warna = formData.warna.trim();
    const deskripsi = formData.deskripsi.trim();

    // Flutter: satu kondisi gabungan — nama, harga, kategori, warna, deskripsi,
    // pickedImages, selectedSizes semua dicek sekaligus
    if (
      !nama ||
      !harga ||
      harga <= 0 ||
      !kategori ||
      !warna ||
      !deskripsi ||
      images.length === 0 ||
      selectedSizes.size === 0
    ) {
      showSnackbar('Harap lengkapi semua data dengan benar');
      return;
    }

    // 3NF RELATIONAL SYNC: Construct variants array
    const variants = [];
    selectedSizes.forEach(size => {
      const stock = parseInt(stockControllers[size] ?? '0') || 0;
      variants.push({
        ukuran: size,
        stok: stock,
        harga: harga // Default variant price matches master price
      });
    });

    setLoading(true);
    try {
      const fd = new FormData();

      // Flutter fields — urutan & nama identik — Map to backend 'nama_produk'
      fd.append('nama_produk', nama);
      fd.append('harga', harga.toString());
      fd.append('nama_kategori', kategori);
      fd.append('warna', warna);
      fd.append('deskripsi', deskripsi);
      fd.append('link_shopee', formData.link_shopee.trim());
      fd.append('varian_json', JSON.stringify(variants));
      fd.append('is_active', 'true');

      // Flutter: MultipartFile.fromPath('files', file.path)
      images.forEach((img, i) => fd.append('files', img, `image_${i}.jpg`));

      const response = await api.post('/admin/products', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.status === 200 || response.status === 201) {
        showSnackbar('Produk berhasil ditambahkan!', true);
        setTimeout(() => navigate('/admin/dashboard'), 1200);
      } else {
        const body = response.data || {};
        const msg = body.error ?? body.message ?? 'Gagal menyimpan produk';
        showSnackbar(msg);
      }
    } catch (e) {
      showSnackbar(`Gagal menyimpan: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] relative font-sans w-full overflow-x-hidden">
      {/* AMBIENT BACKGROUND */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#C62828]/5 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-900/5 rounded-full blur-[100px] pointer-events-none z-0"></div>


      {/* Bottom sheet — identik Flutter showModalBottomSheet ──────── */}
      {showImagePicker && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#C62828] bg-opacity-40" onClick={() => setShowImagePicker(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-t-3xl p-6 pb-10" onClick={e => e.stopPropagation()}
          >
            {/* Handle bar — identik Flutter container width:40 height:4 */}
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <p className="text-center text-base font-bold text-gray-900 mb-6">
              Pilih Sumber Gambar
            </p>
            {/* Flutter: Galeri (single) + Multiple — Kamera skip karena web */}
            <div className="flex justify-around gap-3">
              {/* Galeri — ImageSource.gallery (single) */}
              <label className="flex flex-col items-center gap-2 cursor-pointer">
                <div className="w-[90px] h-[90px] bg-gray-100 rounded-2xl border border-gray-200 flex flex-col items-center justify-center gap-1.5 hover:bg-gray-200 transition-colors">
                  <ImagePlus className="w-7 h-7 text-gray-600" />
                  <span className="text-xs font-semibold text-gray-600">Galeri</span>
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={e => {
                  setShowImagePicker(false);
                  processFiles(e.target.files);
                  e.target.value = '';
                }}
                />
              </label>

              {/* Multiple — pickMultiImage */}
              <label className="flex flex-col items-center gap-2 cursor-pointer">
                <div className="w-[90px] h-[90px] bg-gray-100 rounded-2xl border border-gray-200 flex flex-col items-center justify-center gap-1.5 hover:bg-gray-200 transition-colors">
                  <Images className="w-7 h-7 text-gray-600" />
                  <span className="text-xs font-semibold text-gray-600">Multiple</span>
                </div>
                <input type="file" accept="image/*" multiple className="hidden" onChange={e => {
                  setShowImagePicker(false);
                  processFiles(e.target.files);
                  e.target.value = '';
                }}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl shadow-sm sticky top-0 z-40 border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-5">
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => navigate('/admin/dashboard')}
              className="p-3 bg-white border border-gray-200 shadow-sm hover:shadow hover:bg-gray-50 rounded-2xl transition-all active:scale-95 group">
              <ArrowLeft className="w-5 h-5 text-gray-700 group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-black uppercase tracking-widest text-gray-900">Tambah Produk Baru</h1>
              <p className="text-xs md:text-sm text-gray-500 mt-1 font-medium">Lengkapi informasi produk batik Anda</p>
            </div>
          </div>
        </div>
      </header>

      {/* ── Flutter: SingleChildScrollView ── */}
      <form onSubmit={handleSubmit} className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* ── Header Card — identik Flutter _buildPageHeader ── */}
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-3xl p-6 sm:p-8 flex items-center gap-6 shadow-xl relative overflow-hidden border border-gray-700">
          <div className="absolute -right-6 -bottom-6 text-white/5 rotate-12 pointer-events-none">
            <Package className="w-48 h-48" />
          </div>
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 relative z-10">
            <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="relative z-10">
            <p className="text-white text-lg sm:text-xl font-black uppercase tracking-widest">Tambah Produk</p>
            <p className="text-white/60 text-xs sm:text-sm mt-1 font-medium">Isi detail produk baru dengan lengkap</p>
          </div>
        </div>

        {/* ── Informasi Produk — identik Flutter _buildSectionCard ── */}
        <div className="bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-white/50 rounded-3xl p-8">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2 pb-4 border-b border-white/60">
            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">i</span> Informasi Produk
          </h2>
          <div className="space-y-5">
            {/* Nama Produk */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Nama Produk</label>
              <input type="text" name="nama" value={formData.nama} onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all" placeholder="contoh: Batik Tulis Parang" />
            </div>

            {/* Harga */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Harga (Rp)</label>
              <input type="number" name="harga" value={formData.harga} onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all font-mono" placeholder="contoh: 150000" />
            </div>

            {/* Kategori */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Kategori</label>
              <select name="kategori" value={formData.kategori} onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all font-bold">
                <option value="">Pilih Kategori</option>
                <option value="Pakaian">Pakaian</option>
                <option value="Bahan">Bahan</option>
              </select>
            </div>

            {/* Warna */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Warna</label>
              <input type="text" name="warna" value={formData.warna} onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all" placeholder="contoh: Biru Navy" />
            </div>

            {/* Deskripsi */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Deskripsi</label>
              <textarea name="deskripsi" value={formData.deskripsi} onChange={handleInputChange}
                rows="4" className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all resize-none leading-relaxed" placeholder="Deskripsi detail produk..." />
            </div>

            {/* Shopee Link */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Link Shopee</label>
              <input type="text" name="link_shopee" value={formData.link_shopee} onChange={handleInputChange}
                className="w-full px-5 py-4 bg-white/50 border-2 border-white/80 rounded-2xl text-sm text-gray-900 focus:outline-none focus:border-[#C62828] focus:bg-white shadow-sm transition-all" placeholder="contoh: https://shopee.co.id/produk-batik-sekarniti" />
            </div>
          </div>
        </div>

        {/* ── Foto Produk — identik Flutter _buildPhotoSection ── */}
        <div className="bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-white/50 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/60">
            <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs">📷</span> Foto Produk
            </h2>
            <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-[10px] font-black uppercase tracking-widest text-gray-500 shadow-sm">{images.length}/{MAX_IMAGES}</span>
          </div>

          {images.length < MAX_IMAGES && (
            <button type="button" onClick={handlePickImage}
              className="w-full h-32 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-3 bg-white/40 hover:border-[#C62828] hover:bg-red-50/50 transition-all mb-6 group">
              <Upload className="w-8 h-8 text-gray-400 group-hover:text-[#C62828] transition-colors" />
              <p className="text-sm font-bold text-gray-500 group-hover:text-[#C62828] transition-colors">Ketuk untuk tambah foto</p>
            </button>
          )}

          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative aspect-square group rounded-2xl overflow-hidden shadow-sm border border-white">
                  <img src={preview} alt={`Preview ${index + 1}`}
                    className={`w-full h-full object-cover transition-transform group-hover:scale-105 duration-500 ${index === 0 ? 'border-2 border-[#C62828]' : ''}`}
                  />
                  {index === 0 && (
                    <span className="absolute top-2 left-2 bg-[#C62828] text-white text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-widest shadow-md">
                      Utama
                    </span>
                  )}
                  <button type="button" onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-red-600 p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-[#C62828] hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Ukuran & Stok ── */}
        <div className="bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] border border-white/50 rounded-3xl p-8">
          {/* Header */}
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
                <div key={size}
                  className={`flex items-center gap-4 px-4 py-3 rounded-2xl border-2 transition-all shadow-sm ${isSelected
                    ? 'border-[#C62828] bg-red-50/50' : 'border-white/80 bg-white/50 hover:bg-white hover:border-gray-200'}`}
                >
                  <input type="checkbox" checked={isSelected}
                    onChange={() => toggleSize(size)}
                    className="w-5 h-5 rounded text-[#C62828] focus:ring-[#C62828] flex-shrink-0 cursor-pointer" />

                  <div className={`min-w-[60px] px-3 py-1.5 rounded-xl text-center text-xs font-black tracking-widest flex-shrink-0 shadow-sm ${isSelected ? 'bg-[#C62828] text-white border border-red-800' : 'bg-white border border-gray-200 text-gray-700'}`}>
                    {size}
                  </div>

                  {isSelected ? (
                    <input type="number" value={stockControllers[size] ?? '0'}
                      onChange={e => handleStockChange(size, e.target.value)}
                      className="flex-1 px-4 py-2 bg-white border-2 border-white rounded-xl text-sm font-bold font-mono focus:outline-none focus:border-[#C62828] shadow-inner" placeholder="Jumlah stok" min="0" />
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

        {/* ── Save button ── */}
        <div className="pb-10">
          {loading ? (
            <div className="w-full py-5 rounded-2xl flex items-center justify-center bg-gray-900 border border-gray-700">
              <div className="w-6 h-6 border-4 border-gray-700 border-t-[#C62828] rounded-full animate-spin" />
            </div>
          ) : (
            <button type="submit" className="w-full py-5 bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-[0_8px_24px_rgba(198,40,40,0.4)] hover:shadow-[0_12px_32px_rgba(198,40,40,0.5)] transition-all active:scale-95 border border-red-500">
              <Plus className="w-5 h-5" />
              Simpan Produk Baru
            </button>
          )}
        </div>

      </form>
    </div>
  );
}