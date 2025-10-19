'use client';

import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faPaperPlane } from '@fortawesome/free-solid-svg-icons';

export default function CreateAdForm({ user, company, onClose, onAdCreated }) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [categories, setCategories] = useState([]);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        contract_type: '',
        salary: '',
        duration: '',
        required_degree: '',
        category_id: ''
    });

    const contractTypes = ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance', 'Temps partiel'];

    useEffect(() => {
        fetch('http://localhost:5001/categories', {
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => {
            if (data.categories) {
                setCategories(data.categories);
            }
        })
        .catch(err => console.error('Erreur lors du chargement des catégories:', err));
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        const adData = {
            ...formData,
            company_id: user.user_id
        };

        fetch('http://localhost:5001/ads', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(adData)
        })
        .then(response => response.json().then(data => ({ response, data })))
        .then(({ response, data }) => {
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la création de l\'annonce');
            }
            
            setSuccess('Annonce créée avec succès !');
            setTimeout(() => {
                setIsLoading(false);
                onAdCreated();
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
                    <h2 className="text-2xl font-bold">Créer une nouvelle annonce</h2>
                    <p className="text-sm mt-1">{company?.name}</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Titre du poste <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            placeholder="Ex: Développeur Full Stack Senior"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description du poste <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                            rows="6"
                            placeholder="Décrivez le poste, les responsabilités, l'équipe..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Localisation <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                required
                                placeholder="Ex: Paris, France"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Type de contrat <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.contract_type}
                                onChange={(e) => setFormData({ ...formData, contract_type: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            >
                                <option value="">Sélectionnez un type</option>
                                {contractTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Salaire <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.salary}
                                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                                required
                                placeholder="Ex: 45 000 - 55 000 € / an"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Durée <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.duration}
                                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                required
                                placeholder="Ex: Temps plein, 6 mois..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Diplôme requis <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.required_degree}
                                onChange={(e) => setFormData({ ...formData, required_degree: e.target.value })}
                                required
                                placeholder="Ex: Bac+5 en informatique"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Catégorie <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.category_id}
                                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            >
                                <option value="">Sélectionnez une catégorie</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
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

                    <div className="flex gap-4 pt-4">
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
                            {isLoading ? 'Création en cours' : 'Créer l\'annonce'}
                            {!isLoading && <FontAwesomeIcon icon={faPaperPlane} />}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}