/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { base64ToFile } from '../utils/imageHelper';

interface KioskProps {
    idArea: number;
    jenisKendaraan: 'motor' | 'mobil';
    idUser: number;
    title: string;
}

const KioskPage: React.FC<KioskProps> = ({ idArea, jenisKendaraan, idUser, title }) => {
    const webcamRef = useRef<Webcam>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string | null>(null);
    const [platNomor, setPlatNomor] = useState<string | null>(null);
    const [waktuMasuk, setWaktuMasuk] = useState<string | null>(null);
    const [trxId, setTrxId] = useState<number | null>(null);

    const formatWaktuLengkap = (isoString: string | null) => {
        if (!isoString) return '-';
        const dateObj = new Date(isoString);
        return dateObj.toLocaleString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    const captureAndCheckIn = useCallback(async () => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) {
            setMessage("❌ Gagal mengambil gambar dari kamera.");
            return;
        }

        setLoading(true);
        setMessage(null);
        setPlatNomor(null);

        try {
            const imageFile = base64ToFile(imageSrc, `kiosk_${jenisKendaraan}_${Date.now()}.jpg`);
            const formData = new FormData();
            formData.append('foto', imageFile);
            formData.append('jenis_kendaraan', jenisKendaraan);
            formData.append('id_area', idArea.toString());
            formData.append('id_user', idUser.toString());

            const response = await fetch('http://localhost:8080/api/transactions/in', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.error || "Terjadi kesalahan saat Check-In");

            setMessage("✅ Tiket Berhasil Dicetak! Silakan Masuk.");
            setPlatNomor(result.data.plat_nomor);
            setWaktuMasuk(result.data.waktu_masuk);
            setTrxId(result.data.id);
            
            // Trigger Print otomatis setelah jeda sedikit agar UI ter-render
            setTimeout(() => {
                window.print();
            }, 500);

            // Reset Kiosk setelah 7 detik
            setTimeout(() => {
                setMessage(null);
                setPlatNomor(null);
                setWaktuMasuk(null);
                setTrxId(null);
            }, 7000);

        } catch (err: any) {
            setMessage(`❌ Gagal: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [idArea, jenisKendaraan, idUser]);

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 font-sans print:bg-white print:p-0">
            
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden print:shadow-none print:w-[58mm] print:mx-auto">
                
                <div className="bg-green-600 p-6 text-center print:hidden">
                    <h1 className="text-2xl font-bold text-white tracking-wider">{title}</h1>
                </div>

                <div className="p-8 flex flex-col items-center print:p-0">
                    
                    {/* AREA KAMERA (Disembunyikan saat print) */}
                    <div className="w-full bg-black rounded-xl overflow-hidden mb-6 relative aspect-video print:hidden">
                        <Webcam
                            ref={webcamRef}
                            audio={false}
                            screenshotFormat="image/jpeg"
                            videoConstraints={{ facingMode: "environment" }}
                            className="w-full h-full object-cover"
                        />
                        {/* Frame Kotak Deteksi */}
                        <div className="absolute inset-0 m-auto w-1/2 h-1/3 border-4 border-green-500/50 border-dashed rounded-lg"></div>
                    </div>

                    <button 
                        onClick={captureAndCheckIn} 
                        disabled={loading}
                        className={`w-full py-5 rounded-xl text-xl font-bold text-white shadow-lg transition-all print:hidden
                            ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        {loading ? '🤖 AI SEDANG MENDETEKSI...' : 'AMBIL TIKET / CHECK-IN'}
                    </button>

                    {message && (
                        <div className={`mt-6 p-4 w-full rounded-xl text-center font-bold border-2 animate-fade-in print:hidden
                            ${message.includes('❌') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                            {message}
                        </div>
                    )}

                    {/* ========================================== */}
                    {/* TIKET THERMAL MASUK (Tampil jelas saat print) */}
                    {/* ========================================== */}
                    {platNomor && (
                        <div className="mt-8 w-full bg-white text-black font-mono text-xs p-6 border-2 border-dashed border-gray-300 print:border-none print:p-0 print:m-0 print:block hidden">
                            <div className="text-center mb-4">
                                <h2 className="text-xl font-black tracking-widest">SMART PARKIR</h2>
                                <p className="text-[10px] mt-1">TIKET MASUK KENDARAAN</p>
                                <div className="border-b-2 border-dashed border-black my-2"></div>
                            </div>
                            
                            <div className="text-center mb-4">
                                <h2 className="text-4xl font-black tracking-widest my-2">{platNomor}</h2>
                                <p className="text-[10px] uppercase font-bold">Jenis: {jenisKendaraan}</p>
                            </div>

                            <div className="border-b-2 border-dashed border-black my-2"></div>
                            
                            <div className="space-y-1 mb-4 text-center">
                                <p className="font-bold">WAKTU MASUK</p>
                                <p className="text-sm">{formatWaktuLengkap(waktuMasuk)}</p>
                            </div>

                            {/* Dummy Barcode Area */}
                            <div className="w-full h-12 bg-gray-200 flex items-center justify-center mb-2 overflow-hidden border border-black print:border-none">
                                <div className="flex gap-1">
                                    {[...Array(30)].map((_, i) => (
                                        <div key={i} className={`h-10 bg-black ${Math.random() > 0.5 ? 'w-1' : 'w-2'}`}></div>
                                    ))}
                                </div>
                            </div>
                            <p className="text-center text-[10px] tracking-widest">{trxId}000{idArea}99</p>

                            <div className="text-center mt-6 text-[10px] leading-tight">
                                <p className="font-bold">SIMPAN TIKET INI</p>
                                <p>JANGAN TINGGALKAN BARANG BERHARGA</p>
                            </div>
                        </div>
                    )}
                    {/* ========================================== */}

                </div>
            </div>
        </div>
    );
};

export default KioskPage; 