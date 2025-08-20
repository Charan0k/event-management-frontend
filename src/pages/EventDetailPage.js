// src/pages/EventDetailPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventDetails, registerForEvent, assignVolunteerTasks, sendGuestInvite, registerAsVolunteer } from '../api/eventsApi';
import { useAuth } from '../context/AuthContext';
import { AnimatePresence } from 'framer-motion';
import { 
    FaUsers, FaUserTie, FaCheckCircle, FaClipboardList, FaCertificate, FaCalendarAlt, FaSpinner,
    FaBullhorn, FaLink, FaPaperPlane, FaUserPlus, FaHandsHelping, FaSync
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import AssignTaskModal from '../components/AssignTaskModal';
import DetailsListModal from '../components/DetailsListModal';
import CompetitionSelectModal from '../components/CompetitionSelectModal';
// NEW: Import the notification modal
import NotificationModal from '../components/NotificationModal';

const InfoCard = ({ icon, title, count, onClick, role }) => {
    const isAdmin = role === 'admin';
    const cardClasses = `bg-slate-50 border border-border-color p-6 rounded-lg transition-all duration-200 ${
        isAdmin ? 'cursor-pointer hover:border-primary hover:shadow-md' : ''
    }`;

    return (
        <div className={cardClasses} onClick={isAdmin ? onClick : undefined}>
            <div className="flex items-center text-text-primary">
                {icon}
                <span className="ml-3 text-xl font-semibold">{title}</span>
                <span className="ml-auto text-sm font-semibold bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full">{count}</span>
            </div>
        </div>
    );
};

const EventDetailPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [isListModalOpen, setIsListModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState({ title: '', items: [] });
    const [showInviteForm, setShowInviteForm] = useState(false);
    const [invitee, setInvitee] = useState({ name: '', email: '', phone: '' });
    const [isSending, setIsSending] = useState(false);
    const [isCompetitionModalOpen, setIsCompetitionModalOpen] = useState(false);
    // NEW: State for the notification modal
    const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
    
    const fetchEventData = useCallback(async () => {
        if (!id) return;
        try {
            const data = await getEventDetails(parseInt(id));
            setEvent(data);
        } catch (error) {
            console.error(error);
        }
    }, [id]);

    useEffect(() => {
        setLoading(true);
        fetchEventData().finally(() => setLoading(false));
    }, [fetchEventData]);

    useEffect(() => {
        const handleFocus = () => {
            console.log('Window focused, refetching data...');
            setIsRefreshing(true);
            fetchEventData().finally(() => setIsRefreshing(false));
        };
        window.addEventListener('focus', handleFocus);
        return () => {
            window.removeEventListener('focus', handleFocus);
        };
    }, [fetchEventData]);

    const handleInfoCardClick = (title, items) => {
        if (user && user.role === 'admin') {
            setModalContent({ title, items });
            setIsListModalOpen(true);
        }
    };

    const handleManualRefresh = () => {
        setIsRefreshing(true);
        fetchEventData().finally(() => setIsRefreshing(false));
    };

    const handleRegister = () => {
        if (!event || !user) return;
        if (user.role === 'parent') {
            handleConfirmRegistration('Parent Attendee');
        } 
        else if (user.role === 'student') {
            if (event.competitionsAvailable && event.competitionsAvailable.length > 0) {
                setIsCompetitionModalOpen(true);
            } else {
                handleConfirmRegistration('General Participation');
            }
        }
    };
    
    const handleConfirmRegistration = async (selectedCompetition) => {
        setIsCompetitionModalOpen(false);
        if (!event || !user) return;
        try {
            const res = await registerForEvent(event.id, user, selectedCompetition);
            if (res.success) {
                setEvent(res.event);
                alert(`Successfully registered for the event!`);
            } else {
                alert(res.message);
            }
        } catch(err) {
            alert(err.message);
        }
    };
    
    const handleVolunteerRegister = async () => {
        if (!event || !user) return;
        const res = await registerAsVolunteer(event.id, user);
        if (res.success) {
            setEvent(res.event);
        } else {
            alert(res.message);
        }
    };

    const handleTaskSave = async (tasks) => {
        if (!event) return;
        const res = await assignVolunteerTasks(event.id, tasks);
        if (res.success) {
            setEvent(res.event);
        } else {
            alert('Failed to assign tasks.');
        }
        setIsTaskModalOpen(false);
    };
    
    const handleInviteeChange = (e) => {
        const { name, value } = e.target;
        setInvitee(prev => ({ ...prev, [name]: value }));
    };

    const handleSendInvite = async (e) => {
        e.preventDefault();
        if (!event || !invitee.name || !invitee.email) {
            alert('Please fill in at least Name and Email.');
            return;
        }
        setIsSending(true);
        try {
            const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/events/${event.id}/invite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(invitee),
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || 'Failed to send invitation.');
            }
            await fetchEventData();
            alert(`Invitation sent to ${invitee.name}!`);
            setInvitee({ name: '', email: '', phone: '' });
            setShowInviteForm(false);
        } catch (error) {
            alert(error.message);
        } finally {
            setIsSending(false);
        }
    };

    // NEW: Handler to send notifications to parents
    const handleSendNotifications = async ({ message, imageUrl }) => {
        if (!event) return;
        try {
            const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/events/${event.id}/notify-parents`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // UPDATED: Send both the message and the imageUrl
                body: JSON.stringify({ message, imageUrl }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            alert(result.message);
            setIsNotifyModalOpen(false);
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    if (loading) return <div className="flex justify-center items-center h-screen"><FaSpinner className="animate-spin text-primary text-5xl" /></div>;
    if (!event) return <div className="text-center mt-20 text-xl text-red-500">Event not found.</div>;

    const isRegisteredAsParticipant = user && event.participants.some(p => p.id === user.id);
    const isRegisteredAsVolunteer = user && event.volunteers.some(v => v.id === user.id);
    const isAlreadyRegistered = isRegisteredAsParticipant || isRegisteredAsVolunteer;
    const areVolunteerSpotsFull = event.requiresVolunteers && event.volunteers.length >= event.maxVolunteers;
    const isPastEvent = new Date(event.date) < new Date();
    const canRegister = user && (user.role === 'student' || user.role === 'parent');
    const currentUserVolunteerInfo = isRegisteredAsVolunteer ? event.volunteers.find(v => v.id === user.id) : null;
    const registeredParents = event.participants.filter(p => p.role === 'parent' && p.phone);

    return (
        <>
            <CompetitionSelectModal isOpen={isCompetitionModalOpen} onClose={() => setIsCompetitionModalOpen(false)} onConfirm={handleConfirmRegistration} competitions={event?.competitionsAvailable || []} />
            {isTaskModalOpen && <AssignTaskModal event={event} onClose={() => setIsTaskModalOpen(false)} onSave={handleTaskSave} />}
            <DetailsListModal isOpen={isListModalOpen} onClose={() => setIsListModalOpen(false)} title={modalContent.title} items={modalContent.items} />
            {/* NEW: Render the NotificationModal */}
            <NotificationModal 
                isOpen={isNotifyModalOpen}
                onClose={() => setIsNotifyModalOpen(false)}
                onSend={handleSendNotifications}
                parentCount={registeredParents.length}
                eventTitle={event.title}
            />

            <motion.div className="container mx-auto px-4 py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="bg-surface rounded-xl shadow-lg p-8 md:p-12">
                    <div className="mb-8">
                        <div className="flex justify-between items-start">
                            <div>
                                <span className="text-sm font-semibold text-primary uppercase tracking-wider">{event.type} Event</span>
                                <h1 className="text-5xl font-bold text-text-primary mt-2 mb-6">{event.title}</h1>
                            </div>
                            <button onClick={handleManualRefresh} title="Refresh Data" className="p-2 rounded-full text-text-secondary hover:bg-slate-100 hover:text-primary transition-colors">
                                <FaSync className={isRefreshing ? 'animate-spin' : ''} />
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-text-secondary border-y border-border-color py-4">
                            <span className="flex items-center font-medium"><FaCalendarAlt className="mr-2.5 text-lg text-primary" /> {new Date(event.date).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}</span>
                            <span className="flex items-center font-medium"><FaBullhorn className="mr-2.5 text-lg text-primary" /> Audience: {event.audience.join(', ')}</span>
                            <span className="flex items-center font-medium"><FaUsers className="mr-2.5 text-lg text-primary" /> {event.participants.length} / {event.maxParticipants} Registered</span>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4 my-8">
                        {canRegister && (
                            isAlreadyRegistered ? (
                                <div className="flex items-center gap-6 p-4 bg-green-50 rounded-lg border border-green-200 w-full md:w-auto">
                                    <p className="flex items-center text-green-600 font-bold text-lg">
                                        <FaCheckCircle className="mr-2" />
                                        {isRegisteredAsParticipant ? 'You are registered for this event' : 'You are registered as a Volunteer'}
                                    </p>
                                    {isRegisteredAsVolunteer && currentUserVolunteerInfo && (
                                        <div className="flex items-center border-l-2 border-green-200 pl-6">
                                            <p className="font-semibold text-text-secondary mr-2">Assigned Task:</p>
                                            <span className="font-bold text-primary">
                                                {currentUserVolunteerInfo.task === 'Awaiting Assignment' ? 'Pending' : currentUserVolunteerInfo.task}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ) : isPastEvent ? (
                                <p className="font-semibold text-red-600 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    This event has already ended. Registration is closed.
                                </p>
                            ) : (
                                <div className="flex flex-wrap items-center gap-4">
                                    {user.role === 'student' && (
                                        <>
                                            <button onClick={handleRegister} className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover transition transform hover:scale-105 shadow-md flex items-center">
                                                <FaUserPlus className="mr-2" /> Register as Participant
                                            </button>
                                            {event.requiresVolunteers && (
                                                <button onClick={handleVolunteerRegister} disabled={areVolunteerSpotsFull} className="bg-emerald-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-emerald-600 transition transform hover:scale-105 shadow-md flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none">
                                                    <FaHandsHelping className="mr-2" />
                                                    {areVolunteerSpotsFull ? 'Volunteer Spots Full' : 'Register as Volunteer'}
                                                </button>
                                            )}
                                        </>
                                    )}
                                    {user.role === 'parent' && (
                                        <button onClick={handleRegister} className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-hover transition transform hover:scale-105 shadow-md flex items-center">
                                            <FaUserPlus className="mr-2" /> Register for the Event
                                        </button>
                                    )}
                                </div>
                            )
                        )}
                        
                        {user && user.role === 'admin' && (
                            <>
                                <button onClick={() => setIsTaskModalOpen(true)} disabled={isPastEvent} title={isPastEvent ? "Cannot assign tasks for a past event" : "Assign tasks to volunteers"} className="bg-slate-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-slate-800 transition transform hover:scale-105 shadow-md flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none">
                                    <FaUserTie className="mr-2" /> Assign Tasks
                                </button>
                                <button onClick={() => setShowInviteForm(!showInviteForm)} disabled={isPastEvent} title={isPastEvent ? "Cannot invite guests to a past event" : "Invite guests"} className="bg-teal-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-teal-700 transition transform hover:scale-105 shadow-md flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none">
                                    <FaLink className="mr-2" /> Invite Guests
                                </button>
                                {/* NEW: Button to open the notification modal */}
                                <button 
                                    onClick={() => setIsNotifyModalOpen(true)} 
                                    disabled={isPastEvent || registeredParents.length === 0} 
                                    title={isPastEvent ? "Cannot notify for a past event" : registeredParents.length === 0 ? "No registered parents to notify" : "Notify Registered Parents"} 
                                    className="bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition transform hover:scale-105 shadow-md flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    <FaPaperPlane className="mr-2" /> Notify Parents
                                </button>
                                {isPastEvent && (
                                    <Link to={`/event/${event.id}/certificates`} className="bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-yellow-600 transition transform hover:scale-105 shadow-md flex items-center">
                                        <FaCertificate className="mr-2" /> Certificates
                                    </Link>
                                )}
                            </>
                        )}
                    </div>

                    <AnimatePresence>
                    {user && user.role === 'admin' && showInviteForm && (
                        <motion.div initial={{ opacity: 0, height: 0, y: -20 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0, y: -20 }} transition={{ type: 'spring', duration: 0.6 }} className="bg-slate-50 border border-border-color rounded-lg p-6 mb-8 overflow-hidden">
                            <h3 className="font-semibold text-lg mb-4">Invite a New Guest</h3>
                            <form onSubmit={handleSendInvite} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div><label htmlFor="name" className="block text-sm font-medium text-gray-700">Guest Name</label><input type="text" name="name" id="name" value={invitee.name} onChange={handleInviteeChange} required className="mt-1 form-input w-full rounded-md shadow-sm" /></div>
                                    <div><label htmlFor="email" className="block text-sm font-medium text-gray-700">Guest Email</label><input type="email" name="email" id="email" value={invitee.email} onChange={handleInviteeChange} required className="mt-1 form-input w-full rounded-md shadow-sm" /></div>
                                </div>
                                <div><label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone (Optional)</label><input type="tel" name="phone" id="phone" value={invitee.phone} onChange={handleInviteeChange} className="mt-1 form-input w-full rounded-md shadow-sm" /></div>
                                <div className="flex justify-end space-x-3 pt-2">
                                    <button type="button" onClick={() => setShowInviteForm(false)} className="px-4 py-2 rounded-md text-text-primary bg-white border border-border-color hover:bg-slate-100">Cancel</button>
                                    <button type="submit" disabled={isSending} className="px-4 py-2 rounded-md text-white bg-primary hover:bg-primary-hover flex items-center disabled:bg-gray-400"><FaPaperPlane className="mr-2" />{isSending ? 'Sending...' : 'Send Invite'}</button>
                                </div>
                            </form>
                        </motion.div>
                    )}
                    </AnimatePresence>
                    
                    <div className="prose max-w-none text-text-secondary text-lg leading-relaxed border-t border-border-color pt-8">
                        <h2 className="text-2xl font-semibold text-text-primary mb-4">About this event</h2>
                        <p>{event.description}</p>
                    </div>
                    
                    <div className="mt-12">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                             <InfoCard 
                                icon={<FaUsers className="text-blue-500" />} 
                                title="Participants" 
                                count={`${event.participants.length} / ${event.maxParticipants}`}
                                role={user ? user.role : 'guest'}
                                onClick={() => handleInfoCardClick('Registered Participants', event.participants)}
                            />

                            {event.requiresVolunteers && (!user || user.role === 'admin' || user.role === 'student') && (
                                <InfoCard 
                                    icon={<FaUserTie className="text-green-500" />} 
                                    title="Volunteers" 
                                    count={`${event.volunteers.length} / ${event.maxVolunteers}`}
                                    role={user ? user.role : 'guest'}
                                    onClick={() => handleInfoCardClick('Registered Volunteers', event.volunteers)}
                                />
                            )}

                            {(!user || user.role === 'admin') && (
                                <InfoCard 
                                    icon={<FaClipboardList className="text-purple-500" />} 
                                    title="Guest RSVPs" 
                                    count={event.guests.length}
                                    role={user ? user.role : 'guest'}
                                    onClick={() => handleInfoCardClick('Guest RSVPs', event.guests)}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </>
    );
};

export default EventDetailPage;