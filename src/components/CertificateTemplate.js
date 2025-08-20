// src/components/CertificateTemplate.js
import React, { forwardRef, useMemo } from 'react';
import { getCompetitionCategory, categoryIcons } from '../utils/certificateUtils';


const CertificateTemplate = forwardRef(({ event, person, type, competition }, ref) => {
    
    let awardTitle, awardColor, awardText, borderStyle, backgroundGradient, accentColor, ribbonColor;

    if (type === 'Top Performer') {
        awardTitle = "Certificate of Excellence";
        switch (person.rank) {
            case 1:
                awardText = `for achieving FIRST PLACE in the ${competition}`;
                awardColor = 'border-yellow-500';
                borderStyle = 'border-8 border-double border-yellow-500';
                backgroundGradient = 'bg-gradient-to-br from-yellow-50 to-orange-50';
                accentColor = 'text-yellow-600';
                ribbonColor = 'bg-gradient-to-r from-yellow-400 to-yellow-500';
                break;
            case 2:
                awardText = `for achieving SECOND PLACE in the ${competition}`;
                awardColor = 'border-blue-500';
                borderStyle = 'border-8 border-double border-blue-500';
                backgroundGradient = 'bg-gradient-to-br from-blue-50 to-indigo-50';
                accentColor = 'text-blue-600';
                ribbonColor = 'bg-gradient-to-r from-blue-400 to-blue-500';
                break;
            case 3:
                awardText = `for achieving THIRD PLACE in the ${competition}`;
                awardColor = 'border-emerald-500';
                borderStyle = 'border-8 border-double border-emerald-500';
                backgroundGradient = 'bg-gradient-to-br from-emerald-50 to-green-50';
                accentColor = 'text-emerald-600';
                ribbonColor = 'bg-gradient-to-r from-emerald-400 to-emerald-500';
                break;
            default:
                awardText = `for outstanding performance in the ${competition}`;
                awardColor = 'border-purple-500';
                borderStyle = 'border-6 border-purple-500';
                backgroundGradient = 'bg-gradient-to-br from-purple-50 to-violet-50';
                accentColor = 'text-purple-600';
                ribbonColor = 'bg-gradient-to-r from-purple-400 to-purple-500';
        }
    } else {
        awardTitle = "Certificate of Participation";
        awardText = `for actively participating in the ${competition}`;
        awardColor = 'border-indigo-500';
        borderStyle = 'border-6 border-indigo-500';
        backgroundGradient = 'bg-gradient-to-br from-indigo-50 to-blue-50';
        accentColor = 'text-indigo-600';
        ribbonColor = 'bg-gradient-to-r from-indigo-400 to-indigo-500';
    }
    
    const category = getCompetitionCategory(competition);
    const icons = categoryIcons[category] || categoryIcons['General'];

    // Professional icon decorations using category icons only
    const iconDecorations = useMemo(() => {
        let seed = person.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const random = () => {
            const x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        };

        const decorations = [];
        
        // Strategic positions that won't interfere with text
        const positions = [
            // Top corners
            { pos: 'top-6 left-6', size: 'text-7xl' },
            { pos: 'top-6 right-6', size: 'text-7xl' },
            { pos: 'top-20 left-20', size: 'text-5xl' },
            { pos: 'top-20 right-20', size: 'text-5xl' },
            
            // Bottom corners
            { pos: 'bottom-24 left-6', size: 'text-7xl' },
            { pos: 'bottom-24 right-6', size: 'text-7xl' },
            { pos: 'bottom-32 left-20', size: 'text-5xl' },
            { pos: 'bottom-32 right-20', size: 'text-5xl' },
            
            // Side positions
            { pos: 'top-1/3 left-4', size: 'text-6xl' },
            { pos: 'top-1/3 right-4', size: 'text-6xl' },
            { pos: 'top-2/3 left-4', size: 'text-6xl' },
            { pos: 'top-2/3 right-4', size: 'text-6xl' },
        ];

        positions.forEach((position, i) => {
            if (random() < 0.8) { // 80% chance to show icon
                const IconComponent = icons[Math.floor(random() * icons.length)];
                decorations.push(
                    <div key={i} className={`absolute ${position.pos} opacity-30`}>
                        <IconComponent className={`${position.size} ${accentColor} drop-shadow-sm`} />
                    </div>
                );
            }
        });

        return decorations;
    }, [person.id, icons, accentColor]);

    // Clean professional rank badge
    const RankImage = () => {
        if (type !== 'Top Performer' || person.rank > 3) return null;

        const rankImages = {
            1: '/rank1.png',
            2: '/rank2.png',
            3: '/rank3.png'
        };

        return (
            <img
                src={rankImages[person.rank]}
                alt={`Rank ${person.rank}`}
                className="absolute top-8 right-8 w-32 h-32 object-contain z-20"
            />
        );
    };

    // Clean header ribbon
    const HeaderRibbon = () => (
        <div className={`${ribbonColor} text-white px-8 py-3 rounded-lg shadow-md w-80 mx-auto`}>
            <div className="flex items-center justify-center h-full">
                <span className="text-lg font-semibold tracking-wide text-center leading-tight">
                    {event.title}
                </span>
            </div>
        </div>
    );

    return (
        <div ref={ref} className={`w-[1000px] h-[700px] p-6 ${backgroundGradient} font-serif flex flex-col ${borderStyle} relative overflow-hidden shadow-xl`} style={{ fontFamily: 'Georgia, serif' }}>
            
            {/* Icon decorations using category icons */}
            <div className="absolute inset-0 z-0">
                {iconDecorations}
            </div>

            {/* Rank badge for top performers */}
            <RankImage />
            

            {/* Professional decorative borders */}
            <div className={`absolute inset-4 border-2 border-dashed ${awardColor} opacity-40 rounded`}></div>
            <div className="absolute inset-6 border border-dotted border-gray-300 opacity-30 rounded"></div>

            {/* Main content container with proper spacing */}
            <div className="relative z-10 w-full h-full flex flex-col items-center text-center px-8 py-4">
                
               {/* Header section */}
                <div className="flex justify-center">
                <div className="bg-white bg-opacity-80 px-6 py-3 rounded-lg shadow-sm border-2 border-gray-200 flex items-center max-w-[75%]">
                    
                    {/* Logo */}
                    <img 
                    src="/logo.png" 
                    alt="School Logo" 
                    className="h-14 w-auto flex-shrink-0 mr-4" 
                    />
                    
                    {/* School Name */}
                    <h2 className="text-xl font-bold text-gray-800 break-words leading-tight whitespace-normal">
                    Tagsol Nova LLP International School of Advanced Learning Education 
                    </h2>
                </div>
                </div>

                {/* Ribbon below the box */}
                <div className="mt-4">
                <HeaderRibbon />
                </div>

                {/* Title */}
                <div className="mb-6">
                    <h1 className={`text-5xl font-bold ${accentColor} mb-3`}>{awardTitle}</h1>
                    <div className={`w-32 h-1 ${accentColor.replace('text-', 'bg-')} mx-auto rounded`}></div>
                </div>
                
                {/* Presentation text */}
                <p className="text-xl text-gray-700 mb-6">
                    This certificate is proudly presented to
                </p>
                
                {/* Student name */}
                <div className="mb-6 w-full flex justify-center">
                    {/* <div className="bg-white bg-opacity-80 px-12 py-6 rounded-lg shadow-sm border-2 border-gray-200 w-[500px] h-20"> */}
                        <div className="w-full h-full flex items-center justify-center">
                            <h2 className="text-5xl text-gray-800 font-bold text-center leading-none" style={{ fontFamily: '"Times New Roman", serif' }}>
                                {person.name}
                            </h2>
                        </div>
                    {/* </div> */}
                </div>
                <div className="flex justify-center mb-6">
                    <div className={`w-40 h-0.5 ${accentColor.replace('text-', 'bg-')} rounded`}></div>
                </div>
                
                {/* Award description */}
                <div className="mb-6 max-w-2xl">
                    <p className="text-xl text-gray-700 mb-3 font-medium">
                        {awardText}
                    </p>
                    <p className="text-lg text-gray-600">
                        held on <span className={`${accentColor} font-semibold`}>
                            {new Date(event.date).toLocaleDateString('en-US', { dateStyle: 'long' })}
                        </span>
                    </p>
                </div>

                {/* Spacer to push signatures to bottom */}
                <div className="flex-grow"></div>

                {/* Signature section */}
                <div className="flex justify-between w-full max-w-xl mb-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-28 h-0.5 ${accentColor.replace('text-', 'bg-')} mb-2`}></div>
                        <p className="text-lg font-semibold text-gray-700">Principal</p>
                        <p className="text-sm text-gray-500">Academic Head</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className={`w-28 h-0.5 ${accentColor.replace('text-', 'bg-')} mb-2`}></div>
                        <p className="text-lg font-semibold text-gray-700">Event Coordinator</p>
                        <p className="text-sm text-gray-500">Program Director</p>
                    </div>
                </div>

                {/* Certificate ID at bottom */}
                <div className="w-full flex justify-center">
                    <div className={`bg-white border ${awardColor} rounded shadow-sm w-60 h-8`}>
                        <div className="w-full h-full flex items-center justify-center">
                            <span className={`text-sm ${accentColor} font-medium`}>
                                Certificate ID: {person.id}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default CertificateTemplate;