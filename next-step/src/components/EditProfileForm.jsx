'use client';

import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faSave, faPlus, faTrash, faUserCircle } from '@fortawesome/free-solid-svg-icons';

export default function EditProfileForm({ user, profile, onClose, onUpdate }) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [formData, setFormData] = useState({
        first_name: profile?.first_name || '',
        last_name: profile?.last_name || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        location: profile?.location || '',
        age: profile?.age || ''
    });
    
    const [profilePhotoPreview, setProfilePhotoPreview] = useState(profile?.profile_photo_url || null);
    const [profilePhotoFile, setProfilePhotoFile] = useState(null);
    const [cvFile, setCvFile] = useState(null);
    
    const [skills, setSkills] = useState([]);
    const [education, setEducation] = useState([]);
    const [experience, setExperience] = useState([]);
    const [newSkill, setNewSkill] = useState('');
    const [newEducation, setNewEducation] = useState({
        school: '', start_date: '', end_date: '', formation_type: '', description: ''
    });
    const [newExperience, setNewExperience] = useState({
        company: '', start_date: '', end_date: '', contract_type: '', post_type: '', description: ''
    });

    const contractTypes = ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance', 'Temps partiel'];

    useEffect(() => {
        fetch(`http://localhost:5001/people/${user.user_id}/skills`, {
            credentials: 'include'
        })
        .then(response => response.json())
        .then(skillsData => {
            if (!skillsData.error) setSkills(skillsData.skills || []);
            
            return fetch(`http://localhost:5001/people/${user.user_id}/education`, {
                credentials: 'include'
            });
        })
        .then(response => response.json())
        .then(educationData => {
            if (!educationData.error) setEducation(educationData.education || []);
            
            return fetch(`http://localhost:5001/people/${user.user_id}/experience`, {
                credentials: 'include'
            });
        })
        .then(response => response.json())
        .then(experienceData => {
            if (!experienceData.error) setExperience(experienceData.experience || []);
        })
        .catch(err => {
            console.error('Erreur:', err);
        });
    }, [user]);

    const photoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfilePhotoFile(file);
            setProfilePhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        const formDataToSend = new FormData();
        
        Object.keys(formData).forEach(key => {
            if (formData[key]) {
                formDataToSend.append(key, formData[key]);
            }
        });

        if (profilePhotoFile) {
            formDataToSend.append('profile_photo', profilePhotoFile);
        }

        if (cvFile) {
            formDataToSend.append('cv', cvFile);
        }

        fetch(`http://localhost:5001/people/${user.user_id}`, {
            method: 'PATCH',
            credentials: 'include',
            body: formDataToSend
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                throw new Error(data.error);
            }

            setSuccess('Profil mis à jour avec succès !');
            alert('Profil mis à jour avec succès !');
            setTimeout(() => {
                onUpdate();
                onClose();
            }, 1500);
        })
        .catch(err => {
            setError(err.message || 'Erreur lors de la mise à jour');
            alert(err.message || 'Erreur lors de la mise à jour');
            setIsLoading(false);
        });
    };

    const handleAddSkill = () => {
        if (!newSkill.trim()) return;

        fetch('http://localhost:5001/skills', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({person_id: user.user_id, name: newSkill})
        })
        .then(response => response.json())
        .then(data => {
            if (!data.error) {
                setSkills([...skills, data]);
                setNewSkill('');
            } else {
                setError(data.error);
            }
        })
        .catch(err => {
            setError('Erreur lors de l\'ajout de la compétence');
        });
    };

    const handleAddEducation = () => {
        if (!newEducation.school || !newEducation.start_date || !newEducation.end_date || !newEducation.formation_type || !newEducation.description) {
            setError('Veuillez remplir tous les champs de la formation');
            return;
        }

        fetch('http://localhost:5001/education', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({person_id: user.user_id, ...newEducation})
        })
        .then(response => response.json())
        .then(data => {
            if (!data.error) {
                setEducation([...education, data]);
                setNewEducation({ school: '', start_date: '', end_date: '', formation_type: '', description: '' });
                setError('');
            } else {
                setError(data.error);
            }
        })
        .catch(err => {
            setError('Erreur lors de l\'ajout de la formation');
        });
    };

    const handleAddExperience = () => {
        if (!newExperience.company || !newExperience.start_date || !newExperience.end_date || !newExperience.contract_type || !newExperience.post_type || !newExperience.description) {
            setError('Veuillez remplir tous les champs de l\'expérience');
            return;
        }

        fetch('http://localhost:5001/experience', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({person_id: user.user_id, ...newExperience})
        })
        .then(response => response.json())
        .then(data => {
            if (!data.error) {
                setExperience([...experience, data]);
                setNewExperience({ company: '', start_date: '', end_date: '', contract_type: '', post_type: '', description: '' });
                setError('');
            } else {
                setError(data.error);
            }
        })
        .catch(err => {
            setError('Erreur lors de l\'ajout de l\'expérience');
        });
    };

    const handleDeleteSkill = (skillId) => {
        fetch(`http://localhost:5001/skills/${skillId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => {
            if (response.ok) {
                setSkills(skills.filter(s => s.id !== skillId));
            }
        })
        .catch(err => {
            console.error('Erreur:', err);
        });
    };

    const handleDeleteEducation = (educationId) => {
        fetch(`http://localhost:5001/education/${educationId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => {
            if (response.ok) {
                setEducation(education.filter(e => e.id !== educationId));
            }
        })
        .catch(err => {
            console.error('Erreur:', err);
        });
    };

    const handleDeleteExperience = (experienceId) => {
        fetch(`http://localhost:5001/experience/${experienceId}`, {
            method: 'DELETE',
            credentials: 'include'
        })
        .then(response => {
            if (response.ok) {
                setExperience(experience.filter(e => e.id !== experienceId));
            }
        })
        .catch(err => {
            console.error('Erreur:', err);
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-gradient-to-r from-[var(--secondary)] to-[var(--tertiary)] p-6 text-white z-10">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-2xl text-white hover:text-gray-400"
                    >
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                    <h2 className="text-2xl font-bold">Modifier mon profil</h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="text-center">
                        <label className="cursor-pointer">
                            <div className="w-32 h-32 mx-auto rounded-full border-4 border-[var(--secondary)] flex items-center justify-center overflow-hidden">
                                {profilePhotoPreview ? (
                                    <img src={profilePhotoPreview} alt="Photo de profil" className="w-full h-full object-cover" />
                                ) : (
                                    <FontAwesomeIcon icon={faUserCircle} className="text-[var(--secondary)] text-6xl" />
                                )}
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={photoChange}
                            />
                            <p className="text-sm text-gray-800 mt-2 hover:text-[var(--secondary)]">Cliquer pour changer la photo</p>
                        </label>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Informations personnelles</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">
                                    Prénom <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.first_name}
                                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">
                                    Nom <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.last_name}
                                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">
                                    Email <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">
                                    Téléphone <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">
                                    Localisation <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                    placeholder="Ville, Pays"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">
                                    Âge <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={formData.age}
                                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                    min={0}
                                    max={100}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">CV</h3>
                        <div>
                            <label className="text-sm font-medium">Télécharger un CV <span className="text-red-500">*</span></label>
                            {profile?.cv_url && (
                                <p className="text-xs mb-2">
                                    Vous avez déjà un CV téléchargé (pas besoin d'en remettre un sauf si vous voulez le remplacer).
                                </p>
                            )}
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => setCvFile(e.target.files[0])}
                                className="file:bg-gray-300 file:px-2 file:py-1 file:mr-2 file:rounded file:text-sm file:cursor-pointer w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-[var(--secondary)]"
                            />
                            <label className='text-xs text-gray-600'>Fichiers acceptés : .pdf, .docx</label>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Compétences</h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {skills.map(skill => (
                                <div key={skill.id} className="bg-[var(--secondary)]/20 text-[var(--secondary)] px-2 py-1 rounded-full flex items-center gap-2">
                                    <span>{skill.name}</span>
                                    <button type="button" onClick={() => handleDeleteSkill(skill.id)}>
                                        <FontAwesomeIcon icon={faTrash} className="text-xs hover:text-red-600 cursors-pointer" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                placeholder="Compétence"
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                            />
                            <button type="button" onClick={handleAddSkill} className="bg-[var(--secondary)] text-white px-4 py-2 rounded-lg hover:opacity-60">
                                <FontAwesomeIcon icon={faPlus} />
                            </button>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Formation</h3>
                        <div className="space-y-3 mb-4">
                            {education.map(edu => (
                                <div key={edu.id} className="text-gray-600 bg-[var(--secondary)]/20 text-[var(--secondary)] border border-[var(--secondary)]/30 p-3 rounded-lg relative">
                                    <button type="button" onClick={() => handleDeleteEducation(edu.id)} className="absolute top-2 right-2 hover:text-red-600">
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                    <h4 className="font-bold">{edu.school}</h4>
                                    <p className="font-bold">{edu.formation_type}</p>
                                    <p className="text-xs">{edu.start_date} au {edu.end_date}</p>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 rounded-lg space-y-2">
                            <input
                                type="text"
                                value={newEducation.school}
                                onChange={(e) => setNewEducation({ ...newEducation, school: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEducation())}
                                placeholder="École *"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                            />
                            <input
                                type="text"
                                value={newEducation.formation_type}
                                onChange={(e) => setNewEducation({ ...newEducation, formation_type: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEducation())}
                                placeholder="Type de formation"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    value={newEducation.start_date}
                                    onChange={(e) => setNewEducation({ ...newEducation, start_date: e.target.value })}
                                    className="px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                                />
                                <input
                                    type="date"
                                    value={newEducation.end_date}
                                    onChange={(e) => setNewEducation({ ...newEducation, end_date: e.target.value })}
                                    className="px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                                />
                            </div>
                            <textarea
                                value={newEducation.description}
                                onChange={(e) => setNewEducation({ ...newEducation, description: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEducation())}
                                placeholder="Description"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                                rows="2"
                            />
                            <button type="button" onClick={handleAddEducation} className="w-full bg-[var(--tertiary)] text-white px-4 py-2 rounded-lg hover:opacity-80">
                                <FontAwesomeIcon icon={faPlus} className="mr-2" />
                                Ajouter une formation
                            </button>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Expérience</h3>
                        <div className="space-y-3 mb-4">
                            {experience.map(exp => (
                                <div key={exp.id} className="text-gray-600 bg-[var(--secondary)]/20 text-[var(--secondary)] border border-[var(--secondary)]/30 p-3 rounded-lg relative">
                                    <button type="button" onClick={() => handleDeleteExperience(exp.id)} className="absolute top-2 right-2 hover:text-red-600">
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                    <h4 className="font-bold">{exp.post_type}</h4>
                                    <p className="text-sm">{exp.company} - {exp.contract_type}</p>
                                    <p className="text-xs">{exp.start_date} au {exp.end_date}</p>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 rounded-lg space-y-2">
                            <input
                                type="text"
                                value={newExperience.company}
                                onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddExperience())}
                                placeholder="Entreprise *"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                            />
                            <input
                                type="text"
                                value={newExperience.post_type}
                                onChange={(e) => setNewExperience({ ...newExperience, post_type: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddExperience())}
                                placeholder="Poste"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                            />
                            <select
                                value={newExperience.contract_type}
                                onChange={(e) => setNewExperience({ ...newExperience, contract_type: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                            >
                                <option value="">Sélectionner un type de contrat *</option>
                                {contractTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    value={newExperience.start_date}
                                    onChange={(e) => setNewExperience({ ...newExperience, start_date: e.target.value })}
                                    className="px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                                />
                                <input
                                    type="date"
                                    value={newExperience.end_date}
                                    onChange={(e) => setNewExperience({ ...newExperience, end_date: e.target.value })}
                                    className="px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                                />
                            </div>
                            <textarea
                                value={newExperience.description}
                                onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddExperience())}
                                placeholder="Description"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-[var(--secondary)]"
                                rows="2"
                            />
                            <button type="button" onClick={handleAddExperience} className="w-full bg-[var(--secondary)] text-white px-4 py-2 rounded-lg hover:opacity-80">
                                <FontAwesomeIcon icon={faPlus} className="mr-2" />
                                Ajouter une expérience
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
                            {success}
                        </div>
                    )}

                    <div className="flex gap-4 pt-4 sticky bottom-0 bg-white pb-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-100"
                            disabled={isLoading}
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-gradient-to-r from-[var(--secondary)] to-[var(--tertiary)] text-white py-3 rounded-lg hover:opacity-80 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isLoading ? 'Enregistrement' : 'Enregistrer'}
                            {!isLoading && <FontAwesomeIcon icon={faSave} />}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}