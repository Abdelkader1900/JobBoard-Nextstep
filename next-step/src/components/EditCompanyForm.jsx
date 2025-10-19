'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faSave, faImage } from '@fortawesome/free-solid-svg-icons';

export default function EditCompanyForm({ user, company, onClose, onUpdate }) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [formData, setFormData] = useState({
        name: company?.name || '',
        email: company?.email || '',
        website_link: company?.website_link || '',
        company_size: company?.company_size || '',
        description: company?.description || ''
    });
    
    const [logoPreview, setLogoPreview] = useState(company?.logo || null);
    const [logoFile, setLogoFile] = useState(null);

    const companySizes = ['1-10', '11-50', '51-200', '201-500', '500+'];

    const logoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        const submitFormData = new FormData();
        
        Object.keys(formData).forEach(key => {
            if (formData[key]) {
                submitFormData.append(key, formData[key]);
            }
        });

        if (logoFile) {
            submitFormData.append('logo', logoFile);
        }

        fetch(`http://localhost:5001/companies/${user.user_id}`, {
            method: 'PATCH',
            body: submitFormData,
            credentials: 'include'
        })
        .then(response => response.json().then(data => ({ response, data })))
        .then(({ response, data }) => {
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la mise à jour');
            }
            
            setSuccess('Profil mis à jour avec succès !');
            setTimeout(() => {
                setIsLoading(false);
                onUpdate();
                onClose();
            }, 2000);
        })
        .catch(err => {
            setIsLoading(false);
            setError(err.message || 'Une erreur est survenue');
            console.error(err);
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
                <div className="sticky top-0 bg-gradient-to-r from-[var(--secondary)] to-[var(--tertiary)] p-6 text-white z-10">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-2xl text-white hover:text-gray-300"
                    >
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                    <h2 className="text-2xl font-bold">Modifier votre profil entreprise</h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="flex flex-col items-center space-y-4">
                        <div className="relative">
                            {logoPreview ? (
                                <img src={logoPreview} alt="Logo entreprise" className="w-32 h-32 object-cover rounded-full border-4 border-[var(--secondary)]"/>
                            ) : (
                                <div className="w-32 h-32 rounded-full border-4 border-[var(--secondary)] flex items-center justify-center bg-gray-100">
                                    <FontAwesomeIcon icon={faImage} className="text-[var(--secondary)] text-4xl" />
                                </div>
                            )}
                        </div>
                        <div className="w-full max-w-md">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Logo de l'entreprise
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={logoChange}
                                className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-[var(--secondary)] transition-colors file:bg-[var(--secondary)] file:text-white file:px-4 file:py-2 file:rounded file:border-0 file:mr-4 file:cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nom de l'entreprise <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Site web <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="url"
                                value={formData.website_link}
                                onChange={(e) => setFormData({ ...formData, website_link: e.target.value })}
                                required
                                placeholder="https:/votresite.fr"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Taille de l'entreprise <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.company_size}
                                onChange={(e) => setFormData({ ...formData, company_size: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            >
                                <option value="">Sélectionnez une taille</option>
                                {companySizes.map((size) => (
                                    <option key={size} value={size}>
                                        {size} employés
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                            rows="2"
                            placeholder="Décrivez votre entreprise, sa mission, ses valeurs..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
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

                    <div className="flex sticky gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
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