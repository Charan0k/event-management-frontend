// src/pages/RespondRSVPPage.js
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle, FaQuestionCircle, FaSpinner, FaInfoCircle } from 'react-icons/fa';

const RespondRSVPPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [invite, setInvite] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (!token) {
            setError('Invitation token is missing.');
            setLoading(false);
            return;
        }
        fetch(`${process.env.REACT_APP_API_BASE_URL}/rsvp/${token}`)
            .then(res => {
                if (!res.ok) throw new Error('Invalid or expired invitation.');
                return res.json();
            })
            .then(data => setInvite(data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [token]);

    const handleResponse = async (response) => {
        try {
            const res = await fetch(`${process.env.REACT_APP_API_BASE_URL}/rsvp/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ response }),
            });

            // NEW: Handle the case where the user has already responded
            if (res.status === 409) {
                const data = await res.json();
                setError(data.message); // Show the "already responded" message
                return;
            }

            if (!res.ok) throw new Error('Failed to submit response.');

            setSubmitted(true);
        } catch (err) {
            setError('Failed to submit your response. Please try again.');
        }
    };

    if (loading) return <div className="text-center p-10"><FaSpinner className="animate-spin text-4xl mx-auto" /></div>;

    // UPDATED: Check for an existing response as soon as data loads
    if (invite && invite.currentRsvp !== 'Invited') {
        return (
            <div className="container mx-auto max-w-2xl text-center p-10 mt-10 bg-surface rounded-lg shadow-lg">
                <FaInfoCircle className="text-blue-500 text-5xl mx-auto mb-4" />
                <h1 className="text-2xl font-bold">Response Already Recorded</h1>
                <p className="text-lg mt-2">You have already responded as: <span className="font-bold">{invite.currentRsvp}</span></p>
            </div>
        );
    }

    if (error) return <div className="text-center text-red-600 p-10">{error}</div>;

    if (submitted) {
        return (
            <div className="container mx-auto max-w-2xl text-center p-10 mt-10 bg-surface rounded-lg shadow-lg">
                <FaCheckCircle className="text-green-500 text-5xl mx-auto mb-4" />
                <h1 className="text-2xl font-bold">Thank you for your response!</h1>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-2xl text-center p-10 mt-10 bg-surface rounded-lg shadow-lg">
            <p className="text-lg">Hello, <span className="font-bold">{invite.guestName}</span>!</p>
            <h1 className="text-3xl font-bold my-4">You are invited to {invite.eventName}</h1>
            <p className="text-text-secondary mb-8">Please let us know if you will be attending.</p>
            <div className="flex justify-center space-x-4">
                <button onClick={() => handleResponse('Yes')} className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg shadow-md hover:bg-green-600">
                    <FaCheckCircle /> Yes, I will attend
                </button>
                <button onClick={() => handleResponse('No')} className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600">
                    <FaTimesCircle /> No, I cannot make it
                </button>
                <button onClick={() => handleResponse('Maybe')} className="flex items-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-lg shadow-md hover:bg-yellow-600">
                    <FaQuestionCircle /> Maybe
                </button>
            </div>
        </div>
    );
};

export default RespondRSVPPage;