/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';

// Mendefinisikan tipe data sesuai dengan yang dikirim Golang
interface DashboardStats {
    kendaraan_parkir: number;
    total_kapasitas: number;
    pendapatan_hari_ini: number;
    area_aktif: number;
}

const DashboardPage: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Ambil "KTP" dari brankas lokal
                const token = localStorage.getItem('token');

                const response = await fetch('http://localhost:8080/api/transactions/stats/dashboard', {
                    headers: {
                        'Authorization': `Bearer ${token}` // Sertakan KTP saat mengetuk pintu server
                    }
                });

                const result = await response.json();

                if (!response.ok) throw new Error(result.error || "Gagal memuat data statistik");

                setStats(result.data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();

        // Opsional: Buat data refresh otomatis setiap 10 detik agar terkesan sangat "Live"
        const interval = setInterval(fetchStats, 10000);
        return () => clearInterval(interval);
    }, []);

    if (loading && !stats) return <div className="p-10 text-center text-slate-500 font-bold animate-pulse">Memuat Data Server...</div>;
    if (error) return <div className="p-10 text-center text-red-500 font-bold">❌ Error: {error}</div>;

    return (
        <div className="space-y-6 animate-fade-in-up">

            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-lg shadow-blue-500/30">
                <h1 className="text-3xl font-bold mb-2">Selamat Datang di Command Center! 🚀</h1>
                <p className="text-blue-100 opacity-90">Pantau aktivitas parkir, kelola area, dan tinjau pendapatan secara real-time dari satu tempat.</p>
            </div>

            {/* Stats Grid - SEKARANG MENGGUNAKAN DATA DINAMIS! */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Card 1: Kapasitas Parkir */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-6 transition-transform hover:-translate-y-1">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner
            ${stats?.kendaraan_parkir === stats?.total_kapasitas ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                        🚘
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Kendaraan Parkir</p>
                        <h3 className="text-4xl font-black text-slate-800">
                            {stats?.kendaraan_parkir || 0}
                            <span className="text-lg text-slate-400 font-medium ml-2">/ {stats?.total_kapasitas || 0}</span>
                        </h3>
                    </div>
                </div>

                {/* Card 2: Pendapatan */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-6 transition-transform hover:-translate-y-1">
                    <div className="w-16 h-16 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center text-3xl shadow-inner">
                        💵
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Pendapatan Hari Ini</p>
                        <h3 className="text-3xl font-black text-slate-800">
                            Rp {(stats?.pendapatan_hari_ini || 0).toLocaleString('id-ID')}
                        </h3>
                    </div>
                </div>

                {/* Card 3: Master Area */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-6 transition-transform hover:-translate-y-1">
                    <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center text-3xl shadow-inner">
                        🅿️
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Area Aktif</p>
                        <h3 className="text-3xl font-black text-slate-800">
                            {stats?.area_aktif || 0}
                            <span className="text-lg text-slate-400 font-medium ml-2">Zona</span>
                        </h3>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DashboardPage;