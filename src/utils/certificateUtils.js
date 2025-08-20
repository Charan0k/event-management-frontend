// src/utils/certificateUtils.js

// UPDATED: Replaced the non-existent 'Football' icon with the correct 'Goal' icon.
import { 
    Music, Clapperboard, Music2, Speaker, Guitar, Piano, Volume2,
    Palette, Feather, Brush, Paintbrush, SwatchBook, PaintBucket, Highlighter,
    Award, Trophy, Medal, Dumbbell, Bike, Goal, Target, Activity, Zap,
    FlaskConical, Atom, BrainCircuit, Beaker, Dna, Microscope, TestTube, Orbit,
    BookOpen, PenTool, Quote, Scroll, Library, BookMarked,
    Star, Sparkles, Gem, Ribbon
} from 'lucide-react';


// This function for assigning the correct icon to the competition category.
export const getCompetitionCategory = (competitionName) => {
    const name = competitionName.toLowerCase();

    // Music related keywords
    if (['singing', 'music', 'band', 'choir', 'instrumental', 'vocal', 'orchestra'].some(keyword => name.includes(keyword))) {
        return 'Music';
    }
    // Dance related keywords
    if (['dance', 'choreography', 'hip-hop'].some(keyword => name.includes(keyword))) {
        return 'Dance';
    }
    // Arts related keywords
    if (['art', 'painting', 'drawing', 'sketch', 'craft', 'sculpture', 'design'].some(keyword => name.includes(keyword))) {
        return 'Arts';
    }
    // Sports related keywords
    if (['sports', 'sprint', 'jump', 'throw', 'run', 'javelin', 'race', 'relay', 'athletics', 'football', 'cricket', 'basketball', 'chess', 'track', 'field'].some(keyword => name.includes(keyword))) {
        return 'Sports';
    }
    // Science related keywords
    if (['science', 'robotics', 'chemistry', 'physics', 'exhibition', 'fair', 'model', 'quiz', 'olympiad'].some(keyword => name.includes(keyword))) {
        return 'Science';
    }
    // Literature related keywords
    if (['poetry', 'slam', 'debate', 'essay', 'writing', 'speech', 'story', 'declamation'].some(keyword => name.includes(keyword))) {
        return 'Literature';
    }
    
    return 'General'; // Default category if no keywords match
};

// UPDATED: Replaced 'Football' with 'Goal' in the Sports array.
export const categoryIcons = {
    Music: [Music, Clapperboard, Music2, Speaker, Guitar, Piano, Volume2],
    Dance: [Music,Speaker, Music2, Clapperboard],
    Arts: [Palette, Brush, Paintbrush, SwatchBook, PaintBucket, Highlighter],
    Sports: [Trophy, Medal, Dumbbell, Bike, Goal, Target, Activity, Zap],
    Science: [FlaskConical, Atom, BrainCircuit, Beaker, Dna, Microscope, TestTube, Orbit],
    Literature: [BookOpen, PenTool, Quote, Scroll, Feather, Library, BookMarked],
    General: [Award, Trophy, Medal, Star, Sparkles, Gem, Ribbon],
};