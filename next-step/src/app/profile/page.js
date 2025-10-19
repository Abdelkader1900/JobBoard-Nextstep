'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone, faMapMarkerAlt, faCake, faFileAlt, faUserCircle, faEdit, faBriefcase, faGraduationCap, faTools } from '@fortawesome/free-solid-svg-icons';
import Footer from '@/components/Layout/Footer';
import EditProfileForm from '@/components/EditProfileForm';

export default function ProfilePage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [profile, setProfile] = useState(null);
    const [skills, setSkills] = useState([]);
    const [education, setEducation] = useState([]);
    const [experience, setExperience] = useState([]);
    const [error, setError] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/');
            return;
        }

        if (user && user.user_id) {
            userProfil();
        }
    }, [user, isLoading, router]);

    const userProfil = () => {
        fetch(`http://localhost:5001/people/${user.user_id}`, {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(response => response.json())
        .then(profileData => {
            if (!profileData.error) {
                setProfile(profileData);
            }
            
            return fetch(`http://localhost:5001/people/${user.user_id}/skills`, {
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
        })
        .then(response => response.json())
        .then(skillsData => {
            if (!skillsData.error) {
                setSkills(skillsData.skills || []);
            }
            
            return fetch(`http://localhost:5001/people/${user.user_id}/education`, {
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
        })
        .then(response => response.json())
        .then(educationData => {
            if (!educationData.error) {
                setEducation(educationData.education || []);
            }
            
            return fetch(`http://localhost:5001/people/${user.user_id}/experience`, {
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
        })
        .then(response => response.json())
        .then(experienceData => {
            if (!experienceData.error) {
                setExperience(experienceData.experience || []);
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
                {profile && (
                    <div className="max-w-4xl mx-auto">
                        <div className='bg-white rounded-lg'>
                            <div className="w-full bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15 p-6 space-y-6">
                                <div className="flex justify-between items-center">
                                    <h1 className="text-4xl font-bold text-gray-800">Mon Profil</h1>
                                    <button
                                        onClick={() => setShowEditModal(true)}
                                        className="bg-[var(--secondary)] text-white px-6 py-3 rounded-lg hover:bg-[var(--secondary)]/80"
                                    >
                                        <FontAwesomeIcon icon={faEdit} className="mr-2" />
                                        Modifier mon profil
                                    </button>
                                </div>

                                <div className="flex justify-center mb-4">
                                    {profile.profile_photo_url ? (
                                        <img
                                            src={profile.profile_photo_url}
                                            alt="Photo de profil"
                                            className="w-35 h-35 object-cover rounded-full border-4 border-[var(--secondary)]"
                                        />
                                    ) : (
                                        <div className="w-35 h-35 rounded-full border-4 border-[var(--secondary)] flex items-center justify-center">
                                            <FontAwesomeIcon icon={faUserCircle} className="text-[var(--secondary)] text-6xl" />
                                        </div>
                                    )}
                                </div>

                                <div className="mb-6 text-center">
                                    <h2 className="text-gray-800 text-3xl font-bold">
                                        {profile.first_name} {profile.last_name}
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faEnvelope} className="text-[var(--secondary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Email</p>
                                            <p className="text-gray-600 font-semibold text-lg">{profile.email}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faPhone} className="text-[var(--tertiary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Téléphone</p>
                                            <p className="text-gray-600 font-semibold text-lg">{profile.phone}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[var(--secondary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Localisation</p>
                                            <p className="text-gray-600 font-semibold text-lg">{profile.location || 'Pas d\'infos'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faCake} className="text-[var(--tertiary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Âge</p>
                                            <p className="text-gray-600 font-semibold text-lg">{profile.age ? `${profile.age} ans` : 'Pas d\'infos'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start space-x-3">
                                        <FontAwesomeIcon icon={faFileAlt} className="text-[var(--secondary)] text-xl mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-800 font-medium">Mon CV</p>
                                            {profile.cv_url ? (
                                                <p className="text-gray-600 font-semibold text-lg">Uploadé</p>
                                            ) : (
                                                <p className="text-gray-600 font-semibold text-lg">Pas uploadé</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 mt-2">
                                    <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                                        <FontAwesomeIcon icon={faTools} className="mr-3 text-[var(--secondary)] text-2xl" />
                                        Compétences
                                    </h3>
                                    <div className="flex flex-wrap gap-3">
                                        {skills.length > 0 ? (
                                            skills.map(skill => (
                                                <div key={skill.id} className="bg-[var(--secondary)]/20 text-[var(--secondary)] px-4 py-2 rounded-full font-semibold border border-[var(--secondary)]/30">
                                                    {skill.name}
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-600">Aucune compétence ajoutée</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2 mt-2">
                                    <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                                        <FontAwesomeIcon icon={faGraduationCap} className="mr-3 text-[var(--tertiary)] text-2xl" />
                                        Formation
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {education.length > 0 ? (
                                            education.map(edu => (
                                                <div key={edu.id} className="text-gray-600 bg-[var(--secondary)]/20 text-[var(--secondary)] p-4 rounded-lg border border-[var(--secondary)]/30">
                                                    <h4 className="font-bold text-lg">{edu.school}</h4>
                                                    <p className="font-bold">{edu.formation_type}</p>
                                                    <p className="text-sm">{edu.start_date} au {edu.end_date}</p>
                                                    {edu.description && <p className="mt-3 text-sm">{edu.description}</p>}
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-600">Aucune formation ajoutée</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2 my-2">
                                    <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                                        <FontAwesomeIcon icon={faBriefcase} className="mr-3 text-[var(--secondary)] text-2xl" />
                                        Expérience
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {experience.length > 0 ? (
                                            experience.map(exp => (
                                                <div key={exp.id} className="text-gray-600 bg-[var(--secondary)]/20 text-[var(--secondary)] p-4 rounded-lg border border-[var(--secondary)]/30">
                                                    <h4 className="font-bold text-lg">{exp.post_type}</h4>
                                                    <p className="font-bold">{exp.company} - {exp.contract_type}</p>
                                                    <p className="text-sm">{exp.start_date} au {exp.end_date}</p>
                                                    {exp.description && <p className="mt-3 text-sm">{exp.description}</p>}
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-600">Aucune expérience ajoutée</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {showEditModal && (
                <EditProfileForm
                    user={user}
                    profile={profile}
                    onClose={() => setShowEditModal(false)}
                    onUpdate={userProfil}
                />
            )}

            <Footer />
        </>
    );
}