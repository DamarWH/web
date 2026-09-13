import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Lock, ChevronRight, Truck, Plus, CheckCircle, Loader } from 'lucide-react';
import { cartService, addressService, orderService, getImageUrl } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../components/ToastContext';

export default function Checkout() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [metode, setMetode] = useState('Transfer Bank BCA');

  const SHIPPING_COST = 50000;

  const [newAddress, setNewAddress] = useState({
    nama_lengkap: '', nomor_telepon: '', alamat_lengkap: '',
    kota: '', kode_pos: '', is_utama: false
  });

  useEffect(() => {
    loadData();
    window.scrollTo(0, 0);
  }, []);

  const loadData = async () => {
    try {
      const [cartRes, addrRes] = await Promise.all([
        cartService.get(),
        addressService.getAll(),
      ]);

      const items = Array.isArray(cartRes.data) ? cartRes.data : [];
      if (items.length === 0) { navigate('/cart'); return; }
      setCartItems(items);

      // ✅ Validasi stok final sebelum lanjut ke pembayaran
      const hasOutOfStock = items.some(item => (parseInt(item.quantity || item.kuantitas) || 1) > (Number(item.stock_tersedia) || 0));
      if (hasOutOfStock) {
        toast.warning('Stok Berubah', 'Beberapa item di keranjang Anda melebihi stok tersedia. Silakan tinjau kembali.');
        navigate('/cart');
        return;
      }

      const addrs = addrRes.data?.addresses || addrRes.data || [];
      setAddresses(addrs);
      const utama = addrs.find(a => a.is_utama);
      if (utama) setSelectedAddressId(utama.id);
      else if (addrs.length > 0) setSelectedAddressId(addrs[0].id);
    } catch (err) {
      console.error('Failed to load checkout data:', err);
      toast.error('Error', 'Gagal memuat data. Silakan login kembali.');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = () =>
    cartItems.reduce((sum, item) => sum + (Number(item.harga) * Number(item.quantity || item.kuantitas || 1)), 0);
  const calculateTotal = () => calculateSubtotal() + SHIPPING_COST;

  const handleAddAddress = async () => {
    if (!newAddress.nama_lengkap || !newAddress.alamat_lengkap || !newAddress.kota) {
      toast.warning('Data Tidak Lengkap', 'Mohon isi nama, alamat, dan kota.');
      return;
    }
    try {
      const res = await addressService.add(newAddress);
      const saved = res.data?.address || res.data;
      setAddresses(prev => [...prev, saved]);
      setSelectedAddressId(saved.id);
      setShowAddAddress(false);
      setNewAddress({ nama_lengkap: '', nomor_telepon: '', alamat_lengkap: '', kota: '', kode_pos: '', is_utama: false });
      toast.success('Berhasil', 'Alamat baru ditambahkan!');
    } catch (err) {
      toast.error('Gagal', 'Gagal menyimpan alamat.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAddressId) {
      toast.warning('Pilih Alamat', 'Mohon pilih atau tambahkan alamat pengiriman.');
      return;
    }
    // Set utama if not yet
    const selected = addresses.find(a => a.id === selectedAddressId);
    if (selected && !selected.is_utama) {
      try { await addressService.setUtama(selectedAddressId); } catch (_) {}
    }
    // Navigate to payment with just the method; the actual order is created AFTER proof upload
    navigate('/payment', {
      state: {
        totalAmount: calculateTotal(),
        shippingCost: SHIPPING_COST,
        cartItems: cartItems,
        metode_pembayaran: metode,
        selectedAddressId,
      }
    });
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF]">
      <div className="flex flex-col items-center gap-6">
        <div className="w-12 h-12 border border-[#8B1E1E] border-t-transparent animate-spin rounded-full"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-400">Menyiapkan Jalur Aman</p>
      </div>
    </div>
  );

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#8B1E1E] outline-none transition-all text-sm font-medium text-[#1C1C1C] rounded";

  return (
    <div className="min-h-screen bg-[#FFFFFF] selection:bg-[#8B1E1E]/10 pt-32 pb-40">
      <div className="container mx-auto px-6 max-w-7xl">

        <header className="mb-20 flex flex-col md:flex-row justify-between items-end gap-10">
          <div>
            <Link to="/cart" className="inline-flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 hover:text-[#8B1E1E] transition-colors mb-12">
              <ArrowLeft size={14} /> Kembali ke Keranjang
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold text-[#1C1C1C] uppercase tracking-tight leading-none">
              Pengiriman <br /><span className="text-[#8B1E1E]">&amp; Logistik.</span>
            </h1>
          </div>
          <div className="flex items-center gap-6 px-8 py-4 bg-white border border-[#E5E5E5] shadow-sm">
            <Lock className="text-[#8B1E1E]" size={14} />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">Transaksi Terenkripsi</span>
          </div>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-12 gap-20 items-start">

            {/* 1. ADDRESS SELECTION */}
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-7 space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">01. Alamat Pengiriman</h2>

              {addresses.length === 0 && !showAddAddress && (
                <div className="p-8 border border-dashed border-gray-300 rounded text-center text-gray-400 text-sm">
                  Belum ada alamat tersimpan. Tambahkan alamat baru.
                </div>
              )}

              {addresses.map(addr => (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className={`p-6 border-2 rounded cursor-pointer transition-all duration-300 ${selectedAddressId === addr.id ? 'border-[#8B1E1E] bg-red-50' : 'border-gray-200 hover:border-gray-400'}`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-1 transition-colors ${selectedAddressId === addr.id ? 'border-[#8B1E1E] bg-[#8B1E1E]' : 'border-gray-300'}`}></div>
                    <div>
                      <p className="font-black text-sm text-[#1C1C1C]">{addr.nama_lengkap} {addr.is_utama ? <span className="text-[10px] text-[#8B1E1E] font-normal ml-2">[Utama]</span> : ''}</p>
                      <p className="text-sm text-gray-500 mt-1">{addr.nomor_telepon}</p>
                      <p className="text-sm text-gray-500">{addr.alamat_lengkap}, {addr.kota} {addr.kode_pos}</p>
                    </div>
                  </div>
                </div>
              ))}

              <button type="button" onClick={() => setShowAddAddress(!showAddAddress)}
                className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-[#8B1E1E] hover:underline">
                <Plus size={14} /> Tambah Alamat Baru
              </button>

              <AnimatePresence>
                {showAddAddress && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden border border-gray-200 rounded p-6 space-y-4">
                    <input className={inputClass} placeholder="Nama Lengkap Penerima" value={newAddress.nama_lengkap} onChange={e => setNewAddress(p => ({ ...p, nama_lengkap: e.target.value }))} />
                    <input className={inputClass} placeholder="Nomor Telepon" value={newAddress.nomor_telepon} onChange={e => setNewAddress(p => ({ ...p, nomor_telepon: e.target.value }))} />
                    <textarea className={inputClass} rows={2} placeholder="Alamat Lengkap" value={newAddress.alamat_lengkap} onChange={e => setNewAddress(p => ({ ...p, alamat_lengkap: e.target.value }))} />
                    <div className="grid grid-cols-2 gap-4">
                      <input className={inputClass} placeholder="Kota" value={newAddress.kota} onChange={e => setNewAddress(p => ({ ...p, kota: e.target.value }))} />
                      <input className={inputClass} placeholder="Kode Pos" value={newAddress.kode_pos} onChange={e => setNewAddress(p => ({ ...p, kode_pos: e.target.value }))} maxLength={5} />
                    </div>
                    <button type="button" onClick={handleAddAddress}
                      className="w-full py-3 bg-[#1C1C1C] text-white text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#8B1E1E] transition-colors">
                      Simpan Alamat
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <h2 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] pt-8">02. Metode Pembayaran</h2>
              <select value={metode} onChange={e => setMetode(e.target.value)} className={inputClass}>
                <option>Transfer Bank</option>
              </select>
            </motion.div>

            {/* 2. ORDER SIDEBAR */}
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-5 sticky top-28">
              <div className="bg-[#1C1C1C] p-12 lg:p-16 shadow-2xl relative overflow-hidden text-white">
                <div className="absolute top-0 left-0 w-full h-[6px] bg-[#D4AF37]"></div>
                <h3 className="text-xl font-black uppercase tracking-tighter italic mb-12 border-b border-white/10 pb-8">Tinjauan <span className="opacity-40">Pesanan.</span></h3>
                <div className="space-y-10 mb-16 max-h-[40vh] overflow-y-auto no-scrollbar pr-4">
                  {cartItems.map((item, idx) => (
                    <div key={idx} className="flex gap-8 group">
                      <div className="w-20 h-28 bg-[#2C2C2C] flex-shrink-0">
                        <img src={getImageUrl(item.foto)} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="flex-1 py-2 flex flex-col justify-between">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em]">{item.nama}</p>
                        <div className="space-y-2">
                          <p className="text-[8px] text-gray-500 uppercase tracking-widest">SIZE: {item.size || '-'} | QTY: {item.quantity || item.kuantitas}</p>
                          <p className="text-sm font-light italic">Rp {Number(item.harga).toLocaleString('id-ID')}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-6 mb-16 pt-10 border-t border-white/10">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">
                    <span>Harga Produk</span>
                    <span className="text-white">Rp {calculateSubtotal().toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">
                    <span>Biaya Pengiriman</span>
                    <span className="text-white">Rp {SHIPPING_COST.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between items-end pt-10 border-t border-dashed border-white/20">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37]">Total Akhir</span>
                    <span className="text-4xl font-black text-white tracking-tighter">Rp {calculateTotal().toLocaleString('id-ID')}</span>
                  </div>
                </div>
                <button type="submit" disabled={processing || !selectedAddressId}
                  className="w-full py-6 bg-[#C62828] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#B71C1C] disabled:opacity-40 transition-all duration-500 flex items-center justify-center gap-4 rounded-xl shadow-lg shadow-red-100">
                  {processing ? <><div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></div> Memproses...</> : <>Bayar Sekarang <ChevronRight size={14} /></>}
                </button>
              </div>
              <div className="mt-12 flex items-center justify-center gap-8 text-gray-400">
                <Truck size={16} />
                <p className="text-[8px] font-black uppercase tracking-widest">Jaminan Pengemasan Standar Galeri</p>
              </div>
            </motion.div>
          </div>
        </form>
      </div>
    </div>
  );
}