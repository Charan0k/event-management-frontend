// src/components/DetailsListModal.js
import React from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

const DetailsListModal = ({ isOpen, onClose, title, items }) => {
    // Render nothing if the modal is not open
    if (!isOpen) return null;

    // A helper function to render different types of list items
    const renderItemContent = (item) => {
        if (item.task) { // This is a Volunteer
            return (
                <div className="flex justify-between items-center w-full">
                    <span>{item.name}</span>
                    <span className="text-sm bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">{item.task}</span>
                </div>
            );
        }
        if (item.rsvp) { // This is a Guest
            return (
                <div className="flex justify-between items-center w-full">
                    <div>
                        <span>{item.name}</span>
                        <span className="text-sm text-text-secondary ml-2">({item.email})</span>
                    </div>
                    <span className={`font-bold text-sm px-2 py-0.5 rounded-full ${
                        item.rsvp === 'Yes' ? 'bg-green-100 text-green-700' :
                        item.rsvp === 'No' ? 'bg-red-100 text-red-700' :
                        item.rsvp === 'Invited' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                    }`}>
                        {item.rsvp === 'Invited' ? 'Pending' : item.rsvp}
                    </span>
                </div>
            );
        }
        // This is now an explicit check for a Participant
        if (item.registeredCompetition) {
            return (
                <div className="flex justify-between items-center w-full">
                    <span>{item.name}</span>
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">{item.registeredCompetition}</span>
                </div>
            );
        }
        // Fallback for any other case (e.g., old data without a competition choice)
        return <span>{item.name}</span>;
    };

    return ReactDOM.createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/70 z-[9998] flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, y: -20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: -20 }}
                    className="bg-surface rounded-lg shadow-xl w-full max-w-2xl relative"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-5 border-b border-border-color flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-text-primary">{title}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <FaTimes size={20} />
                        </button>
                    </div>

                    <div className="p-6 max-h-[60vh] overflow-y-auto">
                        {/* NEW: Dynamic headers for the list */}
                        {(() => {
                            if (!items || items.length === 0) return null;
                            const firstItem = items[0];

                            let headers = <span className="font-semibold text-sm text-text-secondary">Name</span>; // Default

                            if (firstItem.task) { // Volunteer headers
                                headers = <>
                                    <span className="font-semibold text-sm text-text-secondary">Volunteer Name</span>
                                    <span className="font-semibold text-sm text-text-secondary">Assigned Task</span>
                                </>;
                            } else if (firstItem.rsvp) { // Guest headers
                                headers = <>
                                    <span className="font-semibold text-sm text-text-secondary">Guest Details</span>
                                    <span className="font-semibold text-sm text-text-secondary">RSVP Status</span>
                                </>;
                            } else if (firstItem.registeredCompetition) { // Participant headers
                                headers = <>
                                    <span className="font-semibold text-sm text-text-secondary">Participant Name</span>
                                    <span className="font-semibold text-sm text-text-secondary">Registered Activity</span>
                                </>;
                            }

                            return (
                                <div className="flex justify-between items-center px-3 pb-2 border-b mb-2">
                                    {headers}
                                </div>
                            );
                        })()}

                        {items.length > 0 ? (
                            <ul className="space-y-2">
                                {items.map((item, index) => (
                                    <li key={item.id || index} className="flex items-center bg-slate-100 p-3 rounded-md text-gray-800">
                                        {renderItemContent(item)}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-text-secondary text-center py-4">No data to display.</p>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};

export default DetailsListModal;