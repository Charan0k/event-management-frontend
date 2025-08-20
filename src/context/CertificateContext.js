// src/context/CertificateContext.js
import React, { createContext, useState, useContext } from 'react';

const CertificateContext = createContext();

export const useCertificate = () => useContext(CertificateContext);

export const CertificateProvider = ({ children }) => {
    // State will be an object where keys are event IDs
    // e.g., { '3': { 'Singing Competition': [ ...winners... ] } }
    const [selectionsByEvent, setSelectionsByEvent] = useState({});

    const updateSelections = (eventId, competitionName, winners) => {
        setSelectionsByEvent(prev => ({
            ...prev,
            [eventId]: {
                ...(prev[eventId] || {}),
                [competitionName]: winners,
            }
        }));
    };

    const getSelections = (eventId) => {
        return selectionsByEvent[eventId] || {};
    };

    const value = { getSelections, updateSelections };

    return (
        <CertificateContext.Provider value={value}>
            {children}
        </CertificateContext.Provider>
    );
};