// src/pages/CertificatePage.js
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getEventDetails } from '../api/eventsApi';
import { useCertificate } from '../context/CertificateContext';
import { FaDownload, FaSpinner, FaTrophy, FaUsers, FaSearch, FaPlus, FaTimes, FaEye } from 'react-icons/fa';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import CertificateTemplate from '../components/CertificateTemplate';
import PreviewModal from '../components/PreviewModal';

const CertificatePage = () => {
    const { id } = useParams();
    const { getSelections, updateSelections } = useCertificate();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);

    const [selectedCompetition, setSelectedCompetition] = useState('');
    const [participationCompetition, setParticipationCompetition] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [classFilter, setClassFilter] = useState('All');
    const [sectionFilter, setSectionFilter] = useState('All');

    const [isGenerating, setIsGenerating] = useState(false);
    const [certData, setCertData] = useState(null);
    const certTemplateRef = useRef(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [generationAction, setGenerationAction] = useState(null);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const data = await getEventDetails(id);
                setEvent(data);
                if (data.competitionsAvailable && data.competitionsAvailable.length > 0) {
                    setSelectedCompetition(data.competitionsAvailable[0]);
                    setParticipationCompetition(data.competitionsAvailable[0]);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    useEffect(() => {
        if (!certData || !generationAction || !certTemplateRef.current) return;
        setIsGenerating(true);
        html2canvas(certTemplateRef.current, { scale: 2 })
            .then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                if (generationAction === 'download') {
                    const pdf = new jsPDF('landscape', 'mm', 'a4');
                    pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
                    pdf.save(`${certData.person.name}-certificate.pdf`);
                } else if (generationAction === 'preview') {
                    setPreviewImage(imgData);
                    setIsPreviewOpen(true);
                }
            })
            .finally(() => {
                setCertData(null);
                setGenerationAction(null);
                setIsGenerating(false);
            });
    }, [certData, generationAction]);

    const performerSelections = getSelections(id);
    const currentTopPerformers = performerSelections[selectedCompetition] || [];

    const availableParticipants = useMemo(() => {
        if (!event || !event.participants || !selectedCompetition) return [];
        const selectedIds = new Set(currentTopPerformers.map(p => p.id));
        
        return event.participants
            .filter(p => !selectedIds.has(p.id))
            .filter(p => p.registeredCompetition === selectedCompetition)
            .filter(p => classFilter === 'All' || p.class === classFilter)
            .filter(p => sectionFilter === 'All' || p.section === sectionFilter)
            .filter(p => 
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.rollNumber && p.rollNumber.includes(searchTerm))
            );
    }, [event, currentTopPerformers, classFilter, sectionFilter, searchTerm, selectedCompetition]);

    const generalParticipants = useMemo(() => {
        if (!event || !event.participants || !participationCompetition) return [];
        const winnersOfThisCompetition = performerSelections[participationCompetition] || [];
        const winnerIds = new Set(winnersOfThisCompetition.map(p => p.id));

        return event.participants.filter(p => 
            p.registeredCompetition === participationCompetition && 
            !winnerIds.has(p.id)
        );
    }, [event, performerSelections, participationCompetition]);
    
    const uniqueClasses = useMemo(() => event ? [...new Set(event.participants.map(p => p.class).filter(Boolean))] : [], [event]);
    const uniqueSections = useMemo(() => event ? [...new Set(event.participants.map(p => p.section).filter(Boolean))] : [], [event]);

    const handleSelectPerformer = (participant) => {
        if (currentTopPerformers.length < 3) {
            const newSelectionForCompetition = [...currentTopPerformers, participant];
            updateSelections(id, selectedCompetition, newSelectionForCompetition);
        } else {
            alert('You can only select up to 3 top performers for each competition.');
        }
    };

    const handleRemovePerformer = (participantId) => {
        const updatedSelection = currentTopPerformers.filter(p => p.id !== participantId);
        updateSelections(id, selectedCompetition, updatedSelection);
    };

    const handleAction = (action, person, type, competition) => {
        const selectionsForCompetition = performerSelections[competition] || [];
        const rank = type === 'Top Performer' ? selectionsForCompetition.findIndex(p => p.id === person.id) + 1 : null;
        setGenerationAction(action);
        setCertData({ event, person: {...person, rank}, type, competition: competition });
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><FaSpinner className="animate-spin text-4xl text-primary" /></div>;
    if (!event) return <div className="text-center mt-10">Event not found.</div>;

    return (
        <div className="container mx-auto px-4 py-8 relative">
            {isGenerating && <div className="fixed inset-0 bg-black/50 z-[10000] flex flex-col items-center justify-center"><FaSpinner className="animate-spin text-5xl text-white" /><p className="text-white text-xl mt-4">Generating Certificate...</p></div>}
            <PreviewModal isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} imageDataUrl={previewImage} />
            <div className="absolute left-[-9999px] top-[-9999px]">{certData && <CertificateTemplate ref={certTemplateRef} {...certData} />}</div>

            <div className="text-center mb-8"><h1 className="text-4xl font-bold">Certificate Generation</h1><p className="text-xl text-text-secondary mt-2">For Event: <span className="font-semibold text-primary">{event.title}</span></p></div>

            <div className="bg-surface p-6 rounded-lg shadow-md mb-10">
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center"><FaTrophy className="text-yellow-500 mr-3" /> Select Top 3 Performers</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <select value={selectedCompetition} onChange={(e) => setSelectedCompetition(e.target.value)} className="form-select rounded-md">
                        {event.competitionsAvailable?.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="form-select rounded-md">
                        <option value="All">All Classes</option>
                        {uniqueClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
                    </select>
                    <select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)} className="form-select rounded-md">
                        <option value="All">All Sections</option>
                        {uniqueSections.map(s => <option key={s} value={s}>Section {s}</option>)}
                    </select>
                    <div className="relative"><FaSearch className="absolute top-3 left-3 text-gray-400" /><input type="text" placeholder="Search by name or roll no..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="form-input w-full pl-10 rounded-md" /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* FIXED: Removed fixed height 'h-64' for a more fluid layout */}
                    <div className="border rounded-lg p-3"><h3 className="font-semibold mb-2 text-center">Available Participants ({availableParticipants.length})</h3><ul className="min-h-[16rem] overflow-y-auto space-y-2">{availableParticipants.map(p => <li key={p.id} className="flex items-center justify-between p-2 bg-slate-100 rounded"><span className="text-sm">{p.name} ({p.rollNumber})</span><button onClick={() => handleSelectPerformer(p)} className="p-1.5 bg-green-500 text-white rounded-full hover:bg-green-600"><FaPlus size={12} /></button></li>)}</ul></div>
                    {/* FIXED: Removed fixed height 'h-64' for a more fluid layout */}
                    <div className="border rounded-lg p-3"><h3 className="font-semibold mb-2 text-center">Selected Top Performers ({currentTopPerformers.length} / 3)</h3><ul className="min-h-[16rem] overflow-y-auto space-y-2">{currentTopPerformers.map((p, i) => <li key={p.id} className="flex items-center justify-between p-2 bg-yellow-100 rounded"><span className="font-bold text-yellow-700">#{i+1}</span><span className="text-sm font-semibold">{p.name} ({p.rollNumber})</span><button onClick={() => handleRemovePerformer(p.id)} className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"><FaTimes size={12} /></button></li>)}</ul></div>
                </div>
            </div>

            {Object.keys(performerSelections).length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="bg-surface p-6 rounded-lg shadow-md">
                        <div className="flex items-center mb-4"><FaTrophy className="text-2xl text-yellow-500 mr-3" /><h2 className="text-2xl font-bold">Top Performer Certificates</h2></div>
                        <div className="space-y-6">
                            {Object.entries(performerSelections).map(([competition, winners]) => (
                                winners.length > 0 && (
                                <div key={competition}>
                                    <h3 className="font-bold text-lg text-primary border-b-2 border-primary mb-3 pb-2">{competition}</h3>
                                    <ul className="space-y-3">
                                        {winners.map((p, i) => (
                                            <li key={p.id} className="flex justify-between items-center bg-yellow-50 p-3 rounded-md"><div className="flex items-center"><span className="font-bold text-yellow-600 mr-3">#{i + 1}</span><span className="text-lg">{p.name}</span></div><div className="flex space-x-2"><button onClick={() => handleAction('preview', p, 'Top Performer', competition)} className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"><FaEye /></button><button onClick={() => handleAction('download', p, 'Top Performer', competition)} className="flex items-center bg-green-500 text-white font-semibold py-1 px-3 rounded hover:bg-green-600 text-sm"><FaDownload className="mr-2"/>Download</button></div></li>
                                        ))}
                                    </ul>
                                </div>
                                )
                            ))}
                        </div>
                    </div>
                    <div className="bg-surface p-6 rounded-lg shadow-md">
                        <div className="flex items-center mb-4"><FaUsers className="text-2xl text-blue-500 mr-3" /><h2 className="text-2xl font-bold">Participation Certificates</h2></div>
                        <div className="mb-4">
                            <label htmlFor="participation-filter" className="block text-sm font-medium text-gray-700 mb-2">
                                Show participants for:
                            </label>
                            <select
                                id="participation-filter"
                                value={participationCompetition}
                                onChange={(e) => setParticipationCompetition(e.target.value)}
                                className="form-select w-full rounded-md"
                            >
                                {event.competitionsAvailable?.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <p className="text-sm text-text-secondary mb-4">(Excludes the top 3 performers for this activity)</p>
                        {/* FIXED: Removed fixed max-height for a more fluid layout */}
                        <div className="overflow-y-auto pr-2"><ul className="space-y-2">{generalParticipants.map(p => <li key={p.id} className="flex justify-between items-center bg-slate-100 p-3 rounded-md"><span className="text-lg">{p.name}</span><div className="flex space-x-2"><button onClick={() => handleAction('preview', p, 'Participation', participationCompetition)} className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"><FaEye /></button><button onClick={() => handleAction('download', p, 'Participation', participationCompetition)} className="flex items-center bg-green-500 text-white font-semibold py-1 px-3 rounded hover:bg-green-600 text-sm"><FaDownload className="mr-2"/>Download</button></div></li>)}</ul></div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CertificatePage;