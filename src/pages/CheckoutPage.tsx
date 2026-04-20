/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';

const CheckoutPage: React.FC = () => {
    const [platNomor, setPlatNomor] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const [step, setStep] = useState<'search' | 'confirm' | 'receipt'>('search');
    const [pendingBill, setPendingBill] = useState<any>(null);
    const [receipt, setReceipt] = useState<any>(null);

    const ID_USER_KASIR = 2; // ID Kasir, nanti bisa dinamis dari JWT jika butuh

    // HELPER: Format Waktu (Tanggal + Jam Rapi)
    const formatWaktuLengkap = (isoString: string) => {
        if (!isoString) return '-';
        const dateObj = new Date(isoString);
        return dateObj.toLocaleString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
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

    const handlePrint = () => {
        window.print();
    };

    return (
        // Gunakan print:bg-white dan print:p-0 agar bersih di kertas thermal
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans print:bg-white print:p-0">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transition-all duration-300 print:shadow-none print:w-[58mm] print:mx-auto">
                
                <div className="bg-blue-600 p-6 text-center print:hidden">
                    <h1 className="text-2xl font-bold text-white tracking-wider">🖥️ POS KASIR KELUAR</h1>
                </div>

                <div className="p-8 print:p-0">
                    
                    {/* STEP 1: PENCARIAN */}
                    {step === 'search' && (
                        <form onSubmit={handleCheckPrice} className="space-y-6 animate-fade-in print:hidden">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 text-center">
                                    Masukkan Plat Nomor Kendaraan
                                </label>
                                <input 
                                    type="text" 
                                    value={platNomor}
                                    onChange={(e) => setPlatNomor(e.target.value)}
                                    placeholder="Cth: B1234XYZ"
                                    className="w-full px-5 py-4 text-3xl tracking-widest uppercase font-black text-center border-2 border-gray-300 rounded-xl focus:border-blue-500 outline-none"
                                />
                            </div>
                            <button type="submit" disabled={loading} className="w-full py-4 rounded-xl text-lg font-bold text-white shadow-md bg-blue-600 hover:bg-blue-700">
                                {loading ? 'Mencari...' : '🔍 CEK TAGIHAN'}
                            </button>
                        </form>
                    )}

                    {/* STEP 2: KONFIRMASI (Disembunyikan saat print) */}
                    {step === 'confirm' && pendingBill && (
                        <div className="space-y-6 animate-fade-in print:hidden">
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
                                <h3 className="text-gray-500 font-semibold mb-1">Tagihan Kendaraan</h3>
                                <h2 className="text-4xl font-black text-gray-800 tracking-widest mb-4">{pendingBill.platNomor}</h2>
                                <div className="text-sm text-gray-600 text-left bg-white p-4 rounded-lg shadow-sm space-y-2">
                                    <div className="flex justify-between border-b border-gray-100 pb-2">
                                        <span>Waktu Masuk:</span>
                                        <span className="font-bold">{formatWaktuLengkap(pendingBill.waktu_masuk)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Durasi Parkir:</span>
                                        <span className="font-bold">{pendingBill.durasi_jam} Jam</span>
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
                                <button onClick={() => setStep('search')} className="w-1/3 py-4 rounded-xl font-bold bg-gray-200 text-gray-600">BATAL</button>
                                <button onClick={handleConfirmPayment} disabled={loading} className="w-2/3 py-4 rounded-xl font-bold text-white bg-green-600">
                                    {loading ? 'Memproses...' : '💵 LUNAS'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: STRUK (DESAIN KHUSUS THERMAL) */}
                    {step === 'receipt' && receipt && (
                        <div className="animate-fade-in flex flex-col items-center">
                            
                            <div className="bg-green-100 text-green-700 p-3 rounded-lg w-full text-center font-bold mb-6 print:hidden">
                                {message}
                            </div>

                            {/* ========================================== */}
                            {/* AREA STRUK THERMAL (Tampil jelas saat print) */}
                            {/* ========================================== */}
                            <div className="w-full bg-white text-black font-mono text-xs sm:text-sm p-4 sm:p-6 border-2 border-dashed border-gray-300 print:border-none print:p-0 print:m-0">
                                <div className="text-center mb-4">
                                    <h2 className="text-xl font-black tracking-widest">SMART PARKIR</h2>
                                    <p className="text-[10px] mt-1">Jl. Taruna Bhakti No.12</p>
                                    <div className="border-b-2 border-dashed border-black my-2"></div>
                                </div>
                                
                                <div className="text-center mb-4">
                                    <p className="text-[10px] uppercase">Plat Nomor</p>
                                    <h2 className="text-2xl font-black tracking-widest my-1">{receipt.plat_nomor}</h2>
                                    <p className="text-[10px]">TRX: #{receipt.id}</p>
                                </div>

                                <div className="border-b-2 border-dashed border-black my-2"></div>
                                
                                <div className="space-y-1">
                                    <div className="flex justify-between"><span>Masuk</span><span>{formatWaktuLengkap(receipt.waktu_masuk)}</span></div>
                                    <div className="flex justify-between"><span>Keluar</span><span>{formatWaktuLengkap(receipt.waktu_keluar)}</span></div>
                                    <div className="flex justify-between"><span>Durasi</span><span>{receipt.durasi_jam} Jam</span></div>
                                </div>

                                <div className="border-b-2 border-dashed border-black my-2"></div>
                                
                                <div className="flex justify-between items-center my-2">
                                    <span className="text-sm font-bold uppercase">TOTAL</span>
                                    <span className="text-lg font-black">Rp {receipt.biaya_total.toLocaleString('id-ID')}</span>
                                </div>

                                <div className="border-b-2 border-dashed border-black my-2"></div>

                                <div className="text-center mt-4 text-[10px] leading-tight">
                                    <p>LUNAS / KASIR: #{ID_USER_KASIR}</p>
                                    <p className="mt-2">Terima Kasih</p>
                                    <p>Semoga Selamat Sampai Tujuan</p>
                                </div>
                            </div>
                            {/* ========================================== */}

                            <div className="w-full flex gap-3 mt-8 print:hidden">
                                <button onClick={handlePrint} className="w-1/2 py-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 shadow-md">🖨️ CETAK STRUK</button>
                                <button onClick={handleReset} className="w-1/2 py-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md">LAYANI LAGI</button>
                            </div>
                        </div>
                    )}

                    {message && message.includes('❌') && step === 'search' && (
                        <div className="mt-6 p-4 rounded-lg text-center font-medium bg-red-100 text-red-700 print:hidden">{message}</div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;