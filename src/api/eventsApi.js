// src/api/eventsApi.js
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const getEvents = async () => {
    const response = await fetch(`${API_BASE_URL}/events`);
    if (!response.ok) throw new Error('Failed to fetch events from server.');
    return await response.json();
};

export const getEventDetails = async (id) => {
    const response = await fetch(`${API_BASE_URL}/events/${id}`);
    if (!response.ok) throw new Error('Failed to fetch event details from server.');
    return await response.json();
};

// UPDATED: This function now sends the new event to the backend
export const createEvent = async (eventData) => {
    const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.message || 'Failed to create event.');
    }
    return result; // Return the new event object from the backend
};

export const registerForEvent = async (eventId, user, competition) => {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user, competition }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    return result;
};

export const registerAsVolunteer = async (eventId, user) => {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/volunteer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    return result;
};

export const assignVolunteerTasks = async (eventId, tasks) => {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    return result;
};