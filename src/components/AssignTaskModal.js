// src/components/AssignTaskModal.js
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { predefinedTasks } from '../utils/taskData';
import SelectDropdown from './SelectDropdown';

const AssignTaskModal = ({ event, onClose, onSave }) => {
    const [tasks, setTasks] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const initialTasks = event.volunteers.reduce((acc, volunteer) => {
            acc[volunteer.id] = volunteer.task || '';
            return acc;
        }, {});
        setTasks(initialTasks);
    }, [event]);

    // This handler is now for both selecting and typing in the combobox
    const handleTaskChange = (volunteerId, newValue) => {
        setTasks(prev => ({ ...prev, [volunteerId]: newValue }));
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        
        // This logic correctly adds any new manually typed tasks to the global list
        Object.values(tasks).forEach(assignedTask => {
            const trimmedTask = assignedTask.trim();
            if (trimmedTask && !predefinedTasks.includes(trimmedTask)) {
                predefinedTasks.push(trimmedTask);
            }
        });
        
        await onSave(tasks);
        onClose(); // Close the modal after save completes
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, y: -20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: -20 }}
                    className="bg-surface rounded-lg shadow-xl w-full max-w-2xl relative"
                    onClick={(e) => e.stopPropagation()} 
                >
                    <div className="p-6 border-b border-border-color">
                        <h2 className="text-2xl font-bold text-text-primary">Assign Tasks for "{event.title}"</h2>
                        <p className="text-text-secondary">Select from the list or type a new task.</p>
                        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                            <FaTimes size={20} />
                        </button>
                    </div>

                    <div className="p-6 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-4">
                            {event.volunteers.length > 0 ? (
                                event.volunteers.map(volunteer => (
                                    <div key={volunteer.id} className="flex items-center space-x-4">
                                        <span className="font-semibold w-1/3">{volunteer.name}</span>
                                        {/* Using our fully functional combobox component */}
                                        <SelectDropdown
                                            options={predefinedTasks}
                                            value={tasks[volunteer.id]}
                                            onChange={(newValue) => handleTaskChange(volunteer.id, newValue)}
                                            placeholder="Select or type a task..."
                                        />
                                    </div>
                                ))
                            ) : (
                                <p className="text-text-secondary text-center py-4">No volunteers have signed up for this event yet.</p>
                            )}
                        </div>
                    </div>

                    <div className="p-6 bg-slate-50 border-t border-border-color flex justify-end space-x-4 rounded-b-lg">
                        <button onClick={onClose} className="px-4 py-2 rounded-md text-text-primary bg-white border border-border-color hover:bg-slate-100">
                            Cancel
                        </button>
                        <button 
                            onClick={handleSaveChanges} 
                            disabled={isSaving || event.volunteers.length === 0}
                            className="px-4 py-2 rounded-md text-white bg-primary hover:bg-primary-hover disabled:bg-gray-400"
                        >
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default AssignTaskModal;