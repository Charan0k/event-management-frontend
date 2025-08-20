// src/components/EventCard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaUsers, FaArrowRight } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { getImageKeyword } from '../utils/imageUtils';

const EventCard = ({ event }) => {
    const cardVariants = {
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1, transition: { duration: 0.4 } }
    };
    
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        const keyword = getImageKeyword(event.type, event.title);
        fetch(`${process.env.REACT_APP_API_BASE_URL}/images?q=${keyword}`)
            .then(res => res.json())
            .then(data => {
                if (data.imageUrl) {
                    setImageUrl(data.imageUrl);
                }
            })
            .catch(err => console.error("Failed to fetch event card image", err));
    }, [event.type, event.title]);


    return (
        <motion.div variants={cardVariants}>
            <div className="bg-surface rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full min-h-[270px] overflow-hidden relative group">
                
                {/* UPDATED: Conditionally render the image only when imageUrl is not empty */}
                {imageUrl && (
                    <div className="absolute inset-0 w-full h-full bg-slate-300">
                        <img 
                            src={imageUrl} 
                            alt={event.title} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/80"></div>

                <div className="relative p-6 flex-grow flex flex-col text-white">
                    <div>
                        <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full mb-2 bg-white/20 backdrop-blur-sm`}>
                            {event.type}
                        </span>
                        <h3 className="text-2xl font-bold text-white mb-2">
                            {event.title}
                        </h3>
                        <p className="text-gray-200 text-sm mb-3 line-clamp-2">
                            {event.description}
                        </p>
                        <div className="text-sm text-gray-300 mb-4">
                            <div className="flex items-center">
                                <FaCalendarAlt className="mr-2" />
                                <span>{new Date(event.date).toLocaleDateString('en-US', { dateStyle: 'long' })}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-grow"></div>

                    <div className="border-t border-white/20 pt-4 flex justify-between items-center">
                        <div className="flex items-center">
                            <FaUsers className="mr-2" />
                            <span className="font-semibold">{event.participants.length}</span>
                            <span className="text-xs mx-1">/</span>
                            <span className="text-xs">{event.maxParticipants} Registered</span>
                        </div>
                        <Link to={`/event/${event.id}`} className="font-semibold flex items-center group/link text-white hover:text-gray-300">
                            View Details
                            <FaArrowRight className="ml-2 transition-transform duration-300 group-hover/link:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default EventCard;