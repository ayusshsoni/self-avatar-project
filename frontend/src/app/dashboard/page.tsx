'use client';

import { useAuth } from '@/lib/auth';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Loading...</div>;
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-purple-400">Dashboard</h1>
                    <button
                        onClick={logout}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-200"
                    >
                        Logout
                    </button>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold mb-4">Welcome, {user.full_name}!</h2>
                    <p className="text-gray-400">Email: {user.email}</p>
                    <div className="mt-6">
                        <p className="text-gray-300">
                            Your study materials will appear here. Start by uploading your notes!
                        </p>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div
                                onClick={() => router.push('/dashboard/notes')}
                                className="bg-gray-700 p-4 rounded border border-gray-600 hover:border-purple-500 cursor-pointer transition"
                            >
                                <h3 className="font-bold text-lg mb-2">Upload Notes</h3>
                                <p className="text-sm text-gray-400">Scan and upload your handwritten notes.</p>
                            </div>
                            <div className="bg-gray-700 p-4 rounded border border-gray-600 hover:border-purple-500 cursor-pointer transition">
                                <h3 className="font-bold text-lg mb-2">Record Voice</h3>
                                <p className="text-sm text-gray-400">Train your AI voice model.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
