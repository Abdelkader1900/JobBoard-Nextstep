'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faPaperPlane } from '@fortawesome/free-solid-svg-icons';

export default function ApplyForm({ ad, onClose }) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [age, setAge] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [location, setLocation] = useState('');
    const [message, setMessage] = useState('');
    const [cv, setCv] = useState(null);
    const [coverLetter, setCoverLetter] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('ads_id', ad.id);
            formDataToSend.append('first_name', firstName);
            formDataToSend.append('last_name', lastName);
            formDataToSend.append('age', age);
            formDataToSend.append('email', email);
            formDataToSend.append('phone', phone);
            formDataToSend.append('location', location);
            formDataToSend.append('cv', cv);
            
            if (coverLetter) {
                formDataToSend.append('cover_letter', coverLetter);
            }
            if (message) {
                formDataToSend.append('message', message);
            }

            const response = await fetch('http://localhost:5001/candidatures', {
                method: 'POST',
                body: formDataToSend
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la soumission');
            }

            setSuccess(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 backdrop-blur-sm" onClick={onClose}></div>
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

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                            Candidature envoyée avec succès !
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">
                                Prénom <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="first_name"
                                required
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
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
                                required
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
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
                                required
                                min="16"
                                max="100"
                                value={age}
                                onChange={(e) => setAge(e.target.value)}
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
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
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
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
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
                                required
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--tertiary)]"
                            />
                            <label className='text-xs text-gray-600'>Format attendu: Ville, Pays</label>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            CV <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="file"
                            name="cv"
                            required
                            accept=".pdf,.docx"
                            onChange={(e) => setCv(e.target.files[0])}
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
                            onChange={(e) => setCoverLetter(e.target.files[0])}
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
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-[var(--secondary)]"
                            placeholder="Parlez-nous de votre motivation..."
                        />
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-200"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] text-white py-3 rounded-lg hover:opacity-80 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? 'Envoi...' : 'Envoyer ma candidature'}
                            <FontAwesomeIcon icon={faPaperPlane} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}