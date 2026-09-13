import React, { useState } from 'react';
import AiSizerModal from './AiSizerModal';

// Demonstration page for the floating Modal
const SizeRecommendation = () => {
    const [isModalOpen, setIsModalOpen] = useState(true);
    const [result, setResult] = useState(null);

    const handleSuccess = (data) => {
        setResult(data);
        setIsModalOpen(false); // Close modal on success
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4 relative">

            {/* Mock background for presentation effect */}
            <div className="max-w-md w-full h-[800px] bg-white rounded-3xl shadow-2xl border-8 border-gray-800 relative overflow-hidden flex flex-col font-sans">
                <div className="bg-white px-6 py-4 flex items-center shadow-sm">
                    <div className="font-bold text-xl tracking-tighter text-red-700 italic">b.sekarniti</div>
                </div>

                <div className="p-8 text-center flex-1 flex flex-col justify-center">
                    {result ? (
                        <div className="animate-in fade-in zoom-in duration-500">
                            <h2 className="text-gray-500 mb-2 uppercase text-sm font-bold tracking-widest">Ukuran Ideal Anda</h2>
                            <div className="text-9xl font-black text-[#c1272d] my-6">
                                {result.recommended_size}
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="mt-8 text-sm font-bold text-gray-500 underline uppercase"
                            >
                                Hitung Ulang
                            </button>
                        </div>
                    ) : (
                        <div>
                            <p className="text-gray-400 mb-8 max-w-xs mx-auto">Gunakan Rekomendasi ukuran Pintar untuk menemukan ukuran proporsional Anda sebelum checkout.</p>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="bg-[#1c1c1c] text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:bg-black transition w-full"
                            >
                                Buka Rekomendasi Ukuran Pintar
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* The Actual Modal Component */}
            {isModalOpen && (
                <AiSizerModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSuccess}
                />
            )}

        </div>
    );
};

export default SizeRecommendation;
