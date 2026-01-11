import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Plus, Save } from 'lucide-react';

const BASE_URL = "http://103.175.219.112:3000";

export default function AddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    nama: '',
    harga: '',
    kategori: '',
    warna: '',
    deskripsi: ''
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const MAX_IMAGES = 5;

  // Sizes
  const [availableSizes] = useState(['S', 'M', 'L', 'XL', 'XXL', 'XXXL']);
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [sizeStock, setSizeStock] = useState({});

  const getToken = () => localStorage.getItem('token') || '';

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    
    if (images.length + files.length > MAX_IMAGES) {
      alert(`Maksimal ${MAX_IMAGES} foto`);
      return;
    }

    setImages([...images, ...files]);

    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const toggleSize = (size) => {
    const newSelected = new Set(selectedSizes);
    if (newSelected.has(size)) {
      newSelected.delete(size);
      const newStock = { ...sizeStock };
      delete newStock[size];
      setSizeStock(newStock);
    } else {
      newSelected.add(size);
      setSizeStock({ ...sizeStock, [size]: 0 });
    }
    setSelectedSizes(newSelected);
  };

  const handleStockChange = (size, value) => {
    setSizeStock({
      ...sizeStock,
      [size]: parseInt(value) || 0
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.nama || !formData.harga || !formData.kategori || !formData.warna || !formData.deskripsi) {
      alert('Harap lengkapi semua field');
      return;
    }

    if (images.length === 0) {
      alert('Minimal 1 foto produk');
      return;
    }

    if (selectedSizes.size === 0) {
      alert('Pilih minimal 1 ukuran');
      return;
    }

    // Check if at least one size has stock > 0
    const hasStock = Object.values(sizeStock).some(stock => stock > 0);
    if (!hasStock) {
      alert('Minimal 1 ukuran harus memiliki stok > 0');
      return;
    }

    setLoading(true);

    try {
      const token = getToken();
      const formDataToSend = new FormData();

      // Add text fields
      formDataToSend.append('nama', formData.nama);
      formDataToSend.append('harga', formData.harga);
      formDataToSend.append('kategori', formData.kategori);
      formDataToSend.append('warna', formData.warna);
      formDataToSend.append('deskripsi', formData.deskripsi);
      formDataToSend.append('size_stock', JSON.stringify(sizeStock));

      // Add images
      images.forEach((image, index) => {
        formDataToSend.append('files', image);
      });

      const response = await fetch(`${BASE_URL}/admin/products`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      });

      if (response.ok) {
        alert('✓ Produk berhasil ditambahkan');
        navigate('/admin/dashboard');
      } else {
        const error = await response.json();
        alert(error.message || 'Gagal menambahkan produk');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tambah Produk Baru</h1>
              <p className="text-sm text-gray-500 mt-1">Lengkapi informasi produk batik Anda</p>
            </div>
          </div>
        </div>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-6 py-8">
        {/* Informasi Produk */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Informasi Produk</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Produk *
              </label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="contoh: Batik Tulis Parang"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Harga (Rp) *
                </label>
                <input
                  type="number"
                  name="harga"
                  value={formData.harga}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="150000"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kategori *
                </label>
                <select
                  name="kategori"
                  value={formData.kategori}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Pilih Kategori</option>
                  <option value="Pakaian">Pakaian</option>
                  <option value="Bahan">Bahan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Warna *
              </label>
              <input
                type="text"
                name="warna"
                value={formData.warna}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="contoh: Biru Navy"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi *
              </label>
              <textarea
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Deskripsi detail produk..."
                required
              />
            </div>
          </div>
        </div>

        {/* Foto Produk */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Foto Produk ({imagePreviews.length}/{MAX_IMAGES})
          </h2>

          {imagePreviews.length < MAX_IMAGES && (
            <label className="block mb-4 cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Klik untuk upload foto</p>
                <p className="text-xs text-gray-400 mt-1">Maksimal {MAX_IMAGES} foto</p>
              </div>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />
            </label>
          )}

          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                  {index === 0 && (
                    <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                      Utama
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ukuran & Stok */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Ukuran & Stok</h2>

          <div className="space-y-3">
            {availableSizes.map(size => (
              <div
                key={size}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-colors ${
                  selectedSizes.has(size)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedSizes.has(size)}
                  onChange={() => toggleSize(size)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div className="w-16 h-16 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center font-bold text-lg">
                  {size}
                </div>
                {selectedSizes.has(size) && (
                  <input
                    type="number"
                    value={sizeStock[size] || 0}
                    onChange={(e) => handleStockChange(size, e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Jumlah stok"
                    min="0"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Simpan Produk</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}