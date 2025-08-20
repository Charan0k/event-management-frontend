// src/components/PreviewModal.js
import React from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';

const PreviewModal = ({ isOpen, onClose, imageDataUrl }) => {
    if (!isOpen) {
        return null;
    }

    return ReactDOM.createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 z-[9998] flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.8, y: -50 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.8, y: -50 }}
                    className="bg-white p-4 rounded-lg shadow-2xl relative max-w-5xl w-full"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center pb-2 mb-2 border-b">
                        <h2 className="text-xl font-bold text-text-primary">Certificate Preview</h2>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                            <FaTimes size={24} />
                        </button>
                    </div>
                    <div className="overflow-auto" style={{ maxHeight: '85vh' }}>
                        <img src={imageDataUrl} alt="Certificate Preview" className="w-full h-auto" />
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};

export default PreviewModal;