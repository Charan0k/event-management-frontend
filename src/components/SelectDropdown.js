// src/components/SelectDropdown.js
import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { motion } from 'framer-motion';

const SelectDropdown = ({ options, value, onChange, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState(null);
    const inputRef = useRef(null); // Ref for the input element
    const menuRef = useRef(null); // Ref for the dropdown menu

    // --- POSITIONING LOGIC ---
    const calculatePosition = () => {
        if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            setCoords({
                left: rect.left,
                top: rect.bottom + window.scrollY + 4, // Position below the input with a small gap
                width: rect.width,
            });
        }
    };

    // --- EVENT HANDLERS ---
    const handleFocus = () => {
        calculatePosition();
        setIsOpen(true);
    };

    const handleSelect = (option) => {
        onChange(option); // Use the onChange prop from the parent
        setIsOpen(false);
        if(inputRef.current) {
            inputRef.current.blur(); // Unfocus the input after selection
        }
    };

    // --- LIFECYCLE FOR CLOSING DROPDOWN ---
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Close if the click is outside both the input and the menu
            if (
                inputRef.current && !inputRef.current.contains(event.target) &&
                menuRef.current && !menuRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // --- FILTERING AND "CREATE" LOGIC ---
    const safeValue = value || '';
    const filteredOptions = options.filter(option =>
        option.toLowerCase().includes(safeValue.toLowerCase())
    );
    const showCreateOption = safeValue && !options.some(opt => opt.toLowerCase() === safeValue.toLowerCase());

    return (
        <div className="relative w-full">
            {/* This is the main input field the user interacts with */}
            <input
                ref={inputRef}
                type="text"
                value={safeValue}
                onChange={(e) => onChange(e.target.value)}
                onFocus={handleFocus}
                placeholder={placeholder}
                className="form-input w-full rounded-md border-border-color focus:ring-primary focus:border-primary"
                autoComplete="off"
            />

            {/* The Portal renders the dropdown menu into the document.body */}
            {isOpen && ReactDOM.createPortal(
                <motion.div
                    ref={menuRef}
                    style={{
                        position: 'absolute',
                        top: `${coords.top}px`,
                        left: `${coords.left}px`,
                        width: `${coords.width}px`,
                    }}
                    initial={{ opacity: 0, scale: 0.98, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -5 }}
                    transition={{ duration: 0.15 }}
                    className="z-[9999] bg-white rounded-md shadow-lg border border-border-color"
                >
                    <ul className="max-h-56 overflow-y-auto py-1">
                        {/* Render filtered options */}
                        {filteredOptions.map(option => (
                            <li
                                key={option}
                                onClick={() => handleSelect(option)}
                                className="px-4 py-2 text-text-primary hover:bg-slate-100 cursor-pointer"
                            >
                                {option}
                            </li>
                        ))}
                        
                        {/* Render "Create new" option if applicable */}
                        {showCreateOption && (
                            <li
                                onClick={() => handleSelect(value)}
                                className="px-4 py-2 text-primary font-semibold hover:bg-blue-50 cursor-pointer border-t border-border-color"
                            >
                                Create and use "{value}"
                            </li>
                        )}

                        {/* Message for no results */}
                        {filteredOptions.length === 0 && !showCreateOption && (
                            <li className="px-4 py-2 text-text-secondary">No matching tasks found.</li>
                        )}
                    </ul>
                </motion.div>,
                document.body
            )}
        </div>
    );
};

export default SelectDropdown;