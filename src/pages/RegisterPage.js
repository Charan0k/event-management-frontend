// src/pages/RegisterPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { findStudent } from '../api/studentApi';

const RegisterPage = () => {
    const [role, setRole] = useState(null); // 'student', 'parent', or null
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: '',
        phone: '',
        studentClass: '10', // Default class
        section: 'A',      // Default section
        rollNumber: '',
    });
    const [error, setError] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationError, setVerificationError] = useState('');
    const navigate = useNavigate();

    // This effect runs when student details (class, section, roll no) change
    useEffect(() => {
        // Use a timer to "debounce" the API call
        const timer = setTimeout(() => {
            if (role === 'student' && formData.studentClass && formData.section && formData.rollNumber) {
                verifyStudent();
            }
        }, 800); // Wait 800ms after user stops typing

        return () => clearTimeout(timer); // Cleanup the timer
    }, [formData.studentClass, formData.section, formData.rollNumber, role]);


    const verifyStudent = async () => {
        setIsVerifying(true);
        setVerificationError('');
        try {
            const result = await findStudent({
                studentClass: formData.studentClass,
                section: formData.section,
                rollNumber: formData.rollNumber
            });
            if (result.success) {
                setFormData(prev => ({ ...prev, name: result.name }));
            } else {
                setFormData(prev => ({ ...prev, name: '' }));
                setVerificationError(result.message);
            }
        } catch (err) {
            setVerificationError('An error occurred during verification.');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleChange = (e) => {
        setError('');
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRoleSelect = (selectedRole) => {
        setRole(selectedRole);
        setFormData(prev => ({ ...prev, role: selectedRole }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to register.');
            }
            alert('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            setError(err.message);
        }
    };
    
    const renderFormContent = () => {
        if (!role) {
            return (
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-text-primary mb-2">Join Us</h2>
                    <p className="text-text-secondary mb-8">Please select your role to begin registration.</p>
                    <div className="space-y-4">
                        <button onClick={() => handleRoleSelect('student')} className="w-full text-lg bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-hover">Register as a Student</button>
                        <button onClick={() => handleRoleSelect('parent')} className="w-full text-lg bg-emerald-500 text-white font-bold py-3 px-4 rounded-md hover:bg-emerald-600">Register as a Parent</button>
                    </div>
                </div>
            );
        }

        if (role === 'parent') {
        return (
            <>
                <h2 className="text-3xl font-bold text-text-primary mb-2">Parent Registration</h2>
                <form className="space-y-4" onSubmit={handleSubmit}>
                    {error && <p className="text-red-500 text-center p-2 bg-red-50 rounded-md">{error}</p>}
                     <div>
                        <label htmlFor="name" className="block text-sm font-medium">Full Name</label>
                        <input id="name" name="name" type="text" required onChange={handleChange} className="form-input w-full mt-1" />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium">Email address</label>
                        <input id="email" name="email" type="email" required onChange={handleChange} className="form-input w-full mt-1" />
                    </div>
                    {/* NEW: Phone number field for parents */}
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium">Phone Number (for WhatsApp)</label>
                        <input id="phone" name="phone" type="tel" required onChange={handleChange} className="form-input w-full mt-1" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium">Password</label>
                        <input id="password" name="password" type="password" required onChange={handleChange} className="form-input w-full mt-1" />
                    </div>
                    <button type="submit" className="w-full btn-primary">Create Account</button>
                </form>
            </>
        );
    }

        if (role === 'student') {
            return (
                 <>
                    <h2 className="text-3xl font-bold text-text-primary mb-2">Student Registration</h2>
                    <p className="text-text-secondary mb-6">First, please verify your student details.</p>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        {error && <p className="text-red-500 text-center p-2 bg-red-50 rounded-md">{error}</p>}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="studentClass" className="block text-sm font-medium">Class</label>
                                <select id="studentClass" name="studentClass" onChange={handleChange} value={formData.studentClass} className="form-select w-full mt-1">
                                    <option>10</option>
                                    <option>11</option>
                                    <option>12</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="section" className="block text-sm font-medium">Section</label>
                                <select id="section" name="section" onChange={handleChange} value={formData.section} className="form-select w-full mt-1">
                                    <option>A</option>
                                    <option>B</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="rollNumber" className="block text-sm font-medium">Roll Number</label>
                                <input id="rollNumber" name="rollNumber" type="text" required onChange={handleChange} className="form-input w-full mt-1" />
                            </div>
                        </div>
                        
                        {isVerifying && <p className="text-sm text-blue-600">Verifying student...</p>}
                        {verificationError && <p className="text-sm text-red-600">{verificationError}</p>}
                        
                        <AnimatePresence>
                        {formData.name && (
                             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 pt-4 border-t">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium">Full Name</label>
                                    <input id="name" name="name" type="text" readOnly value={formData.name} className="form-input w-full mt-1 bg-slate-100" />
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium">Enter Email for Login</label>
                                    <input id="email" name="email" type="email" required onChange={handleChange} className="form-input w-full mt-1" />
                                </div>
                                <div>
                                    <label htmlFor="password" className="block text-sm font-medium">Create Password</label>
                                    <input id="password" name="password" type="password" required onChange={handleChange} className="form-input w-full mt-1" />
                                </div>
                                <button type="submit" className="w-full bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-hover">Create Account</button>
                            </motion.div>
                        )}
                        </AnimatePresence>
                    </form>
                </>
            );
        }
    };
    
    return (
        <div className="flex items-center justify-center py-12 px-4">
            {/* UPDATED: The main container is now simpler and centers a single card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md bg-surface rounded-xl shadow-2xl p-8"
            >
                {role && (
                    <button onClick={() => setRole(null)} className="text-sm text-primary hover:underline mb-4">
                        &larr; Back to role selection
                    </button>
                )}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={role || 'selection'}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                    >
                        {renderFormContent()}
                    </motion.div>
                </AnimatePresence>
                
                <p className="text-center text-sm text-gray-600 pt-6 mt-6 border-t">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
                        Sign in
                    </Link>
                </p>
            </motion.div>
        </div>
    );
};

export default RegisterPage;