/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';

const CheckoutPage: React.FC = () => {
    const [platNomor, setPlatNomor] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const [step, setStep] = useState<'search' | 'confirm' | 'receipt'>('search');
    const [pendingBill, setPendingBill] = useState<any>(null);
    const [receipt, setReceipt] = useState<any>(null);

    const ID_USER_KASIR = 2;

    // ==========================================
    // HELPER: Format Waktu (Tanggal + Jam Rapi)
    // ==========================================
    const formatWaktuLengkap = (isoString: string) => {
        if (!isoString) return '-';
        const dateObj = new Date(isoString);
        return dateObj.toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short', // ex: Jan, Feb, Mar
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }) + ' WIB'; // Tambahan zona waktu agar lebih profesional
    };

    const handleCheckPrice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!platNomor) {
            setMessage("❌ Masukkan plat nomor terlebih dahulu!");
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            const response = await fetch(`http://localhost:8080/api/transactions/price/${platNomor.toUpperCase()}`);
            const result = await response.json();

            if (!response.ok) throw new Error(result.error || "Gagal mengecek tagihan");

            setPendingBill(result.data);
            setStep('confirm');
        } catch (err: any) {
            setMessage(`❌ ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmPayment = async () => {
        setLoading(true);
        setMessage(null);

        try {
            const response = await fetch('http://localhost:8080/api/transactions/out', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    plat_nomor: platNomor.toUpperCase(),
                    id_user: ID_USER_KASIR,
                    foto_keluar: "manual_capture.jpg"
                }),
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.error || "Gagal memproses pembayaran");

            setMessage("✅ Pembayaran Sukses! Gerbang Terbuka.");
            setReceipt(result.data);
            setStep('receipt');
            setPlatNomor('');
        } catch (err: any) {
            setMessage(`❌ ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setStep('search');
        setPendingBill(null);
        setReceipt(null);
        setMessage(null);
        setPlatNomor('');
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transition-all duration-300">

                <div className="bg-blue-600 p-6 text-center">
                    <h1 className="text-2xl font-bold text-white tracking-wider">🖥️ POS KASIR KELUAR</h1>
                </div>

                <div className="p-8">

                    {/* STEP 1: PENCARIAN */}
                    {step === 'search' && (
                        <form onSubmit={handleCheckPrice} className="space-y-6 animate-fade-in">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 text-center">
                                    Masukkan Plat Nomor Kendaraan
                                </label>
                                <input
                                    type="text"
                                    value={platNomor}
                                    onChange={(e) => setPlatNomor(e.target.value)}
                                    placeholder="Cth: B1234XYZ"
                                    className="w-full px-5 py-4 text-3xl tracking-widest uppercase font-black text-center border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <button type="submit" disabled={loading} className="w-full py-4 rounded-xl text-lg font-bold text-white shadow-md transition-all duration-300 bg-blue-600 hover:bg-blue-700">
                                {loading ? 'Mencari...' : '🔍 CEK TAGIHAN'}
                            </button>
                        </form>
                    )}

                    {/* STEP 2: KONFIRMASI */}
                    {step === 'confirm' && pendingBill && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
                                <h3 className="text-gray-500 font-semibold mb-1">Tagihan untuk Kendaraan</h3>
                                <h2 className="text-4xl font-black text-gray-800 tracking-widest mb-4">{pendingBill.platNomor}</h2>

                                {/* Bagian ini yang sudah di-fix dengan Helper Function */}
                                <div className="text-sm text-gray-600 text-left bg-white p-4 rounded-lg shadow-sm border border-gray-100 space-y-2">
                                    <div className="flex justify-between border-b border-gray-50 pb-2">
                                        <span className="text-gray-400">Waktu Masuk:</span>
                                        <span className="font-bold text-gray-800">{formatWaktuLengkap(pendingBill.waktu_masuk)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Durasi Parkir:</span>
                                        <span className="font-bold text-gray-800">{pendingBill.durasi_jam} Jam</span>
                                    </div>
                                </div>

                            </div>

                            <div className="text-center">
                                <p className="text-gray-500 text-sm font-bold uppercase mb-1">Total Yang Harus Dibayar</p>
                                <p className="text-5xl font-black text-red-600">
                                    Rp {pendingBill.biaya_total.toLocaleString('id-ID')}
                                </p>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button onClick={() => setStep('search')} className="w-1/3 py-4 rounded-xl font-bold text-gray-600 bg-gray-200 hover:bg-gray-300 transition-all">
                                    BATAL
                                </button>
                                <button onClick={handleConfirmPayment} disabled={loading} className="w-2/3 py-4 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/30 transition-all">
                                    {loading ? 'Memproses...' : '💵 TERIMA UANG & BUKA GERBANG'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: STRUK */}
                    {step === 'receipt' && receipt && (
                        <div className="animate-fade-in flex flex-col items-center">
                            <div className="bg-green-100 text-green-700 p-3 rounded-lg w-full text-center font-bold mb-6">
                                {message}
                            </div>

                            <div className="w-full bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-6 relative">
                                <div className="text-center mb-6">
                                    <h2 className="text-3xl font-black text-gray-900 tracking-widest">{receipt.plat_nomor}</h2>
                                </div>

                                {/* Di sini juga sudah di-fix dengan Helper Function */}
                                <div className="space-y-2 text-sm text-gray-600">
                                    <div className="flex justify-between">
                                        <span>Waktu Masuk</span>
                                        <span className="font-semibold text-gray-900">{formatWaktuLengkap(receipt.waktu_masuk)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Waktu Keluar</span>
                                        <span className="font-semibold text-gray-900">{formatWaktuLengkap(receipt.waktu_keluar)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Durasi</span>
                                        <span className="font-semibold text-gray-900">{receipt.durasi_jam} Jam</span>
                                    </div>
                                </div>

                                <hr className="my-4 border-gray-300 border-dashed" />
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold text-gray-700">LUNAS</span>
                                    <span className="text-2xl font-black text-gray-900">Rp {receipt.biaya_total.toLocaleString('id-ID')}</span>
                                </div>
                            </div>

                            <button onClick={handleReset} className="mt-8 w-full py-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md">
                                LAYANI KENDARAAN SELANJUTNYA
                            </button>
                        </div>
                    )}

                    {message && message.includes('❌') && step === 'search' && (
                        <div className="mt-6 p-4 rounded-lg text-center font-medium bg-red-100 text-red-700 animate-pulse">
                            {message}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;