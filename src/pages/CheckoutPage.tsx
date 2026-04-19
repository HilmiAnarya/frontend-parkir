/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import React, { useState } from 'react';

const CheckoutPage: React.FC = () => {
    const [platNomor, setPlatNomor] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [receipt, setReceipt] = useState<any>(null);

    // Asumsi ID User Kasir adalah 2 (Ahmad Administrator atau Petugas Keluar)
    const ID_USER_KASIR = 2;

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!platNomor) {
            setMessage("❌ Masukkan plat nomor terlebih dahulu!");
            return;
        }

        setLoading(true);
        setMessage(null);
        setReceipt(null);

        try {
            // Ingat: API Check-Out kita di Golang masih menggunakan JSON biasa, bukan FormData
            const response = await fetch('http://localhost:8080/api/transactions/out', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    plat_nomor: platNomor.toUpperCase(),
                    id_user: ID_USER_KASIR,
                    foto_keluar: "manual_capture.jpg" // Dummy sementara jika pos keluar tidak pakai AI
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Gagal memproses Check-Out");
            }

            setMessage("✅ Transaksi Selesai! Kendaraan boleh keluar.");
            setReceipt(result.data);
            setPlatNomor(''); // Kosongkan input untuk mobil berikutnya

        } catch (err: any) {
            setMessage(`❌ ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', fontFamily: 'sans-serif' }}>
            <h1>🖥️ POS KASIR KELUAR</h1>

            <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '300px', padding: '20px', border: '2px solid #ccc', borderRadius: '10px' }}>
                <label style={{ fontWeight: 'bold' }}>Masukkan Plat Nomor:</label>
                <input
                    type="text"
                    value={platNomor}
                    onChange={(e) => setPlatNomor(e.target.value)}
                    placeholder="Cth: B1234XYZ"
                    style={{ padding: '10px', fontSize: '18px', textTransform: 'uppercase' }}
                />
                <button
                    type="submit"
                    disabled={loading}
                    style={{ padding: '12px', fontSize: '16px', backgroundColor: loading ? '#ccc' : '#008CBA', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                    {loading ? 'Menghitung...' : 'BAYAR & KELUARKAN'}
                </button>
            </form>

            {/* Tampilan Struk / Notifikasi */}
            {message && <h3 style={{ marginTop: '20px', color: message.includes('❌') ? 'red' : 'green' }}>{message}</h3>}

            {receipt && (
                <div style={{ marginTop: '20px', padding: '20px', border: '2px dashed #333', borderRadius: '10px', width: '350px', backgroundColor: '#f9f9f9' }}>
                    <h2 style={{ textAlign: 'center', margin: '0 0 10px 0' }}>STRUK PARKIR</h2>
                    <p><strong>Plat Nomor:</strong> {receipt.plat_nomor}</p>
                    <p><strong>Waktu Masuk:</strong> {new Date(receipt.waktu_masuk).toLocaleString()}</p>
                    <p><strong>Waktu Keluar:</strong> {new Date(receipt.waktu_keluar).toLocaleString()}</p>
                    <hr />
                    <p><strong>Durasi:</strong> {receipt.durasi_jam} Jam</p>
                    <h2 style={{ textAlign: 'center', color: '#d9534f' }}>TOTAL: Rp {receipt.biaya_total.toLocaleString('id-ID')}</h2>
                </div>
            )}
        </div>
    );
};

export default CheckoutPage;