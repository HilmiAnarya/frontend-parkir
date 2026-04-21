/* eslint-disable react-hooks/rules-of-hooks */
import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';

const AdminLayout: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [userData, setUserData] = useState<{ nama: string; role: string } | null>(null);

    // 1. SATPAM FRONTEND: Cek apakah ada Token JWT
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (token) {
            const storedUser = localStorage.getItem('userData');
            if (storedUser) setUserData(JSON.parse(storedUser));
        }
    }, [token]);

    // Jika tidak ada token, tendang ke login!
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const handleLogout = async () => {
        try {
            // (Opsional) Beritahu Backend bahwa kita logout
            await fetch('http://localhost:8080/api/users/logout', { method: 'POST' });
        } catch (e) {
            console.error(e);
        } finally {
            // Yang paling penting: Hapus "KTP" dari browser!
            localStorage.removeItem('token');
            localStorage.removeItem('userData');
            navigate('/login');
        }
    };

    const menuItems = [
    // Dashboard: Owner boleh melihat statistik bisnis
    { path: '/admin', icon: '📊', label: 'Dashboard', roles: ['admin', 'owner'] },
    
    { path: '/admin/users', icon: '👥', label: 'Manajemen User', roles: ['admin'] },
    // Master Data: Owner tidak boleh mengubah (Read-only mindset)
    { path: '/admin/area', icon: '🅿️', label: 'Master Area', roles: ['admin'] },
    { path: '/admin/tarif', icon: '💰', label: 'Master Tarif', roles: ['admin'] },
    
    // Laporan: Owner wajib melihat ini untuk rekapitulasi
    { path: '/admin/laporan', icon: '🖨️', label: 'Laporan Transaksi', roles: ['admin', 'owner'] },   
    
    // Audit Log: Khusus Admin untuk pelacakan teknis
    { path: '/admin/logs', icon: '📜', label: 'Audit Log', roles: ['admin'] },
    
    // Shortcut Petugas (Kasir/Kiosk tidak muncul untuk Owner)
    { path: '/kasir', icon: '🖥️', label: 'Buka Pos Kasir', roles: ['petugas'], external: true },
    { path: '/kiosk/motor', icon: '🏍️', label: 'Buka Kiosk Motor', roles: ['petugas'], external: true },
    { path: '/kiosk/mobil', icon: '🚗', label: 'Buka Kiosk Mobil', roles: ['petugas'], external: true },
    ];

    // Filter menu berdasarkan role user yang sedang login
    // Asumsi default 'petugas' jika role belum terbaca agar aman
    const userRole = userData?.role?.toLowerCase() || 'petugas';
    const filteredMenu = menuItems.filter(item => item.roles.includes(userRole));

    // Redirect pintar: Jika petugas mencoba masuk ke URL /admin (Dashboard), lempar ke /admin/laporan
    useEffect(() => {
        if (userRole === 'petugas' && location.pathname === '/admin') {
            navigate('/admin/laporan', { replace: true });
        }
    }, [userRole, location.pathname, navigate]);

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">

            {/* SIDEBAR */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20 transition-all">
                {/* ... (Logo Area tetap sama) ... */}

                {/* Menu Items yang sudah di-filter */}
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                    {filteredMenu.map((item) => {
                        const isActive = location.pathname === item.path;

                        // Jika menu adalah link eksternal (Kasir/Kiosk), gunakan tag <a> biasa
                        if (item.external) {
                            return (
                                <a
                                    key={item.path}
                                    href={item.path}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-green-400 border border-transparent hover:border-slate-700"
                                >
                                    <span className="text-xl">{item.icon}</span>
                                    <span className="font-medium">{item.label}</span>
                                    <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded">Tab Baru</span>
                                </a>
                            );
                        }

                        // Menu internal dashboard biasa
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                                    }`}
                            >
                                <span className="text-xl">{item.icon}</span>
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Info & Logout (Bottom) */}
                <div className="p-4 border-t border-slate-800">
                    <div className="bg-slate-800 rounded-xl p-4 flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-blue-400 font-bold uppercase">
                                {userData?.nama?.charAt(0) || 'A'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-bold text-white truncate">{userData?.nama || 'Administrator'}</p>
                                <p className="text-xs text-blue-400 font-medium uppercase">{userData?.role || 'Admin'}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full py-2 bg-red-500/10 text-red-400 rounded-lg text-sm font-bold hover:bg-red-500 hover:text-white transition-all"
                        >
                            LOGOUT
                        </button>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">

                {/* NAVBAR */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 z-10 sticky top-0">
                    <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wide">
                        {menuItems.find(m => m.path === location.pathname)?.label || 'Admin Panel'}
                    </h2>

                    <div className="flex items-center gap-4">
                        <div className="px-4 py-2 bg-slate-100 rounded-full text-sm font-medium text-slate-600 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            Sistem Aktif
                        </div>
                    </div>
                </header>

                {/* KONTEN HALAMAN (Berubah-ubah sesuai route) */}
                <main className="flex-1 overflow-y-auto p-8 bg-slate-50 relative">
                    <Outlet /> {/* 👈 Di sinilah komponen Dashboard / Master Data akan dirender */}
                </main>
            </div>

        </div>
    );
};

export default AdminLayout;