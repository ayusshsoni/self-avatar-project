'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

export default function RegisterPage() {
    const [errorMessage, setErrorMessage] = useState('');
    const { register, handleSubmit, formState: { errors } } = useForm();
    const { register: registerUser } = useAuth();

    const onSubmit = async (data: any) => {
        setErrorMessage('');

        // Log and validate password client-side to avoid sending bad values
        const password = data.password;
        console.log('Password length (chars):', password?.length);
        console.log('Password value:', password);
        const bytes = password ? new TextEncoder().encode(password).length : 0;
        console.log('Password length (bytes):', bytes);

        if (!password || password.length === 0) {
            setErrorMessage('Password is required');
            return;
        }
        if (bytes > 72) {
            setErrorMessage('Password must be 72 bytes or fewer');
            return;
        }

        try {
            await registerUser(data.email, data.password, data.fullName);
        } catch (error: any) {
            console.error('Registration failed', error);
            const message = error.message || error.response?.data?.detail || 'Registration failed';
            setErrorMessage(message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-3xl font-bold mb-6 text-center text-purple-400">Create Account</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {errorMessage && (
                        <div className="bg-red-600 text-white p-2 rounded mb-2 text-center">{errorMessage}</div>
                    )}
                    <div>
                        <label className="block text-sm font-medium mb-1">Full Name</label>
                        <input
                            {...register('fullName', { required: true })}
                            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-purple-500 focus:outline-none"
                            type="text"
                        />
                        {errors.fullName && <span className="text-red-500 text-sm">Full Name is required</span>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input
                            {...register('email', { required: true })}
                            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-purple-500 focus:outline-none"
                            type="email"
                        />
                        {errors.email && <span className="text-red-500 text-sm">Email is required</span>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Password</label>
                        <input
                            {...register('password', { required: true })}
                            maxLength={72}
                            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-purple-500 focus:outline-none"
                            type="password"
                        />
                        {errors.password && <span className="text-red-500 text-sm">Password is required</span>}
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition duration-200"
                    >
                        Register
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <Link href="/login" className="text-purple-400 hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
