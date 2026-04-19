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
        // 1. Ambil screenshot dari Webcam
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) {
            setMessage("Gagal mengambil gambar dari kamera.");
            return;
        }

        setLoading(true);
        setMessage(null);
        setPlatNomor(null);

        try {
            // 2. Ubah Base64 menjadi File
            const imageFile = base64ToFile(imageSrc, `kiosk_${jenisKendaraan}_${Date.now()}.jpg`);

            // 3. Siapkan FormData untuk API Golang
            const formData = new FormData();
            formData.append('foto', imageFile);
            formData.append('jenis_kendaraan', jenisKendaraan);
            formData.append('id_area', idArea.toString());
            formData.append('id_user', idUser.toString());

            // 4. Tembak API Golang! (Pastikan port Golang-mu 8080)
            const response = await fetch('http://localhost:8080/api/transactions/in', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Terjadi kesalahan saat Check-In");
            }

            // 5. Sukses! Tampilkan Plat Nomor
            setMessage("✅ Tiket Berhasil Dicetak!");
            setPlatNomor(result.data.plat_nomor);

            // Hilangkan pesan setelah 5 detik agar siap untuk mobil berikutnya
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
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
            <h1>{title}</h1>

            {/* Tampilan Kamera */}
            <div style={{ border: '4px solid #333', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' }}>
                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    width={640}
                    height={480}
                    videoConstraints={{ facingMode: "environment" }} // Gunakan kamera belakang jika ada
                />
            </div>

            {/* Tombol Aksi */}
            <button
                onClick={captureAndCheckIn}
                disabled={loading}
                style={{ padding: '15px 30px', fontSize: '20px', cursor: 'pointer', backgroundColor: loading ? '#ccc' : '#4CAF50', color: 'white', border: 'none', borderRadius: '5px' }}
            >
                {loading ? 'Memproses AI...' : 'AMBIL TIKET / CHECK-IN'}
            </button>

            {/* Notifikasi Hasil */}
            {message && (
                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0f0f0', borderRadius: '8px', textAlign: 'center' }}>
                    <h2>{message}</h2>
                    {platNomor && <h1 style={{ letterSpacing: '5px', color: '#333' }}>{platNomor}</h1>}
                </div>
            )}
        </div>
    );
};

export default KioskPage;