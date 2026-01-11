// src/pages/Cart.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, ShoppingCart, CreditCard, X } from 'lucide-react';
import { useToast } from '../components/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';
import api from '../services/api';

export default function Cart() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  // State untuk confirmation modals
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: 'removeItem', // 'removeItem' | 'clearCart'
    itemId: null,
    title: '',
    message: ''
  });

  useEffect(() => {
    fetchCart();
  }, []);

  const getImageUrl = (foto) => {
    if (!foto) {
      return 'https://via.placeholder.com/150x150/7f1d1d/ffffff?text=Batik';
    }

    if (typeof foto === 'string') {
      if (foto.startsWith('http://') || foto.startsWith('https://')) {
        return foto;
      }
      if (foto.startsWith('/uploads')) {
        return `http://103.175.219.112:3000${foto}`;
      }
      if (foto.includes('uploads')) {
        return `http://103.175.219.112:3000/${foto}`;
      }
      return foto;
    }

    return 'https://via.placeholder.com/150x150/7f1d1d/ffffff?text=Batik';
  };

  const enrichCartItems = async (items) => {
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        if (item.nama && item.harga && item.foto) return item;

        try {
          const res = await api.get('/products');
          const products = Array.isArray(res.data)
            ? res.data
            : res.data.products || [];

          const product = products.find(
            p => String(p.id) === String(item.product_id)
          );

          if (!product) return item;

          return {
            ...item,
            nama: product.nama,
            harga: product.harga,
            foto: product.foto,
          };
        } catch (err) {
          console.error('❌ Enrich failed:', err);
          return item;
        }
      })
    );

    // Gabungkan item yang sama (product_id dan size sama)
    const mergedItems = enrichedItems.reduce((acc, item) => {
      const key = `${item.product_id}-${item.size || 'nosize'}`;
      
      if (acc[key]) {
        // Item sudah ada, tambahkan quantity
        acc[key].quantity += item.quantity;
        // Simpan semua id untuk update nanti
        acc[key].mergedIds = acc[key].mergedIds || [acc[key].id];
        acc[key].mergedIds.push(item.id);
      } else {
        // Item baru
        acc[key] = { ...item };
      }
      
      return acc;
    }, {});

    return Object.values(mergedItems);
  };

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const userId = localStorage.getItem('user_id') || localStorage.getItem('user_email');
      console.log('🔍 Fetching cart for user:', userId);

      const response = await api.get('/cart', {
        params: userId ? { user_id: userId } : {}
      });
      
      console.log('✅ Cart data received:', response.data);
      
      const cartData = Array.isArray(response.data)
        ? response.data
        : response.data.items || [];

      const enrichedData = await enrichCartItems(cartData);
      console.log('✅ Enriched and merged cart data:', enrichedData);
      
      setCartItems(enrichedData);

    } catch (err) {
      console.error('❌ Failed to load cart:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
      setCartItems([]);
      toast.error('Gagal Memuat', 'Tidak dapat memuat data keranjang');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating(true);
    
    // Backup state lama untuk rollback
    const oldCartItems = [...cartItems];
    
    // Optimistic update
    setCartItems(cartItems.map(item => 
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    ));

    try {
      console.log(`🔥 Updating item ${itemId} quantity to ${newQuantity}`);
      
      const item = cartItems.find(i => i.id === itemId);
      
      // Jika item punya mergedIds, update semua item yang digabung
      if (item?.mergedIds && item.mergedIds.length > 1) {
        // Update item pertama dengan quantity baru
        await api.put(`/cart/${item.mergedIds[0]}`, { quantity: newQuantity });
        
        // Hapus item duplikat lainnya
        for (let i = 1; i < item.mergedIds.length; i++) {
          await api.delete(`/cart/${item.mergedIds[i]}`);
        }
      } else {
        // Update normal untuk item tunggal
        await api.put(`/cart/${itemId}`, { quantity: newQuantity });
      }
      
      console.log('✅ Quantity updated successfully');
      toast.success('Berhasil', 'Jumlah produk telah diperbarui');
      
    } catch (err) {
      console.error('❌ Failed to update quantity:', err);
      
      // Rollback ke state lama
      setCartItems(oldCartItems);
      
      toast.error('Gagal', err.response?.data?.error || 'Gagal mengupdate jumlah produk');
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (itemId) => {
    // Tampilkan modal konfirmasi
    setConfirmModal({
      isOpen: true,
      type: 'removeItem',
      itemId: itemId,
      title: 'Hapus Produk?',
      message: 'Apakah Anda yakin ingin menghapus produk ini dari keranjang?'
    });
  };

  const confirmRemoveItem = async () => {
    const itemId = confirmModal.itemId;
    
    setUpdating(true);
    
    // Backup item yang akan dihapus
    const itemToRemove = cartItems.find(item => item.id === itemId);
    
    // Optimistic update - hapus dari UI dulu
    setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
    
    try {
      console.log(`🔥 Attempting to remove item ${itemId}`);
      
      // Jika item punya mergedIds, hapus semua
      if (itemToRemove?.mergedIds && itemToRemove.mergedIds.length > 1) {
        for (const id of itemToRemove.mergedIds) {
          await api.delete(`/cart/${id}`);
        }
      } else {
        await api.delete(`/cart/${itemId}`);
      }
      
      console.log('✅ Item(s) removed successfully');
      toast.success('Berhasil!', 'Produk telah dihapus dari keranjang');
      
    } catch (err) {
      console.error('❌ Failed to remove item:', err);
      
      // Rollback - kembalikan item yang tadi dihapus
      if (itemToRemove) {
        setCartItems(prevItems => {
          return [...prevItems, itemToRemove].sort((a, b) => 
            new Date(b.created_at || 0) - new Date(a.created_at || 0)
          );
        });
      }
      
      toast.error('Gagal!', err.response?.data?.error || 'Gagal menghapus produk dari keranjang');
      
    } finally {
      setUpdating(false);
    }
  };

  const clearCart = async () => {
    // Tampilkan modal konfirmasi
    setConfirmModal({
      isOpen: true,
      type: 'clearCart',
      itemId: null,
      title: 'Kosongkan Keranjang?',
      message: 'Apakah Anda yakin ingin menghapus semua produk dari keranjang?'
    });
  };

  const confirmClearCart = async () => {
    setUpdating(true);
    
    // Backup semua items untuk rollback
    const backupItems = [...cartItems];
    
    // Optimistic update - kosongkan keranjang di UI dulu
    setCartItems([]);
    
    try {
      const userId = localStorage.getItem('user_id') || localStorage.getItem('user_email');

      await api.delete('/cart/clear', {
        params: { user_id: userId }
      });

      console.log('✅ Cart cleared successfully');
      toast.success('Berhasil!', 'Semua produk telah dihapus dari keranjang');
      
    } catch (err) {
      console.error('❌ Failed to clear cart:', err);
      
      // Rollback - kembalikan semua items
      setCartItems(backupItems);
      
      toast.error('Gagal!', err.response?.data?.error || 'Gagal mengosongkan keranjang');
      
    } finally {
      setUpdating(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      const price = parseInt(item.harga || 0);
      const qty = parseInt(item.quantity || 1);
      return sum + (price * qty);
    }, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.warning('Keranjang Kosong', 'Silakan tambahkan produk terlebih dahulu');
      return;
    }
    
    toast.info('Menuju Pembayaran', 'Mengalihkan ke halaman checkout...');
    setTimeout(() => {
      navigate('/checkout', { state: { cartItems } });
    }, 500);
  };

  const handleConfirmAction = () => {
    if (confirmModal.type === 'removeItem') {
      confirmRemoveItem();
    } else if (confirmModal.type === 'clearCart') {
      confirmClearCart();
    }
  };

  const closeModal = () => {
    setConfirmModal({
      isOpen: false,
      type: 'removeItem',
      itemId: null,
      title: '',
      message: ''
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-red-900 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Memuat keranjang...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={closeModal}
        onConfirm={handleConfirmAction}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText="Hapus"
        cancelText="Batal"
        type="danger"
      />

      <div className="max-w-7xl mx-auto px-6 py-12">
        
        <button
          onClick={() => navigate('/shop')}
          className="flex items-center gap-2 text-gray-600 hover:text-red-900 transition mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Lanjut Belanja
        </button>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-900 rounded-full flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Keranjang Belanja</h1>
              <p className="text-gray-600">{cartItems.length} produk</p>
            </div>
          </div>

          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              disabled={updating}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <X className="w-5 h-5" />
              Kosongkan Keranjang
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Keranjang Kosong</h2>
            <p className="text-gray-600 mb-8">Belum ada produk di keranjang Anda</p>
            <button
              onClick={() => navigate('/shop')}
              className="px-8 py-3 bg-red-900 text-white font-bold rounded-xl hover:bg-red-800 transition inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-5 h-5" />
              Mulai Belanja
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => {
                const imageUrl = getImageUrl(item.foto);
                const price = parseInt(item.harga || 0);
                const quantity = parseInt(item.quantity || 1);
                const subtotal = price * quantity;

                return (
                  <div key={item.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
                    <div className="flex gap-6">
                      
                      <div className="flex-shrink-0">
                        <div className="w-32 h-32 bg-gray-100 rounded-xl overflow-hidden">
                          <img
                            src={imageUrl}
                            alt={item.nama || 'Produk'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/150x150/7f1d1d/ffffff?text=Batik';
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1">
                              {item.nama || 'Nama produk tidak tersedia'}
                            </h3>
                            {item.size && (
                              <p className="text-sm text-gray-600">
                                Ukuran: <span className="font-semibold text-red-900">{item.size}</span>
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            disabled={updating}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition disabled:opacity-50"
                            title="Hapus produk"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>

                        <p className="text-2xl font-bold text-red-900 mb-4">
                          Rp {price.toLocaleString('id-ID')}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-2">
                            <button
                              onClick={() => updateQuantity(item.id, quantity - 1)}
                              disabled={quantity <= 1 || updating}
                              className="w-8 h-8 border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-lg font-bold text-gray-900 w-8 text-center">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, quantity + 1)}
                              disabled={updating}
                              className="w-8 h-8 border border-gray-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="text-sm text-gray-600">Subtotal</p>
                            <p className="text-xl font-bold text-gray-900">
                              Rp {subtotal.toLocaleString('id-ID')}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Ringkasan Belanja</h2>
                
                <div className="space-y-3 mb-6 pb-6 border-b">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartItems.length} produk)</span>
                    <span className="font-semibold">Rp {calculateTotal().toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Ongkos Kirim</span>
                    <span className="text-green-600 font-semibold">Dihitung di checkout</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Biaya Admin</span>
                    <span className="text-gray-900 font-semibold">Rp 0</span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-6 pb-6 border-b">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-red-900">
                    Rp {calculateTotal().toLocaleString('id-ID')}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={updating || cartItems.length === 0}
                  className="w-full py-4 bg-red-900 text-white font-bold rounded-xl hover:bg-red-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
                >
                  <CreditCard className="w-5 h-5" />
                  {updating ? 'Memproses...' : 'Lanjut ke Pembayaran'}
                </button>

                <div className="mt-6 space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Pembayaran aman & terpercaya</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Gratis retur 7 hari</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>100% Batik Original</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}