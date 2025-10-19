'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faPaperPlane } from '@fortawesome/free-solid-svg-icons';

export default function ApplyForm({ ad, onClose }) {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [profile, setProfile] = useState(null);

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        age: '',
        email: '',
        phone: '',
        location: ''
    });

    useEffect(() => {
        if (user && user.type === 'people') {
            fetch(`http://localhost:5001/people/${user.user_id}`, {
                credentials: 'include'
            })
            .then(response => response.json())
            .then(data => {
                setProfile(data);
                setFormData({
                    first_name: data.first_name || '',
                    last_name: data.last_name || '',
                    age: data.age || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    location: data.location || ''
                });
            })
            .catch(err => console.error('Erreur lors du chargement du profil:', err));
        }
    }, [user]);

    function onSubmit(event) {
        event.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        const sFormData = new FormData(event.currentTarget);
        sFormData.append('ads_id', ad.id);
        
        if (user && user.type === 'people') {
            sFormData.append('person_id', user.user_id);
        }

        fetch('http://localhost:5001/candidatures', {
            method: 'POST',
            body: sFormData
        })
        .then(response => response.json().then(data => ({ response, data }))) //récupère la réponse et les données du serveur
        .then(({ response, data }) => {
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la soumission');
            }
            setSuccess('Candidature envoyée avec succès !');
            setTimeout(() => {
                setIsLoading(false);
                onClose();
            }, 2000);
        })
        .catch(err => {
            setIsLoading(false);
            setError(err.message || 'Une erreur est survenue');
            console.error(err);
        });
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-gradient-to-r from-[var(--secondary)] to-[var(--tertiary)] p-6 text-white">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-2xl text-white hover:text-gray-400"
                    >
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                    <h2 className="text-2xl font-bold">Postuler pour :</h2>
                    <p className="text-lg mt-1">{ad.title}</p>
                </div>

                <form onSubmit={onSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">
                                Prénom <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium">
                                Nom <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="last_name"
                                value={formData.last_name}
                                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--tertiary)]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">
                                Âge <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="age"
                                value={formData.age}
                                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                min={0}
                                max={100}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--tertiary)]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">
                                Téléphone <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium">
                                Localisation <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--tertiary)]"
                            />
                            <label className='text-xs text-gray-600'>Format attendu: Ville, Pays</label>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            CV <span className="text-red-500">*</span>
                        </label>
                        {profile?.cv_url && (
                            <p className="text-xs mb-2 text-gray-600">
                                Vous avez déjà un CV enregistré. Vous pouvez en télécharger un nouveau ou utiliser celui enregistré.
                            </p>
                        )}
                        <input
                            type="file"
                            name="cv"
                            required={!profile?.cv_url}
                            accept=".pdf,.docx"
                            className="file:bg-gray-300 file:px-2 file:py-1 file:mr-2 file:rounded file:text-sm file:cursor-pointer w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-[var(--secondary)] transition-colors duration-200"
                        />
                        <label className='text-xs text-gray-600'>Fichiers acceptés : .pdf, .docx</label>
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            Lettre de motivation <span className='text-xs opacity-50'>(optionnel)</span>
                        </label>
                        <input
                            type="file"
                            name="cover_letter"
                            accept=".pdf,.docx"
                            className="file:bg-gray-300 file:px-2 file:py-1 file:mr-2 file:rounded file:text-sm file:cursor-pointer w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-[var(--tertiary)] transition-colors duration-200"
                        />
                        <label className='text-xs text-gray-600'>Fichiers acceptés : .pdf, .docx</label>
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            Message <span className='text-xs opacity-50'>(optionnel)</span>
                        </label>
                        <textarea
                            name="message"
                            rows="4"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                            placeholder="Parlez-nous de votre motivation..."
                        />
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

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-200"
                            disabled={isLoading}
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] text-white py-3 rounded-lg hover:opacity-80 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isLoading ? 'Envoi...' : 'Envoyer ma candidature'}
                            {!isLoading && <FontAwesomeIcon icon={faPaperPlane} />}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}