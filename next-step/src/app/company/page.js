'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faGlobe, faUsers, faFileAlt, faImage, faEdit, faPlus } from '@fortawesome/free-solid-svg-icons';
import Footer from '@/components/Layout/Footer';
import EditCompanyForm from '@/components/EditCompanyForm';
import CreateAdForm from '@/components/CreateAdForm';

export default function CompanyPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [company, setCompany] = useState(null);
    const [error, setError] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showCreateAdModal, setShowCreateAdModal] = useState(false);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/');
            return;
        }

        if (user && user.user_id) {
            loadCompanyData();
        }
    }, [user, isLoading, router]);

    const loadCompanyData = () => {
        fetch(`http://localhost:5001/companies/${user.user_id}`, {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(response => response.json())
        .then(companyData => {
            if (!companyData.error) {
                setCompany(companyData);
            } else {
                setError('Erreur lors du chargement de l\'entreprise');
            }
        })
        .catch(err => {
            setError('Erreur lors du chargement des données');
            console.error('Erreur:', err);
        });
    };

    return (
        <>
            <div className={`bg-[url('/profile-bg.jpg')] bg-cover bg-fixed bg-center min-h-screen py-12 px-8`}>
                {company && (
                    <div className="max-w-4xl mx-auto">
                        <div className='bg-white rounded-lg'>
                            <div className="w-full bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15 p-6 space-y-6">
                                <div className="flex flex-wrap justify-between items-center gap-4">
                                    <h1 className="text-4xl font-bold text-gray-800">Profil Entreprise</h1>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setShowCreateAdModal(true)}
                                            className="bg-[var(--tertiary)] text-white px-6 py-3 rounded-lg hover:bg-[var(--tertiary)]/80 flex items-center gap-2"
                                        >
                                            <FontAwesomeIcon icon={faPlus} />
                                            Créer une annonce
                                        </button>
                                        <button
                                            onClick={() => setShowEditModal(true)}
                                            className="bg-[var(--secondary)] text-white px-6 py-3 rounded-lg hover:bg-[var(--secondary)]/80"
                                        >
                                            <FontAwesomeIcon icon={faEdit} className="mr-2" />
                                            Modifier le profil
                                        </button>
                                    </div>
                                </div>

                                <div className="flex justify-center mb-4">
                                    {company.logo ? (
                                        <img
                                            src={company.logo}
                                            alt="Logo"
                                            className="w-35 h-35 object-cover rounded-full border-4 border-[var(--secondary)]"
                                        />
                                    ) : (
                                        <div className="w-35 h-35 rounded-full border-4 border-[var(--secondary)] flex items-center justify-center bg-gray-100">
                                            <FontAwesomeIcon icon={faImage} className="text-[var(--secondary)] text-6xl" />
                                        </div>
                                    )}
                                </div>

                                <div className="mb-6 text-center">
                                    <h2 className="text-gray-800 text-3xl font-bold">
                                        {company.name}
                                    </h2>
                                </div>

                                <div className="space-y-4 mb-6">
                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faEnvelope} className="text-[var(--secondary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Email</p>
                                            <p className="text-gray-600 font-semibold text-lg">{company.email}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faGlobe} className="text-[var(--tertiary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Site Web</p>
                                            <a 
                                                href={company.website_link} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="text-[var(--tertiary)] font-semibold text-lg hover:underline"
                                            >
                                                {company.website_link}
                                            </a>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faUsers} className="text-[var(--secondary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Taille</p>
                                            <p className="text-gray-600 font-semibold text-lg">{company.company_size} employés</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 mt-6">
                                    <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                                        <FontAwesomeIcon icon={faFileAlt} className="mr-3 text-[var(--secondary)] text-2xl" />
                                        À propos
                                    </h3>
                                    <div className="bg-[var(--secondary)]/10 border-l-4 border-[var(--secondary)] p-4 rounded">
                                        <p className="text-gray-700 leading-relaxed">
                                            {company.description}
                                        </p>
                                    </div>
                                </div>

                                {error && (
                                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                                        {error}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {isLoading && (
                    <div className="max-w-4xl mx-auto text-center">
                        <p className="text-gray-600 text-xl">Chargement...</p>
                    </div>
                )}
            </div>

            {showEditModal && (
                <EditCompanyForm
                    user={user}
                    company={company}
                    onClose={() => setShowEditModal(false)}
                    onUpdate={loadCompanyData}
                />
            )}

            {showCreateAdModal && (
                <CreateAdForm
                    user={user}
                    company={company}
                    onClose={() => setShowCreateAdModal(false)}
                    onAdCreated={() => {
                        console.log('Annonce créée avec succès');
                    }}
                />
            )}

            <Footer />
        </>
    );
}