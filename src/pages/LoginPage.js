// src/pages/LoginPage.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to login.');
            }
            login(data);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        // UPDATED: This container now centers the content on the page
        <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-4xl flex flex-row bg-surface rounded-xl shadow-2xl overflow-hidden"
            >
                {/* Left Side: Form */}
                <div className="w-full md:w-1/2 p-8 md:p-12">
                    <h2 className="text-3xl font-bold text-text-primary mb-2">Welcome Back!</h2>
                    <p className="text-text-secondary mb-8">Please sign in to continue.</p>
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && <p className="text-red-500 text-center p-2 bg-red-50 rounded-md">{error}</p>}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email address</label>
                            <input id="email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="form-input w-full mt-1" />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <input id="password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="form-input w-full mt-1" />
                        </div>
                        <button type="submit" className="w-full bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-hover transition-colors duration-300">
                            Sign in
                        </button>
                        <p className="text-center text-sm text-gray-600">
                            Not a member yet?{' '}
                            <Link to="/register" className="font-medium text-primary hover:text-primary-hover">
                                Register now
                            </Link>
                        </p>
                    </form>
                </div>

                {/* Right Side: Image */}
                <div className="hidden md:block md:w-1/2 bg-slate-200 p-8">
                    <img src="/login-image.png" alt="Events Illustration" className="w-full h-full object-cover rounded-lg"/>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;