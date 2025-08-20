// src/components/CompetitionSelectModal.js
import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

const CompetitionSelectModal = ({ isOpen, onClose, onConfirm, competitions }) => {
    const [selectedCompetition, setSelectedCompetition] = useState('none');

    if (!isOpen) return null;

    const handleConfirm = () => {
        onConfirm(selectedCompetition);
    };

    return ReactDOM.createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                    className="bg-surface rounded-lg shadow-xl w-full max-w-lg relative"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-5 border-b">
                        <h2 className="text-xl font-bold">Participate in a Competition</h2>
                        <p className="text-sm text-text-secondary">Please select an option below.</p>
                        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><FaTimes /></button>
                    </div>
                    <div className="p-6">
                        <label htmlFor="competition-select" className="block text-sm font-medium text-gray-700">Available Competitions / Games</label>
                        <select 
                            id="competition-select"
                            value={selectedCompetition}
                            onChange={(e) => setSelectedCompetition(e.target.value)}
                            className="mt-1 form-select w-full rounded-md"
                        >
                            <option value="none">Not participating in any competition</option>
                            {competitions.map(comp => <option key={comp} value={comp}>{comp}</option>)}
                        </select>
                    </div>
                    <div className="p-4 bg-slate-50 flex justify-end space-x-3">
                        <button onClick={onClose} className="px-4 py-2 rounded-md border">Cancel</button>
                        <button onClick={handleConfirm} className="px-4 py-2 rounded-md bg-primary text-white hover:bg-primary-hover">Confirm Registration</button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};
export default CompetitionSelectModal;