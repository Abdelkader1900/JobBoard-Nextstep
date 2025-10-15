'use client';

import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone, faMapMarkerAlt, faCalendar, faBriefcase, faFileDownload, faUser } from '@fortawesome/free-solid-svg-icons';

export default function CandidaturesPage() {
    const [candidatures, setCandidatures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCandidatures = async () => {
            try {
                const response = await fetch('http://localhost:5001/candidatures');
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error || 'Erreur lors de la récupération');
                }
                
                setCandidatures(data.candidatures || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCandidatures();
    }, []);

    const downloadFile = (candidatureId, type) => {
        const url = type === 'cv' 
            ? `http://localhost:5001/file/candidature_cv/${candidatureId}`
            : `http://localhost:5001/file/cover_letter/${candidatureId}`;
        window.open(url, '_blank');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl text-gray-600">Chargement des candidatures...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl text-red-600">Erreur: {error}</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-[var(--secondary)] to-[var(--tertiary)] bg-clip-text text-transparent mb-8">
                    Toutes les candidatures ({candidatures.length})
                </h1>

                {candidatures.length === 0 ? (
                    <div className="text-center text-gray-500 py-12">
                        Aucune candidature pour le moment
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {candidatures.map((candidature) => (
                            <div 
                                key={candidature.id}
                                className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow p-6"
                            >
                                {/* En-tête */}
                                <div className="border-b pb-4 mb-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <FontAwesomeIcon icon={faUser} className="text-[var(--secondary)]" />
                                        <h2 className="text-xl font-bold text-gray-800">
                                            {candidature.first_name} {candidature.last_name}
                                        </h2>
                                    </div>
                                    {candidature.age && (
                                        <p className="text-sm text-gray-600">{candidature.age} ans</p>
                                    )}
                                </div>

                                {/* Informations de contact */}
                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                        <FontAwesomeIcon icon={faEnvelope} className="text-[var(--tertiary)] w-4" />
                                        <a href={`mailto:${candidature.email}`} className="hover:text-[var(--secondary)]">
                                            {candidature.email}
                                        </a>
                                    </div>

                                    {candidature.phone && (
                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <FontAwesomeIcon icon={faPhone} className="text-[var(--tertiary)] w-4" />
                                            <a href={`tel:${candidature.phone}`} className="hover:text-[var(--secondary)]">
                                                {candidature.phone}
                                            </a>
                                        </div>
                                    )}

                                    {candidature.location && (
                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[var(--tertiary)] w-4" />
                                            <span>{candidature.location}</span>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                        <FontAwesomeIcon icon={faCalendar} className="text-[var(--tertiary)] w-4" />
                                        <span>
                                            {new Date(candidature.date_applied).toLocaleDateString('fr-FR', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                        <FontAwesomeIcon icon={faBriefcase} className="text-[var(--tertiary)] w-4" />
                                        <span>Annonce ID: {candidature.ad_id.slice(0, 8)}...</span>
                                    </div>
                                </div>

                                {/* Message */}
                                {candidature.message && (
                                    <div className="mb-4">
                                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Message:</h3>
                                        <p className="text-sm text-gray-600 line-clamp-3 bg-gray-50 p-2 rounded">
                                            {candidature.message}
                                        </p>
                                    </div>
                                )}

                                {/* Fichiers */}
                                <div className="flex gap-2 pt-4 border-t">
                                    {candidature.resume && (
                                        <button
                                            onClick={() => downloadFile(candidature.id, 'cv')}
                                            className="flex-1 bg-[var(--secondary)] hover:bg-[var(--secondary)]/80 text-white text-sm py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <FontAwesomeIcon icon={faFileDownload} />
                                            CV
                                        </button>
                                    )}
                                    {candidature.cover_letter && (
                                        <button
                                            onClick={() => downloadFile(candidature.id, 'cover_letter')}
                                            className="flex-1 bg-[var(--tertiary)] hover:bg-[var(--tertiary)]/80 text-white text-sm py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <FontAwesomeIcon icon={faFileDownload} />
                                            Lettre
                                        </button>
                                    )}
                                </div>

                                {/* Badge statut */}
                                {candidature.person_id ? (
                                    <div className="mt-3 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full inline-block">
                                        Candidat inscrit
                                    </div>
                                ) : (
                                    <div className="mt-3 text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full inline-block">
                                        Candidat externe
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}