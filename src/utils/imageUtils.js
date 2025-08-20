// src/utils/imageUtils.js

// A more comprehensive function to get a search keyword from an event title or type
export const getImageKeyword = (eventType, eventTitle) => {
    const type = eventType.toLowerCase();
    const title = eventTitle.toLowerCase();

    // NEW: Highly specific keywords for national holidays.
    // The function will randomly pick one term from the list to add variety.
    if (title.includes('independence day')) {
        const keywords = ['India flag','Indian flag','Indian national flag'];
        return keywords[Math.floor(Math.random() * keywords.length)];
    }
    if (title.includes('republic day')) {
        const keywords = ['India Republic Day parade','India', 'Indian flag'];
        return keywords[Math.floor(Math.random() * keywords.length)];
    }
    if (title.includes("children's day") || title.includes("childrens day")) {
        const keywords = ['children','children playing'];
        return keywords[Math.floor(Math.random() * keywords.length)];
    }

        if (title.includes("teacher's day") || title.includes("teachers day")) {
        const keywords = ['teacher','teacher teaching', 'teaching','teachers'];
        return keywords[Math.floor(Math.random() * keywords.length)];
    }

    // Indian festivals and other specific school events
    if (title.includes('diwali') || title.includes('deepavali')) return 'diwali lamp';
    if (title.includes('holi')) return 'holi festival colors';
    if (title.includes('rangoli')) return 'rangoli art';
    if (title.includes('ganesh chaturthi')) return 'ganesha';
    if (title.includes('janmashtami')) return 'krishna';
    if (title.includes('sankranti')) return 'kites festival';
    if (title.includes('annual day') || title.includes('cultural')) return 'stage performance';
    if (title.includes('investiture ceremony')) return 'ceremony award';
    if (title.includes('farewell')) return 'graduation';
    
    // Sports
    if (type.includes('sports')) {
        if (title.includes('cricket')) return 'cricket sport';
        if (title.includes('football') || title.includes('soccer')) return 'soccer';
        if (title.includes('basketball')) return 'basketball';
        if (title.includes('kabaddi')) return 'kabaddi sport';
        if (title.includes('kho-kho')) return 'indian traditional sport';
        if (title.includes('chess')) return 'chess game';
        return 'sports';
    }

    // Academic
    if (type.includes('academic')) {
        if (title.includes('science fair') || title.includes('exhibition')) return 'science laboratory';
        if (title.includes('math') || title.includes('olympiad')) return 'mathematics blackboard';
        if (title.includes('quiz')) return 'quiz competition';
        if (title.includes('debate')) return 'debate stage';
        return 'library books';
    }

    // General fallback
    return 'event celebration';
};