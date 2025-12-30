'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { Note } from '@/types/note';
import { useForm } from 'react-hook-form';

export default function NotesPage() {
    const { user, loading } = useAuth();
    const [notes, setNotes] = useState<Note[]>([]);
    const { register, handleSubmit, reset } = useForm();
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (user) {
            fetchNotes();
        }
    }, [user]);

    const fetchNotes = async () => {
        try {
            const response = await api.get('/notes/');
            setNotes(response.data);
        } catch (error) {
            console.error('Failed to fetch notes', error);
        }
    };

    const onSubmit = async (data: any) => {
        if (!data.file[0]) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('file', data.file[0]);

        try {
            await api.post('/notes/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            reset();
            fetchNotes();
        } catch (error) {
            console.error('Failed to upload note', error);
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const generateAudio = async (noteId: number) => {
        try {
            await api.post(`/notes/${noteId}/generate_audio`);
            alert('Audio generation started. It will appear shortly.');
            fetchNotes(); // Refresh to check status
        } catch (error) {
            console.error('Failed to generate audio', error);
            alert('Audio generation failed');
        }
    };

    const generateVideo = async (noteId: number) => {
        try {
            await api.post(`/notes/${noteId}/generate_video`);
            alert('Video generation started. It will appear shortly.');
            fetchNotes(); // Refresh to check status
        } catch (error) {
            console.error('Failed to generate video', error);
            alert('Video generation failed');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-8 text-purple-400">My Notes</h1>

                {/* Upload Form */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
                    <h2 className="text-xl font-semibold mb-4">Upload New Note</h2>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Title</label>
                            <input
                                {...register('title', { required: true })}
                                className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-purple-500 focus:outline-none"
                                type="text"
                                placeholder="e.g., Physics Chapter 1"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">File (Image/PDF)</label>
                            <input
                                {...register('file', { required: true })}
                                type="file"
                                accept="image/*,application/pdf"
                                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={uploading}
                            className={`bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition duration-200 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {uploading ? 'Uploading...' : 'Upload Note'}
                        </button>
                    </form>
                </div>

                {/* Notes List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {notes.map((note) => (
                        <div key={note.id} className="bg-gray-800 p-4 rounded-lg shadow border border-gray-700">
                            <h3 className="font-bold text-lg mb-2">{note.title}</h3>
                            <p className="text-xs text-gray-400 mb-4">Uploaded: {new Date(note.created_at).toLocaleDateString()}</p>

                            {/* OCR Result Display */}
                            {note.recognized_text ? (
                                <div className="mt-2">
                                    <div className="bg-gray-700 p-2 rounded text-sm text-gray-300 h-32 overflow-y-auto whitespace-pre-wrap font-mono mb-2">
                                        {note.recognized_text}
                                    </div>

                                    {/* Audio Controls */}
                                    {note.audio_path ? (
                                        <div className="mt-2">
                                            <audio controls className="w-full" src={`http://localhost:8001/${note.audio_path}`} />

                                            {/* Video Controls */}
                                            {note.video_path ? (
                                                <div className="mt-2">
                                                    <a href={`/dashboard/notes/${note.id}`} className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center text-sm font-bold py-2 px-2 rounded transition duration-200">
                                                        Watch Lecture
                                                    </a>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => generateVideo(note.id)}
                                                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-1 px-2 rounded transition duration-200"
                                                >
                                                    Generate Video
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => generateAudio(note.id)}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-bold py-1 px-2 rounded transition duration-200"
                                        >
                                            Generate Audio
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="bg-gray-700 h-32 flex items-center justify-center rounded text-gray-500 italic">
                                    Processing OCR...
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div >
    );
}
