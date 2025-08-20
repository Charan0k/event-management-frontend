// src/pages/EventListPage.js
import React, { useState, useEffect, useMemo } from 'react';

import { getEvents } from '../api/eventsApi';

import { FaFilter, FaSearch, FaSpinner } from 'react-icons/fa';
import { motion } from 'framer-motion';
import EventCard from '../components/EventCard';

const EventListPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ status: 'All', type: 'All' });

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                const data = await getEvents();
                setEvents(data);
            } catch (error) {
                console.error("Failed to fetch events:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    // REFACTORED: This hook now processes events into groups (upcoming/past)
    // The display logic will decide which group(s) to show based on filters.status
    const processedEvents = useMemo(() => {
        const now = new Date();

        const baseFiltered = events
            .filter(event => { // Filter by type
                if (filters.type === 'All') return true;
                return event.type === filters.type;
            })
            .filter(event => { // Filter by search term
                return event.title.toLowerCase().includes(searchTerm.toLowerCase());
            });

        const upcoming = baseFiltered
            .filter(event => new Date(event.date) >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date)); // Sort upcoming soonest first

        const past = baseFiltered
            .filter(event => new Date(event.date) < now)
            .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort past most recent first

        return { upcoming, past };
    }, [events, searchTerm, filters.type]);
    
    const containerVariants = {
        hidden: { opacity: 1 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><FaSpinner className="animate-spin text-primary text-4xl" /></div>;
    }

    // Determine which events to display based on the status filter
    let displayEvents = [];
    if (filters.status === 'Upcoming') {
        displayEvents = processedEvents.upcoming;
    } else if (filters.status === 'Past') {
        displayEvents = processedEvents.past;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                <h1 className="text-4xl font-bold text-center mb-2 text-text-primary">Event Dashboard</h1>
                <p className="text-center text-lg text-text-secondary mb-8">Browse and manage all school events.</p>
            </motion.div>
            
            <div className="bg-surface p-4 rounded-lg border border-border-color mb-8 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-grow w-full md:w-auto flex items-center">
                    <FaSearch className="text-gray-400 mx-3" />
                    <input
                        type="text"
                        placeholder="Search by event title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-10 bg-transparent focus:outline-none"
                    />
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="flex-grow">
                         <select 
                            name="status" 
                            value={filters.status} 
                            onChange={(e) => setFilters(prev => ({...prev, status: e.target.value}))} 
                            className="w-full form-select border-border-color rounded-md focus:ring-primary focus:border-primary"
                        >
                            <option value="Upcoming">Upcoming Events</option>
                            <option value="Past">Past Events</option>
                            {/* NEW: Added "All Events" option */}
                            <option value="All">All Events</option>
                        </select>
                    </div>
                    <div className="flex-grow">
                        <select name="type" value={filters.type} onChange={(e) => setFilters(prev => ({...prev, type: e.target.value}))} className="w-full form-select border-border-color rounded-md focus:ring-primary focus:border-primary">
                            <option value="All">All Types</option>
                            <option value="Sports">Sports</option>
                            <option value="Academic">Academic</option>
                            <option value="Cultural">Cultural</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* NEW: Conditional rendering logic */}
            <div className="mt-8">
                {filters.status === 'All' ? (
                    // View for "All Events" with group labels
                    <>
                        {processedEvents.upcoming.length > 0 && (
                             <section>
                                <h2 className="text-2xl font-bold text-text-primary mb-6 border-b-2 border-primary pb-2">Upcoming Events</h2>
                                <motion.div 
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate="visible"
                                >
                                    {processedEvents.upcoming.map(event => <EventCard key={event.id} event={event} />)}
                                </motion.div>
                            </section>
                        )}
                        {processedEvents.past.length > 0 && (
                             <section className="mt-12">
                                <h2 className="text-2xl font-bold text-text-primary mb-6 border-b-2 border-primary pb-2">Past Events</h2>
                                <motion.div 
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate="visible"
                                >
                                    {processedEvents.past.map(event => <EventCard key={event.id} event={event} />)}
                                </motion.div>
                            </section>
                        )}
                    </>
                ) : (
                    // View for "Upcoming" or "Past"
                    <motion.div 
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {displayEvents.map(event => <EventCard key={event.id} event={event} />)}
                    </motion.div>
                )}

                {/* No results message */}
                {processedEvents.upcoming.length === 0 && processedEvents.past.length === 0 && (
                     <div className="text-center bg-surface border border-border-color rounded-lg p-12 col-span-full">
                        <p className="text-text-secondary text-xl">No events match your criteria.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EventListPage;