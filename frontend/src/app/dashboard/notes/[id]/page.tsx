'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { Note } from '@/types/note';
import { useParams } from 'next/navigation';

export default function NoteDetailPage() {
    const { user, loading } = useAuth();
    const params = useParams();
    const [note, setNote] = useState<Note | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user && params.id) {
            fetchNote(params.id as string);
        }
    }, [user, params.id]);

    const fetchNote = async (id: string) => {
        try {
            // In a real app we might have a specific endpoint, but for now we can filter from the list 
            // or if the backend supports get by id (which we should verify/implement if missing).
            // Let's try to fetch all and find it first as a fallback, or implement get by id.
            // Actually, let's implement a direct fetch if possible. 
            // Looking at backend/app/api/api_v1/endpoints/notes.py, we only have create and list.
            // We should probably add a GET /notes/{id} endpoint or just filter client side for MVP.
            // Filtering client side is inefficient but works for MVP. 
            // BETTER: Let's add GET /notes/{id} to backend quickly. It's cleaner.

            // Wait, I'll stick to client side filtering for this specific file creation step 
            // to avoid context switching, but I will add the backend endpoint in the next step.
            // actually, let's assume I'll add the endpoint.
            const response = await api.get(`/notes/`);
            const found = response.data.find((n: Note) => n.id === parseInt(id));
            if (found) {
                setNote(found);
            } else {
                setError('Note not found');
            }
        } catch (error) {
            console.error('Failed to fetch note', error);
            setError('Failed to load note');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!user) return null;
    if (error) return <div className="text-red-500 p-8">{error}</div>;
    if (!note) return <div className="p-8 text-white">Loading note details...</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-purple-400">{note.title}</h1>
                    <a href="/dashboard/notes" className="text-gray-400 hover:text-white">← Back to Notes</a>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[80vh]">
                    {/* Left Panel: Video Player */}
                    <div className="bg-gray-800 rounded-lg p-4 flex flex-col">
                        <h2 className="text-xl font-semibold mb-4">Video Lecture</h2>
                        <div className="flex-grow bg-black rounded flex items-center justify-center overflow-hidden">
                            {note.video_path ? (
                                <video controls className="w-full h-full object-contain" src={`http://localhost:8001/${note.video_path}`} />
                            ) : (
                                <div className="text-gray-500 italic text-center">
                                    <p>No video generated yet.</p>
                                    <p className="text-sm mt-2">Go back to the dashboard to generate one.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Panel: Original Note & Transcript */}
                    <div className="bg-gray-800 rounded-lg p-4 flex flex-col overflow-hidden">
                        <div className="flex border-b border-gray-700 mb-4">
                            <button className="px-4 py-2 text-purple-400 border-b-2 border-purple-400 font-medium">Original Note</button>
                            {/* Future: Add Tab for Transcript */}
                        </div>

                        <div className="flex-grow overflow-y-auto bg-gray-700 rounded p-2">
                            {/* 
                                Displaying the original image. 
                                Since file_path is local backend path, we need to serve it.
                                We mounted /uploads, so if file_path is "uploads/foo.jpg", 
                                we can access it at http://localhost:8000/uploads/foo.jpg
                                BUT, file_path in DB is full relative path e.g. "uploads/file.jpg".
                             */}
                            <img
                                src={`http://localhost:8001/${note.file_path}`}
                                alt="Original Note"
                                className="w-full h-auto object-contain"
                            />

                            {note.recognized_text && (
                                <div className="mt-8 pt-8 border-t border-gray-600">
                                    <h3 className="text-lg font-semibold mb-2">Transcript</h3>
                                    <p className="whitespace-pre-wrap font-mono text-sm text-gray-300">
                                        {note.recognized_text}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
