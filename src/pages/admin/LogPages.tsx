// src/pages/admin/LogPage.tsx
import React, { useState, useEffect } from 'react';

// Menambahkan field waktu_aktivitas dan created_at (opsional) agar aman
interface LogEntry {
    id: number;
    id_user: number;
    aktivitas: string;
    waktu_aktivitas?: string;
    created_at?: string;
}

const LogPage: React.FC = () => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    // ==========================================
    // HELPER: Format Waktu (Tanggal + Jam Rapi)
    // ==========================================
    const formatWaktuLengkap = (isoString?: string) => {
        if (!isoString) return '-';

        const dateObj = new Date(isoString);

        // Validasi tambahan jika tanggal ternyata Invalid
        if (isNaN(dateObj.getTime())) return 'Waktu Tidak Valid';

        return dateObj.toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short', // ex: Jan, Feb, Mar
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit', // Ditambah detik agar log lebih presisi
        }) + ' WIB';
    };

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:8080/api/transactions/logs', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await response.json();

                if (response.ok) {
                    setLogs(result.data || []);
                }
            } catch (err) {
                console.error("Gagal mengambil log:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Audit Trail / Log Aktivitas</h1>
                    <p className="text-slate-500 text-sm mt-1">Rekam jejak seluruh tindakan petugas di dalam sistem.</p>
                </div>
                <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-bold border border-blue-100">
                    Sistem Monitoring Aktif
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className="p-10 text-center animate-pulse font-bold text-slate-400">Menarik data log...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-xs tracking-wider">
                                    <th className="p-5 font-bold">Waktu Aktivitas</th>
                                    <th className="p-5 font-bold">User ID</th>
                                    <th className="p-5 font-bold">Deskripsi Aktivitas</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {logs.length === 0 ? (
                                    <tr><td colSpan={3} className="p-10 text-center text-slate-400">Belum ada aktivitas tercatat.</td></tr>
                                ) : (
                                    logs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                            {/* 👇 Memanggil Helper Waktu di sini */}
                                            <td className="p-5 text-sm font-medium text-slate-500 italic">
                                                {formatWaktuLengkap(log.waktu_aktivitas || log.created_at)}
                                            </td>
                                            <td className="p-5 font-bold text-slate-700">
                                                <span className="bg-slate-100 px-2 py-1 rounded">User #{log.id_user}</span>
                                            </td>
                                            <td className="p-5 text-slate-800 font-medium">
                                                {log.aktivitas.includes("Check-In") ? "🟢 " : (log.aktivitas.includes("Check-Out") ? "🔴 " : "🔵 ")}
                                                {log.aktivitas}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LogPage;