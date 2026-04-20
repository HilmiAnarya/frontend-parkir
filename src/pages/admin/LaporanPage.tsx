/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';

interface Transaksi {
    id: number;
    // Menyesuaikan relasi database: plat nomor ada di dalam objek kendaraan
    kendaraan?: {
        plat_nomor: string;
    };
    plat_nomor?: string; // Fallback jika backend melakukan flatten DTO
    waktu_masuk: string;
    waktu_keluar: string | null;
    durasi_jam: number;
    biaya_total: number;
    status: string;
}

const LaporanPage: React.FC = () => {
    const [transaksi, setTransaksi] = useState<Transaksi[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // State untuk filter Excel
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [exportLoading, setExportLoading] = useState(false);

    // Helper untuk format waktu
    const formatWaktu = (isoString: string | null) => {
        if (!isoString) return '-';
        const dateObj = new Date(isoString);
        return dateObj.toLocaleString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        }) + ' WIB';
    };

    useEffect(() => {
        const fetchLaporan = async () => {
            try {
                const token = localStorage.getItem('token');
                // Sesuai dengan URL yang kamu pakai sebelumnya
                const response = await fetch('http://localhost:8080/api/transactions/all', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await response.json();
                
                if (!response.ok) throw new Error(result.error || "Gagal memuat laporan");
                setTransaksi(result.data || []);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchLaporan();
    }, []);

    // Fungsi Cetak Laporan (Memicu print browser)
    const handlePrint = () => {
        window.print();
    };

    // Fungsi Unduh Excel
    const handleDownloadExcel = async () => {
        if (!startDate || !endDate) {
            alert("Pilih Tanggal Mulai dan Tanggal Selesai terlebih dahulu!");
            return;
        }

        setExportLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/transactions/export/excel?start_date=${startDate}&end_date=${endDate}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                // Jika error, server biasanya mengembalikan JSON, bukan file
                const errResult = await response.json();
                throw new Error(errResult.error || "Gagal mengunduh file Excel");
            }

            // Ubah stream biner menjadi file yang bisa didownload
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Rekap_Parkir_${startDate}_sampai_${endDate}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (err: any) {
            alert(`❌ Error: ${err.message}`);
        } finally {
            setExportLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in-up">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 print:hidden gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Laporan Transaksi</h1>
                    <p className="text-slate-500 text-sm mt-1">Riwayat kendaraan masuk dan keluar beserta total pendapatan.</p>
                </div>
                <button 
                    onClick={handlePrint}
                    className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all active:scale-95 flex items-center gap-2"
                >
                    <span>🖨️</span> CETAK PDF / PRINT
                </button>
            </div>

            {/* BAR FILTER EXCEL */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-end gap-4 print:hidden">
                <div className="space-y-1 flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-slate-500 uppercase">Dari Tanggal</label>
                    <input 
                        type="date" 
                        value={startDate} 
                        onChange={(e) => setStartDate(e.target.value)}
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all font-medium text-slate-700"
                    />
                </div>
                <div className="space-y-1 flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-slate-500 uppercase">Sampai Tanggal</label>
                    <input 
                        type="date" 
                        value={endDate} 
                        onChange={(e) => setEndDate(e.target.value)}
                        className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all font-medium text-slate-700"
                    />
                </div>
                <button 
                    onClick={handleDownloadExcel}
                    disabled={exportLoading}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded-lg font-bold shadow-lg shadow-green-500/20 transition-all active:scale-95 disabled:opacity-50 h-[46px] flex items-center gap-2"
                >
                    {exportLoading ? '⏳ MENGOLAH...' : '📥 UNDUH REKAP EXCEL'}
                </button>
            </div>

            {/* HEADER KHUSUS PRINT (Hanya muncul di kertas/PDF) */}
            <div className="hidden print:block text-center mb-8">
                <h1 className="text-3xl font-bold text-black">LAPORAN TRANSAKSI PARKIR</h1>
                <p className="text-gray-600">Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
                <hr className="mt-4 border-2 border-black" />
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl font-medium print:hidden">
                    ❌ {error}
                </div>
            )}

            {/* TABLE DATA */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden print:shadow-none print:border-none print:rounded-none">
                {loading ? (
                    <div className="p-10 text-center text-slate-500 animate-pulse font-bold print:hidden">Memuat data transaksi...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs tracking-wider print:bg-white print:border-b-2 print:border-black print:text-black">
                                    <th className="p-4 font-bold">ID / Plat Nomor</th>
                                    <th className="p-4 font-bold">Waktu Masuk</th>
                                    <th className="p-4 font-bold">Waktu Keluar</th>
                                    <th className="p-4 font-bold">Durasi</th>
                                    <th className="p-4 font-bold">Total Biaya</th>
                                    <th className="p-4 font-bold text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 print:divide-gray-300">
                                {transaksi.length === 0 ? (
                                    <tr><td colSpan={6} className="p-10 text-center text-slate-400">Belum ada transaksi parkir.</td></tr>
                                ) : (
                                    transaksi.map((trx) => {
                                        // Ambil plat nomor dari relasi Kendaraan, atau fallback jika di-flatten
                                        const platNomor = trx.kendaraan?.plat_nomor || trx.plat_nomor || 'TIDAK TERBACA';

                                        return (
                                            <tr key={trx.id} className="hover:bg-slate-50 transition-colors print:hover:bg-transparent">
                                                <td className="p-4">
                                                    <p className="text-xs text-slate-400 font-bold mb-1">TRX-{trx.id}</p>
                                                    <span className="bg-slate-100 border border-slate-300 text-slate-800 px-2 py-1 rounded text-sm font-black tracking-widest print:border-none print:p-0">
                                                        {platNomor}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-sm font-medium text-slate-600 print:text-black">
                                                    {formatWaktu(trx.waktu_masuk)}
                                                </td>
                                                <td className="p-4 text-sm font-medium text-slate-600 print:text-black">
                                                    {formatWaktu(trx.waktu_keluar)}
                                                </td>
                                                <td className="p-4 text-sm font-bold text-slate-800 print:text-black">
                                                    {trx.durasi_jam > 0 ? `${trx.durasi_jam} Jam` : '-'}
                                                </td>
                                                <td className="p-4 font-black text-slate-800 text-lg print:text-black">
                                                    {trx.biaya_total > 0 ? `Rp ${trx.biaya_total.toLocaleString('id-ID')}` : '-'}
                                                </td>
                                                <td className="p-4 text-center">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider print:border print:bg-transparent ${
                                                        trx.status === 'selesai' ? 'bg-green-100 text-green-700 print:text-black' : 'bg-blue-100 text-blue-700 print:text-black'
                                                    }`}>
                                                        {trx.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
};

export default LaporanPage;