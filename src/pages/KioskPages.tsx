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

  const captureAndCheckIn = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) {
      setMessage("Gagal mengambil gambar dari kamera.");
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

      setMessage("✅ Tiket Berhasil Dicetak!");
      setPlatNomor(result.data.plat_nomor);
      
      setTimeout(() => {
        setMessage(null);
        setPlatNomor(null);
      }, 5000);

    } catch (err: any) {
      setMessage(`❌ Gagal: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [idArea, jenisKendaraan, idUser, webcamRef]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-4 font-sans">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-2xl flex flex-col items-center">
        
        {/* Header */}
        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight mb-8 text-center uppercase">
          {title}
        </h1>
        
        {/* Camera Box */}
        <div className="relative w-full overflow-hidden rounded-2xl shadow-inner border-4 border-gray-200 mb-8 bg-black aspect-video flex justify-center items-center">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            className="w-full h-full object-cover"
            videoConstraints={{ facingMode: "environment" }}
          />
          
          {/* Scanner Overlay UI (Gimmick supaya terlihat seperti mesin AI beneran) */}
          <div className="absolute inset-0 pointer-events-none border-[2px] border-green-500/30 m-8 rounded-lg">
             <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-500 rounded-tl-lg"></div>
             <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-500 rounded-tr-lg"></div>
             <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-500 rounded-bl-lg"></div>
             <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-500 rounded-br-lg"></div>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={captureAndCheckIn} 
          disabled={loading}
          className={`w-full py-4 rounded-xl text-xl font-bold text-white transition-all duration-300 transform active:scale-95 shadow-lg
            ${loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-green-600 hover:bg-green-700 hover:shadow-green-500/50'
            }`}
        >
          {loading ? '🤖 Memproses AI...' : 'AMBIL TIKET / CHECK-IN'}
        </button>

        {/* Notifications */}
        {message && (
          <div className={`mt-8 w-full p-6 rounded-xl text-center border-2 animate-fade-in-down
            ${message.includes('❌') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-800'}`}>
            <h2 className="text-xl font-semibold">{message}</h2>
            {platNomor && (
              <div className="mt-4 py-3 px-6 bg-white border-2 border-gray-800 rounded-lg inline-block shadow-md">
                <h1 className="text-4xl font-black tracking-[0.25em] text-gray-900">{platNomor}</h1>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KioskPage;