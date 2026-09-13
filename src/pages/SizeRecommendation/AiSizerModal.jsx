import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Camera, UploadCloud, ArrowLeft, Lock, CheckCircle2, Edit3, Image as ImageIcon, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { getSecureUrl } from '../../services/api';

const AiSizerModal = ({ isOpen, onClose, onSuccess }) => {
    // Flows: 'selection' -> 'manual' | 'disclaimer_photo' -> 'camera' | 'upload' -> 'error' | 'result'
    const [view, setView] = useState('selection');

    // Base inputs (for manual mode or camera fallback)
    const [formData, setFormData] = useState({ height: '', weight: '', age: '' });

    // Core States
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Camera
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    // Upload States
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    // Final Result State
    const [scanResult, setScanResult] = useState(null);

    useEffect(() => {
        if (!isOpen) {
            stopCamera();
            resetFlow();
        }
        return () => {
            stopCamera();
        };
    }, [isOpen]);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const resetFlow = () => {
        setView('selection');
        setFormData({ height: '', weight: '', age: '' });
        setError(null);
        setSelectedFile(null);
        setPreviewUrl(null);
        setScanResult(null);
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // --- MANUAL FLOW ---
    const handleManualSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        const h = parseInt(formData.height);
        const w = parseInt(formData.weight);
        const a = parseInt(formData.age);

        if (!h || !w || !a || h < 100 || h > 250 || w < 30 || w > 200 || a < 10 || a > 100) {
            setError('Input tidak valid. Tinggi: 100-250cm, Berat: 30-200kg, Umur: 10-100 tahun.');
            setIsLoading(false);
            return;
        }

        try {
            const endpoint = getSecureUrl('http://localhost:5001/predict-manual');
            const response = await axios.post(endpoint, {
                weight: w, age: a, height: h,
            });
            if (response.data?.recommended_size) {
                setScanResult({
                    size: response.data.recommended_size,
                    confidence: 1.0,
                    shoulder_cm: null
                });
                setView('result');
            } else {
                setError("Gagal mendapatkan prediksi ukuran.");
            }
        } catch (err) {
            console.error(err);
            setError("Gagal menghubungi server rekomendasi.");
            setView('error');
        } finally {
            setIsLoading(false);
        }
    };

    // --- PHOTO / CAMERA FLOW ---
    const promptDisclaimer = () => {
        setView('disclaimer_photo');
    };

    const proceedToCamera = () => {
        setError(null);
        setView('input_camera');
    };

    const startCameraSession = () => {
        const h = parseInt(formData.height);

        if (!h || h < 100 || h > 250) {
            setError('Tinggi badan tidak valid (100-250cm).');
            return;
        }

        setError(null);
        setView('camera');
        startCamera();
    };

    const promptUpload = () => {
        setError(null);
        setView('upload');
    };


    const startCamera = async () => {
        setError(null);
        setIsLoading(true);
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 1080 } },
                audio: false
            });
            streamRef.current = mediaStream;

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play();
                    setIsLoading(false);
                };
            }
        } catch (err) {
            console.error("Camera error:", err);
            setError("Gagal mengakses kamera. Pastikan izin kamera diberikan.");
            setIsLoading(false);
        }
    };

    const captureAndSend = () => {
        setError(null);
        setIsLoading(true);
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (!canvas || !video) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
            if (blob) {
                sendToApi(blob);
            } else {
                setError("Gagal menangkap gambar kamera.");
                setIsLoading(false);
                setView('camera');
            }
        }, 'image/jpeg', 0.85);
        stopCamera();
    };


    // --- UPLOAD FLOW ---
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.heic')) {
            setError("Format tidak didukung. Gunakan JPG, PNG, atau HEIC.");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            setError("Ukuran foto maksimal 10MB.");
            return;
        }

        setError(null);
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleUploadSubmit = () => {
        if (!selectedFile) {
            setError("Silakan pilih foto terlebih dahulu.");
            return;
        }
        setIsLoading(true);
        sendToApi(selectedFile);
    };


    // --- API CALL ---
    const sendToApi = async (blobOrFile) => {
        const fd = new FormData();
        fd.append('image', blobOrFile, 'scan.jpg');
        // Sending actual user input if available, else empty string.
        // Wait, the previous logic did value || '170' to stub the frontend. 
        // But since we want to handle the hybrid fallback specifically on VPS/backend: 
        fd.append('height', formData.height || '0');
        fd.append('weight', formData.weight || '0');
        fd.append('age', formData.age || '0');

        try {
            const endpoint = getSecureUrl('http://localhost:5001/predict-camera');
            const response = await axios.post(endpoint, fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success || response.data.recommended_size) {
                setScanResult({
                    size: response.data.recommended_size,
                    confidence: response.data.confidence || 0.95,
                    shoulder_cm: response.data.shoulder_cm || null
                });
                setView('result');
            } else {
                setError(response.data.error || "Gagal mendapatkan rekomendasi ukuran.");
                setView('error');
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || "Koneksi ke server rekomendasi gagal.");
            setView('error');
        } finally {
            setIsLoading(false);
        }
    };

    const finishProcess = () => {
        if (scanResult && scanResult.size) {
            onSuccess(scanResult.size);
        }
        onClose();
        resetFlow();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-hidden font-outfit">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`bg-white w-full relative overflow-hidden flex flex-col pt-12 pb-14 px-6 sm:px-16 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] transition-all duration-700 ease-out ${
                    view === 'camera' ? 'w-full h-full sm:w-[98vw] sm:h-[98vh]' : 'max-w-3xl min-h-[600px] rounded-[2.5rem]'
                }`}
            >
                {/* Crimson Accent Indicator */}
                <div className="absolute top-0 left-0 w-full h-1.5 bg-[#C62828] shadow-sm"></div>
                
                {/* Tombol Tutup */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-8 text-[#1C1C1C]/40 hover:text-[#C62828] transition-colors z-[110] p-2 hover:bg-black/5 rounded-full"
                >
                    <X size={24} strokeWidth={1.5} />
                </button>

                {/* Tombol Kembali */}
                {view !== 'selection' && view !== 'result' && (
                    <button
                        onClick={() => {
                            if (view === 'camera' || view === 'upload') stopCamera();
                            if (view === 'camera') setView('input_camera');
                            else if (view === 'input_camera') setView('disclaimer_photo');
                            else setView('selection');
                            setError(null);
                        }}
                        className="absolute top-6 left-8 p-3 text-[#1C1C1C] hover:text-[#C62828] transition-all duration-300 z-[110]"
                    >
                        <ArrowLeft size={24} strokeWidth={3} />
                    </button>
                )}

                <AnimatePresence mode="wait">
                    {/* --- 1. HALAMAN PEMILIHAN --- */}
                    {view === 'selection' && (
                        <motion.div 
                            key="selection"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="flex flex-col h-full overflow-y-auto px-2 pt-4"
                        >
                            <div className="text-center mb-16 space-y-4">
                                <span className="text-[#C62828] font-bold uppercase tracking-[0.6em] text-[10px] block reveal-up">Digital Precision Protocol</span>
                                <h2 className="text-[#1C1C1C] text-3xl md:text-5xl font-bold tracking-tight reveal-up" style={{ animationDelay: '0.1s' }}>
                                    Rekomendasi <span className="text-[#C62828] font-black italic">Ukuran</span>
                                </h2>
                                <div className="w-12 h-[1px] bg-black/10 mx-auto mt-6"></div>
                            </div>

                            {error && (
                                <div className="text-[#C62828] text-center mb-6 text-[9px] font-black uppercase tracking-[0.2em] animate-pulse">
                                    Error: [{error}]
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto w-full mb-10">
                                {/* Kartu Manual */}
                                <motion.button
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    onClick={() => setView('manual')}
                                    className="group bg-white border border-gray-100 p-10 flex flex-col justify-between aspect-[4/5] rounded-[2rem] transition-all duration-500 hover:shadow-2xl hover:border-gray-200"
                                >
                                    <div className="space-y-8">
                                        <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center group-hover:bg-[#C62828]/5 transition-colors">
                                            <Edit3 size={22} strokeWidth={1} className="text-gray-400 group-hover:text-[#C62828] transition-colors" />
                                        </div>
                                        <div className="text-left space-y-2">
                                            <h3 className="font-black text-[#1C1C1C] text-2xl tracking-wide">Input Manual</h3>
                                            <p className="text-[#1C1C1C]/60 text-[10px] uppercase font-black tracking-[0.2em]">Artisan Entry Mode</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-gray-400 group-hover:text-[#C62828] transition-colors">
                                        Mulai Input <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
                                    </div>
                                </motion.button>

                                 {/* Kartu Rekomendasi */}
                                <motion.button
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    onClick={promptDisclaimer}
                                    className="group bg-[#1C1C1C] p-10 flex flex-col justify-between aspect-[4/5] rounded-[2rem] transition-all duration-500 hover:shadow-2xl relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-[#C62828]/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    
                                    <div className="space-y-8 relative z-10">
                                        <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-[#C62828] transition-colors">
                                            <Camera size={22} strokeWidth={1} className="text-white group-hover:text-white" />
                                        </div>
                                        <div className="text-left space-y-2">
                                            <h3 className="font-black text-white text-2xl tracking-wide">Rekomendasi <span className="text-[#C62828]">Ukuran</span></h3>
                                            <p className="text-white/60 text-[10px] uppercase font-black tracking-[0.2em]">Cyber Protocol</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-[#C62828] relative z-10">
                                        Mulai Protokol <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
                                    </div>
                                </motion.button>
                            </div>

                            <div className="text-center mt-auto py-8">
                                <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-gray-400">Batik Sekarniti Digital Gallery</span>
                            </div>
                        </motion.div>
                    )}

                    {/* --- 2. FORM MANUAL --- */}
                    {view === 'manual' && (
                        <motion.form 
                            key="manual"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onSubmit={handleManualSubmit} 
                            className="flex flex-col h-full overflow-y-auto px-4"
                        >
                            <div className="text-center mb-16 space-y-4">
                                <span className="text-[#C62828] font-black uppercase tracking-[0.6em] text-[10px] block reveal-up">Digital Precision Protocol</span>
                                <h2 className="text-[#1C1C1C] text-3xl md:text-5xl font-black tracking-tight">
                                    Data <span className="text-[#C62828]">Rekomendasi</span>
                                </h2>
                                <div className="w-10 h-[1px] bg-black/10 mx-auto mt-6"></div>
                            </div>

                            <div className="space-y-12 max-w-sm mx-auto w-full mb-10">
                                {[{ id: 'height', label: 'Tinggi Tubuh', unit: 'cm' }, 
                                  { id: 'weight', label: 'Berat Badan', unit: 'kg' }, 
                                  { id: 'age', label: 'Usia Anda', unit: 'thn' }].map((item) => (
                                    <div key={item.id} className="relative group">
                                        <div className="flex justify-between items-end border-b-4 border-gray-100 pb-4 transition-colors group-focus-within:border-[#C62828]">
                                            <div className="flex flex-col">
                                                <h4 className="text-[12px] font-black uppercase text-[#1C1C1C] tracking-[0.2em] mb-1">
                                                    {item.label}
                                                </h4>
                                            </div>
                                            <div className="flex items-baseline gap-4">
                                                <input
                                                    type="number" name={item.id} required 
                                                    value={formData[item.id]} onChange={handleInputChange}
                                                    className="bg-transparent text-right text-4xl text-[#1C1C1C] font-black tracking-widest focus:outline-none w-28 tabular-nums placeholder:text-gray-200"
                                                    placeholder="00"
                                                />
                                                <span className="text-[12px] font-black text-[#8B1E1E] uppercase tracking-[0.2em] w-10">
                                                    {item.unit}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit" disabled={isLoading}
                                    className="w-full mt-12 bg-crimson-gradient text-white font-bold py-6 rounded-2xl transition-all duration-300 uppercase tracking-[0.4em] text-[12px] disabled:opacity-50 shadow-[0_25px_50px_-12px_rgba(198,40,40,0.4)] flex items-center justify-center gap-4 group"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={16} /> : (
                                        <>Cek Ukuran <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" /></>
                                    )}
                                </motion.button>
                            </div>
                        </motion.form>
                    )}

                    {view === 'disclaimer_photo' && (
                         <motion.div 
                            key="disclaimer"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="flex flex-col h-full overflow-y-auto px-6 text-center pt-12 items-center"
                        >
                            <div className="text-center mb-16 space-y-4">
                                <span className="text-[#C62828] font-black uppercase tracking-[0.6em] text-[10px] block reveal-up">Privacy Protocol</span>
                                <h2 className="text-[#1C1C1C] text-3xl md:text-5xl font-black tracking-tight">
                                    Privasi <span className="text-[#C62828]">Identitas</span>
                                </h2>
                                <div className="w-10 h-[1px] bg-black/10 mx-auto mt-6"></div>
                            </div>
                            
                            <div className="bg-gray-50 p-10 border border-gray-100 rounded-3xl space-y-6 max-w-md mb-12 min-h-[160px] flex items-center justify-center">
                                <p className="text-[#1C1C1C]/70 text-sm font-black leading-relaxed tracking-wide">
                                    Sistem kami melakukan analisis anatomi secara langsung. Tidak ada data visual yang disimpan atau direkam dalam arsip kami. Keamanan data Anda adalah prioritas utama kami.
                                </p>
                            </div>
                            <button onClick={proceedToCamera} className="w-full max-w-xs py-7 bg-crimson-gradient text-white font-black uppercase tracking-[0.4em] text-[12px] rounded-2xl shadow-xl hover:scale-[1.02] transition-transform">
                                Mulai Kamera
                            </button>
                            <div className="mt-10 flex items-center justify-center gap-3 text-gray-400">
                                <Lock size={12} className="text-[#C62828]" />
                                <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Lingkungan Terenkripsi End-to-End</span>
                            </div>
                        </motion.div>
                    )}

                    {view === 'camera' && (
                        <div className="flex flex-col flex-1 h-full items-center justify-center pt-2 pb-6 overflow-hidden">
                            {/* Portrait Container */}
                            <div className="relative w-full max-w-[450px] aspect-[9/16] bg-black shadow-2xl overflow-hidden border border-black/5 mx-auto rounded-[3rem]">
                                
                                {/* 1. Control Layer Top */}
                                <div className="absolute top-0 left-0 right-0 z-40 flex px-10 py-10 justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
                                    <span className="text-white font-medium tracking-[0.6em] uppercase text-[10px] inline-flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 bg-[#C62828] rounded-full animate-pulse shadow-[0_0_8px_#C62828]"></div> 
                                        Active Protocol
                                    </span>
                                    <button onClick={() => { stopCamera(); setView('upload'); }} className="text-white/60 hover:text-white transition-colors text-[10px] font-medium tracking-[0.4em] uppercase underline underline-offset-8 decoration-[#C62828]/30 z-50">
                                        Upload File
                                    </button>
                                </div>

                                {/* 2. Video Stream */}
                                <div className="relative w-full h-full flex items-center justify-center">
                                    <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover opacity-60" playsInline muted />
                                    <canvas ref={canvasRef} className="hidden" />
                                    
                                    {/* Scan Line Animation - Crimson */}
                                    <div className="scan-line" style={{ background: 'linear-gradient(to right, transparent, #C62828, transparent)', boxShadow: '0 0 20px #C62828' }}></div>
                                    
                                    {/* 3. Cyber Scan Frame - Crimson */}
                                    <div className="absolute inset-x-12 inset-y-24 z-20 pointer-events-none">
                                        <div className="absolute top-0 left-0 w-10 h-10 border-t border-l border-[#C62828]/40 rounded-tl-3xl"></div>
                                        <div className="absolute top-0 right-0 w-10 h-10 border-t border-r border-[#C62828]/40 rounded-tr-3xl"></div>
                                        <div className="absolute bottom-0 left-0 w-10 h-10 border-b border-l border-[#C62828]/40 rounded-bl-3xl"></div>
                                        <div className="absolute bottom-0 right-0 w-10 h-10 border-b border-r border-[#C62828]/40 rounded-br-3xl"></div>
                                        
                                        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20">
                                            <div className="text-[11px] font-medium text-white uppercase tracking-[1.5em] rotate-90 whitespace-nowrap">
                                                Aligning...
                                            </div>
                                        </div>
                                    </div>

                                    {isLoading && (
                                        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-white/95 backdrop-blur-xl">
                                            <div className="flex flex-col items-center gap-8">
                                                <div className="w-20 h-[1px] bg-[#C62828]/30 overflow-hidden relative">
                                                    <div className="absolute inset-0 bg-[#C62828] animate-shimmer"></div>
                                                </div>
                                                <p className="text-[#1C1C1C] font-light tracking-[0.8em] text-[10px] uppercase">Analyzing Anatomy</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 4. Action Control Bottom */}
                                <div className="absolute bottom-0 left-0 right-0 z-40 pb-14 flex justify-center bg-gradient-to-t from-black/80 to-transparent">
                                    {!isLoading && (
                                        <button onClick={captureAndSend} className="w-24 h-24 rounded-full border border-white/10 flex items-center justify-center group relative overflow-hidden transition-all hover:scale-110 active:scale-95 shadow-[0_0_40px_rgba(198,40,40,0.1)]">
                                            <div className="absolute inset-0 bg-[#C62828] opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                            <div className="w-18 h-18 rounded-full border border-[#C62828]/40 flex items-center justify-center relative z-10 transition-colors group-hover:border-[#C62828]">
                                                <Camera size={26} className="text-[#C62828] group-hover:text-white transition-transform group-hover:scale-110" />
                                            </div>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {view === 'upload' && (
                        <div className="flex flex-col h-full overflow-y-auto px-6 pt-12 min-h-[450px]">
                            <div className="text-center mb-16">
                                <h2 className="text-[#1C1C1C] text-3xl font-black tracking-tight">Upload <span className="text-[#C62828] font-black">Digital Trace</span></h2>
                                <div className="w-10 h-[1px] bg-black/5 mx-auto mt-6"></div>
                            </div>
                            <div className="flex-1 flex flex-col items-center justify-center mb-16">
                                {!previewUrl ? (
                                    <label className="w-full max-w-sm aspect-[4/5] border border-gray-100 bg-gray-50 rounded-3xl flex flex-col items-center justify-center cursor-pointer group transition-all hover:bg-white hover:shadow-2xl hover:border-gray-200">
                                        <div className="w-20 h-20 bg-white shadow-sm rounded-full flex items-center justify-center mb-8 group-hover:bg-[#C62828]/5 transition-colors">
                                            <UploadCloud className="w-8 h-8 text-[#1C1C1C]/20 group-hover:text-[#C62828] transition-all duration-700" />
                                        </div>
                                        <span className="text-[#1C1C1C]/40 font-medium tracking-[0.4em] uppercase text-[10px]">Select Artifact</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
                                    </label>
                                ) : (
                                    <div className="relative w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden border border-gray-100 bg-gray-50 shadow-xl">
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                        <button onClick={() => setPreviewUrl(null)} className="absolute top-6 right-6 p-4 bg-white/90 backdrop-blur-md rounded-full text-[#1C1C1C] hover:text-[#C62828] transition-colors shadow-lg">
                                            <X size={20} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {previewUrl && (
                                <button onClick={handleFileUpload} disabled={isLoading} className="w-full py-6 bg-crimson-gradient text-white font-semibold uppercase tracking-[0.3em] text-[11px] rounded-2xl shadow-[0_20px_40px_-10px_rgba(198,40,40,0.3)] disabled:opacity-50 flex items-center justify-center gap-4 mb-10">
                                    {isLoading ? <Loader2 className="animate-spin" size={16} /> : <>Execute Analysis <ArrowRight size={16} /></>}
                                </button>
                            )}
                        </div>
                    )}

                    {/* --- 5. INPUT DATA SEBELUM KAMERA --- */}
                    {view === 'input_camera' && (
                        <motion.form 
                            key="input_camera"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onSubmit={(e) => { e.preventDefault(); startCameraSession(); }} 
                            className="flex flex-col h-full overflow-y-auto px-4"
                        >
                            <div className="text-center mb-12 space-y-4">
                                <span className="text-[#C62828] font-black uppercase tracking-[0.6em] text-[10px] block">Digital Symmetry Protocol</span>
                                <h2 className="text-[#1C1C1C] text-3xl md:text-4xl font-black tracking-tight">
                                    Data <span className="text-[#C62828]">Pemindaian</span>
                                </h2>
                                <div className="w-10 h-[1px] bg-black/10 mx-auto mt-6"></div>
                            </div>

                            <div className="space-y-10 max-w-sm mx-auto w-full mb-10">
                                {[{ id: 'height', label: 'Tinggi Tubuh (cm)', unit: 'cm' }].map((item) => (
                                    <div key={item.id} className="relative group">
                                        <div className="flex justify-between items-end border-b-2 border-gray-100 pb-3 transition-colors group-focus-within:border-[#C62828]">
                                            <div className="flex flex-col">
                                                <h4 className="text-[10px] font-black uppercase text-[#1C1C1C] tracking-[0.2em] mb-1">
                                                    {item.label}
                                                </h4>
                                            </div>
                                            <div className="flex items-baseline gap-3">
                                                <input
                                                    type="number" name={item.id} required 
                                                    value={formData[item.id]} onChange={handleInputChange}
                                                    className="bg-transparent text-right text-3xl text-[#1C1C1C] font-black tracking-widest focus:outline-none w-24 tabular-nums placeholder:text-gray-200"
                                                    placeholder="00"
                                                />
                                                <span className="text-[10px] font-black text-[#8B1E1E] uppercase tracking-[0.2em] w-8">
                                                    {item.unit}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    className="w-full mt-8 bg-crimson-gradient text-white font-bold py-5 rounded-2xl transition-all duration-300 uppercase tracking-[0.4em] text-[11px] shadow-lg flex items-center justify-center gap-4 group"
                                >
                                    Lanjut ke Kamera <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                                </motion.button>
                            </div>
                        </motion.form>
                    )}

                    {/* --- 6. HASIL AKHIR --- */}
                    {view === 'result' && scanResult && (
                        <motion.div 
                            key="result"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center justify-between h-full text-center py-6 min-h-[400px]"
                        >
                            <div className="text-center mb-8 space-y-4 w-full">
                                <span className="text-[#C62828] font-black uppercase tracking-[0.6em] text-[10px] block reveal-up">Neural Assessment Complete</span>
                                <h2 className="text-[#1C1C1C] text-3xl md:text-4xl font-black tracking-tight">
                                    Rekomendasi <span className="text-[#C62828]">Terbaik</span>
                                </h2>
                                <div className="w-10 h-[1px] bg-black/10 mx-auto mt-6"></div>
                            </div>
 
                            <motion.div 
                                initial={{ y: 30, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                                className="text-7xl md:text-8xl font-black text-[#1C1C1C] leading-none tracking-tighter mb-20 flex flex-col items-center relative"
                            >
                                <span className="relative z-10">{scanResult.size}</span>
                                <div className="absolute -inset-10 bg-[#C62828]/10 blur-[120px] rounded-full z-0"></div>
                            </motion.div>

                            <div className="grid grid-cols-2 gap-12 w-full mb-16 px-10">
                                <div className="text-left border-l-2 border-black/5 pl-6">
                                    <span className="text-[11px] uppercase font-bold text-gray-400 tracking-[0.3em] block mb-2">Confidence Level</span>
                                    <span className="text-3xl font-bold text-[#1C1C1C] tracking-widest">{Math.round(scanResult.confidence * 100)}%</span>
                                </div>
                                <div className="text-left border-l-2 border-black/5 pl-6">
                                    <span className="text-[11px] uppercase font-bold text-gray-400 tracking-[0.3em] block mb-2">Neural Symmetry</span>
                                    <span className="text-3xl font-bold text-[#1C1C1C] tracking-widest">{scanResult.shoulder_cm || 'Optimal'}</span>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={finishProcess}
                                className="w-full py-7 bg-crimson-gradient text-white font-black uppercase tracking-[0.4em] text-[12px] rounded-2xl shadow-2xl flex items-center justify-center gap-6 group"
                            >
                                Terapkan Ukuran <ArrowRight size={20} className="group-hover:translate-x-4 transition-transform" />
                            </motion.button>
                        </motion.div>
                    )}

                    {view === 'error' && (
                        <motion.div 
                            key="error"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center justify-center h-full text-center py-12 px-6"
                        >
                            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-8">
                                <AlertCircle size={40} className="text-[#C62828]" />
                            </div>
                            
                            <div className="space-y-4 mb-12">
                                <h3 className="text-2xl font-black text-[#1C1C1C]">Orang Tidak Terdeteksi</h3>
                                <p className="text-gray-500 text-sm max-w-xs mx-auto leading-relaxed">
                                    {error || "Pastikan seluruh tubuh Anda terlihat jelas di dalam frame kamera dan coba lagi."}
                                </p>
                            </div>

                            <div className="flex flex-col w-full max-w-xs gap-4">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        setError(null);
                                        setView('selection');
                                    }}
                                    className="w-full py-6 bg-[#1C1C1C] text-white font-black uppercase tracking-[0.4em] text-[11px] rounded-2xl shadow-xl flex items-center justify-center gap-4 group"
                                >
                                    Coba Lagi <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                                </motion.button>
                                
                                <button 
                                    onClick={onClose}
                                    className="w-full py-4 text-gray-400 font-bold uppercase tracking-[0.3em] text-[10px] hover:text-[#C62828] transition-colors"
                                >
                                    Batalkan
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default AiSizerModal;
