// src/components/NotificationModal.js
import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaPaperPlane } from 'react-icons/fa';

const NotificationModal = ({ isOpen, onClose, onSend, parentCount, eventTitle }) => {
    const [message, setMessage] = useState(`Reminder: The event "${eventTitle}" is approaching. We look forward to seeing you there!`);
    // NEW: State for the optional image URL
    const [imageUrl, setImageUrl] = useState('');
    const [isSending, setIsSending] = useState(false);

    if (!isOpen) return null;

    const handleSend = async () => {
        setIsSending(true);
        // Pass both the message and imageUrl to the handler
        await onSend({ message, imageUrl });
        setIsSending(false);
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
                        <h2 className="text-xl font-bold">Send WhatsApp Notification</h2>
                        <p className="text-sm text-text-secondary">
                            This message will be sent to {parentCount} registered parent(s).
                        </p>
                        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><FaTimes /></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message Content</label>
                            <textarea
                                id="message"
                                rows="5"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="mt-1 form-textarea w-full rounded-md"
                                placeholder="Enter your message..."
                            />
                        </div>
                        {/* NEW: Input field for the image URL */}
                        <div>
                            <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">Image URL (Optional)</label>
                            <input
                                type="url"
                                id="imageUrl"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                className="mt-1 form-input w-full rounded-md"
                                placeholder="https://i.imgur.com/your-image.png"
                            />
                             <p className="text-xs text-gray-500 mt-1">Upload an image to a site like Imgur and paste the direct link here.</p>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-50 flex justify-end space-x-3">
                        <button onClick={onClose} className="px-4 py-2 rounded-md border">Cancel</button>
                        <button onClick={handleSend} disabled={isSending || parentCount === 0} className="px-4 py-2 rounded-md bg-primary text-white hover:bg-primary-hover flex items-center disabled:bg-gray-400">
                           <FaPaperPlane className="mr-2" />
                           {isSending ? 'Sending...' : `Send to ${parentCount} Parent(s)`}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};
export default NotificationModal;