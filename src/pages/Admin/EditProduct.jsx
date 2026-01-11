// src/pages/Admin/EditProduct.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, X, Save, Loader } from 'lucide-react';

const BASE_URL = "http://103.175.219.112:3000";

const EditProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    nama: '',
    harga: '',
    kategori: '',
    warna: '',
    deskripsi: ''
  });

  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [currentImages, setCurrentImages] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const MAX_IMAGES = 5;

  const [availableSizes] = useState(['S', 'M', 'L', 'XL', 'XXL', 'XXXL']);
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [sizeStock, setSizeStock] = useState({});

  const getToken = () => localStorage.getItem('token') || '';

  useEffect(() => {
    if (id) {
      fetchProductData(id);
    }
  }, [id]);

  const fetchProductData = async (productId) => {
    setInitialLoading(true);
    try {
      const token = getToken();
      console.log('🔍 Fetching product:', productId);
      
      const response = await fetch(`${BASE_URL}/admin/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const product = await response.json();
        console.log('✅ Product data loaded:', product);
        
        setFormData({
          nama: product.nama || '',
          harga: product.harga?.toString() || '',
          kategori: product.kategori || '',
          warna: product.warna || '',
          deskripsi: product.deskripsi || ''
        });

        // Load existing images
        if (product.fotos && Array.isArray(product.fotos)) {
          setCurrentImages(product.fotos);
        } else if (product.foto) {
          setCurrentImages([product.foto]);
        } else if (product.gambar) {
          setCurrentImages([product.gambar]);
        }

        // Load size stock
        const sizeData = product.size_stock || {};
        const newSizeStock = {};
        const newSelectedSizes = new Set();

        availableSizes.forEach(size => {
          const stock = sizeData[size] || sizeData[size.toLowerCase()] || 0;
          const stockValue = typeof stock === 'string' ? parseInt(stock) || 0 : stock;
          
          newSizeStock[size] = stockValue;
          if (stockValue > 0) {
            newSelectedSizes.add(size);
          }
        });

        setSizeStock(newSizeStock);
        setSelectedSizes(newSelectedSizes);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to load product:', errorData);
        alert('Gagal memuat data produk: ' + (errorData.error || errorData.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Error fetching product:', error);
      alert('Terjadi kesalahan saat memuat data: ' + error.message);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNewImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = currentImages.length + newImages.length + files.length;
    
    if (totalImages > MAX_IMAGES) {
      alert(`Maksimal ${MAX_IMAGES} foto`);
      return;
    }

    setNewImages([...newImages, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
    setNewImagePreviews(newImagePreviews.filter((_, i) => i !== index));
  };

  const removeCurrentImage = (index) => {
    const imageToRemove = currentImages[index];
    setImagesToDelete([...imagesToDelete, imageToRemove]);
    setCurrentImages(currentImages.filter((_, i) => i !== index));
  };

  const toggleSize = (size) => {
    const newSelected = new Set(selectedSizes);
    if (newSelected.has(size)) {
      newSelected.delete(size);
      setSizeStock({ ...sizeStock, [size]: 0 });
    } else {
      newSelected.add(size);
      if (!sizeStock[size]) {
        setSizeStock({ ...sizeStock, [size]: 0 });
      }
    }
    setSelectedSizes(newSelected);
  };

  const handleStockChange = (size, value) => {
    setSizeStock({ ...sizeStock, [size]: parseInt(value) || 0 });
  };

  const handleSubmit = () => {
    if (!formData.nama || !formData.harga || !formData.kategori || !formData.warna || !formData.deskripsi) {
      alert('Harap lengkapi semua field');
      return;
    }

    const totalImages = currentImages.length + newImages.length;
    if (totalImages === 0) {
      alert('Minimal 1 foto produk');
      return;
    }

    if (selectedSizes.size === 0) {
      alert('Pilih minimal 1 ukuran');
      return;
    }

    const hasStock = Object.entries(sizeStock).some(([size, stock]) => 
      selectedSizes.has(size) && stock > 0
    );
    if (!hasStock) {
      alert('Minimal 1 ukuran harus memiliki stok > 0');
      return;
    }

    submitUpdate();
  };

  const submitUpdate = async () => {
    setLoading(true);

    try {
      const token = getToken();
      const formDataToSend = new FormData();

      formDataToSend.append('nama', formData.nama);
      formDataToSend.append('harga', formData.harga);
      formDataToSend.append('kategori', formData.kategori);
      formDataToSend.append('warna', formData.warna);
      formDataToSend.append('deskripsi', formData.deskripsi);

      // Only include selected sizes with stock
      const validStock = {};
      selectedSizes.forEach(size => {
        if (sizeStock[size] > 0) {
          validStock[size] = sizeStock[size];
        }
      });
      formDataToSend.append('size_stock', JSON.stringify(validStock));

      // Send current images that weren't deleted
      const remainingImages = currentImages.filter(url => !imagesToDelete.includes(url));
      formDataToSend.append('existing_images', JSON.stringify(remainingImages));
      
      // Send images to be removed
      if (imagesToDelete.length > 0) {
        formDataToSend.append('remove_image_urls', JSON.stringify(imagesToDelete));
      }

      // Add new images
      newImages.forEach((image) => {
        formDataToSend.append('files', image);
      });

      const response = await fetch(`${BASE_URL}/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataToSend
      });

      if (response.ok) {
        alert('✓ Produk berhasil diperbarui');
        navigate('/admin/dashboard');
      } else {
        const error = await response.json().catch(() => ({}));
        alert(error.message || error.error || 'Gagal memperbarui produk');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/dashboard');
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium mb-2">Memuat data produk...</p>
          <p className="text-sm text-gray-400">ID: {id}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Produk</h1>
              <p className="text-sm text-gray-500 mt-1">Perbarui informasi produk batik Anda</p>
            </div>
          </div>
        </div>
      </header>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-6 py-8">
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
              />
            </div>
          </div>
        </div>

        {/* Foto Produk */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Foto Produk ({currentImages.length + newImages.length}/{MAX_IMAGES})
          </h2>

          {currentImages.length + newImages.length < MAX_IMAGES && (
            <label className="block mb-4 cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Klik untuk upload foto baru</p>
                <p className="text-xs text-gray-400 mt-1">Maksimal {MAX_IMAGES} foto total</p>
              </div>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleNewImageSelect}
                className="hidden"
              />
            </label>
          )}

          {(currentImages.length > 0 || newImages.length > 0) && (
            <div className="grid grid-cols-3 gap-4">
              {currentImages.map((url, index) => (
                <div key={`current-${index}`} className="relative group">
                  <img
                    src={url}
                    alt={`Current ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                  {index === 0 && (
                    <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                      Utama
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeCurrentImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {newImagePreviews.map((preview, index) => (
                <div key={`new-${index}`} className="relative group">
                  <img
                    src={preview}
                    alt={`New ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border-2 border-green-300"
                  />
                  <span className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                    Baru
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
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

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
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