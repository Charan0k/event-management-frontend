// src/pages/CreateEventPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api/eventsApi';
import { FaPlusCircle, FaTrash } from 'react-icons/fa';
import { motion } from 'framer-motion';

const CreateEventPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: '',
        type: 'Academic',
        audience: [],
        maxParticipants: 100,
        requiresVolunteers: false,
        maxVolunteers: 10,
        isConductingCompetitions: false,
        competitionsAvailable: [''],
    });
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === 'audience') {
            const newAudience = checked ? [...formData.audience, value] : formData.audience.filter(a => a !== value);
            setFormData(prev => ({ ...prev, audience: newAudience }));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        }
    };

    const handleCompetitionChange = (index, value) => {
        const newCompetitions = [...formData.competitionsAvailable];
        newCompetitions[index] = value;
        setFormData(prev => ({ ...prev, competitionsAvailable: newCompetitions }));
    };

    const addCompetitionField = () => {
        setFormData(prev => ({ ...prev, competitionsAvailable: [...prev.competitionsAvailable, ''] }));
    };

    const removeCompetitionField = (index) => {
        if (formData.competitionsAvailable.length <= 1) return; // Always keep at least one field
        const newCompetitions = formData.competitionsAvailable.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, competitionsAvailable: newCompetitions }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (new Date(formData.date) < new Date()) {
            alert("Cannot create an event in the past. Please select a future date and time.");
            return;
        }
        setSubmitting(true);
        try {
            const finalEventData = {
                ...formData,
                maxVolunteers: formData.requiresVolunteers ? formData.maxVolunteers : 0,
                competitionsAvailable: formData.isConductingCompetitions ? formData.competitionsAvailable.filter(c => c.trim() !== '') : [],
                date: new Date(formData.date).toISOString()
            };
            const newEvent = await createEvent(finalEventData);
            alert('Event created successfully!');
            navigate(`/event/${newEvent.id}`);
        } catch (error) {
            console.error('Failed to create event:', error);
            alert('Failed to create event. See console for details.');
        } finally {
            setSubmitting(false);
        }
    };

    const getMinDateTime = () => {
        const now = new Date();
        const timezoneOffset = now.getTimezoneOffset() * 60000;
        const localISOTime = new Date(now - timezoneOffset).toISOString().slice(0, 16);
        return localISOTime;
    };

    return (
        <motion.div 
            className="container mx-auto px-4 py-12 max-w-3xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <h1 className="text-4xl font-bold mb-8 text-center text-dark-text">Create a New Event</h1>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg space-y-8">
                <div className="space-y-2">
                    <label htmlFor="title" className="text-lg font-semibold text-gray-700">Event Title</label>
                    <input type="text" name="title" id="title" required onChange={handleChange} className="form-input w-full rounded-lg border-gray-300 shadow-sm focus:border-primary focus:ring-primary"/>
                </div>
                <div className="space-y-2">
                    <label htmlFor="description" className="text-lg font-semibold text-gray-700">Description</label>
                    <textarea name="description" id="description" rows="4" required onChange={handleChange} className="form-textarea w-full rounded-lg border-gray-300 shadow-sm focus:border-primary focus:ring-primary"></textarea>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label htmlFor="date" className="text-lg font-semibold text-gray-700">Date and Time</label>
                        <input type="datetime-local" name="date" id="date" required onChange={handleChange} min={getMinDateTime()} className="form-input w-full rounded-lg border-gray-300 shadow-sm focus:border-primary focus:ring-primary"/>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="type" className="text-lg font-semibold text-gray-700">Event Type</label>
                        <select name="type" id="type" value={formData.type} onChange={handleChange} className="form-select w-full rounded-lg border-gray-300 shadow-sm focus:border-primary focus:ring-primary">
                            <option>Academic</option>
                            <option>Sports</option>
                            <option>Cultural</option>
                        </select>
                    </div>
                </div>

                <div className="border-t border-border-color pt-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                        <div className="space-y-2">
                            <label className="text-lg font-semibold text-gray-700">Target Audience</label>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
                                {['Students', 'Parents', 'Staff'].map(aud => (
                                     <label key={aud} className="inline-flex items-center">
                                        <input type="checkbox" name="audience" value={aud} checked={formData.audience.includes(aud)} onChange={handleChange} className="form-checkbox h-5 w-5 rounded text-primary focus:ring-primary" />
                                        <span className="ml-3 text-gray-700">{aud}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="maxParticipants" className="text-lg font-semibold text-gray-700">Max Participants</label>
                            <input type="number" name="maxParticipants" id="maxParticipants" value={formData.maxParticipants} onChange={handleChange} className="mt-1 form-input w-full rounded-lg border-gray-300 shadow-sm focus:border-primary focus:ring-primary"/>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                        <div className="space-y-2 pt-2">
                             <label className="inline-flex items-center">
                                <input type="checkbox" name="requiresVolunteers" checked={formData.requiresVolunteers} onChange={handleChange} className="form-checkbox h-5 w-5 rounded text-primary focus:ring-primary" />
                                <span className="ml-3 text-gray-700 font-medium text-lg">Requires Volunteers?</span>
                            </label>
                        </div>
                        <div className="space-y-2">
                            {formData.requiresVolunteers && (
                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="w-full">
                                    <label htmlFor="maxVolunteers" className="block text-lg font-semibold text-gray-700">Max Volunteers</label>
                                    <input type="number" name="maxVolunteers" id="maxVolunteers" value={formData.maxVolunteers} onChange={handleChange} className="mt-1 form-input w-full rounded-md shadow-sm border-gray-300"/>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="border-t border-border-color pt-8 space-y-4">
                    <label className="inline-flex items-center">
                        <input type="checkbox" name="isConductingCompetitions" checked={formData.isConductingCompetitions} onChange={handleChange} className="form-checkbox h-5 w-5 rounded text-primary focus:ring-primary" />
                        <span className="ml-3 text-gray-700 font-medium text-lg">Conducting Competitions/Games?</span>
                    </label>
                    {formData.isConductingCompetitions && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 pl-8">
                            <label className="block text-sm font-medium text-gray-700">Competition / Game Names</label>
                            {formData.competitionsAvailable.map((competition, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                    <input type="text" value={competition} onChange={(e) => handleCompetitionChange(index, e.target.value)} placeholder={`Competition #${index + 1}`} className="form-input flex-grow rounded-md shadow-sm" />
                                    <button type="button" onClick={() => removeCompetitionField(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full">
                                        <FaTrash />
                                    </button>
                                </div>
                            ))}
                            <button type="button" onClick={addCompetitionField} className="text-sm font-semibold text-primary hover:text-primary-hover">+ Add Another Competition</button>
                        </motion.div>
                    )}
                </div>
                
                <button type="submit" disabled={submitting} className="w-full flex items-center justify-center bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover transition transform hover:scale-105 shadow-lg disabled:bg-indigo-300 disabled:transform-none">
                    <FaPlusCircle className="mr-2" />
                    {submitting ? 'Creating...' : 'Create Event'}
                </button>
            </form>
        </motion.div>
    );
};
export default CreateEventPage;