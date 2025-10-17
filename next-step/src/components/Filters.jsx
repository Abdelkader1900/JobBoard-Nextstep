'use client';

import { useState, useEffect } from 'react';

export default function Filters({ ads, onFiltersApply }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Tout');
    const [selectedCompany, setSelectedCompany] = useState('Tout');
    const [selectedContractType, setSelectedContractType] = useState('Tout');
    const [categories, setCategories] = useState(['Tout']);
    const [companies, setCompanies] = useState(['Tout']);
    const [isLoading, setIsLoading] = useState(false);

    const contractTypes = ['Tout', 'CDI', 'CDD', 'Stage', 'Alternance', 'Freelance', 'Temps partiel'];

    useEffect(() => {
        fetch('http://localhost:5001/categories')
            .then(response => response.json())
            .then(data => {
                if (data.categories) {
                    setCategories(['Tout', ...data.categories.map(cat => cat.name)]);
                }
            })
            .catch(err => console.error('Erreur catégories:', err));

        fetch('http://localhost:5001/companies')
            .then(response => response.json())
            .then(data => {
                if (data.companies) {
                    setCompanies(['Tout', ...data.companies.map(comp => comp.name)]);
                }
            })
            .catch(err => console.error('Erreur entreprises:', err));
    }, []);

    const filterAds = () => {
        setIsLoading(true);
        let filtered = ads;

        if (searchQuery.trim()) {
            filtered = filtered.filter( ad =>ad.title.toLowerCase().includes(searchQuery.toLowerCase()) || ad.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        if (selectedCategory !== 'Tout') {
            filtered = filtered.filter(ad => ad.category === selectedCategory);
        }

        if (selectedCompany !== 'Tout') {
            filtered = filtered.filter(ad => ad.company === selectedCompany);
        }

        if (selectedContractType !== 'Tout') {
            filtered = filtered.filter(ad => ad.contract_type === selectedContractType);
        }

        setIsLoading(false);
        onFiltersApply(filtered);
    };

    const handleReset = () => {
        setSearchQuery('');
        setSelectedCategory('Tout');
        setSelectedCompany('Tout');
        setSelectedContractType('Tout');
        onFiltersApply(ads);
    };

    return (
        <div className="bg-conic from-[var(--secondary)]/80 from-15% via-[var(--tertiary)]/80 via-65% to-[var(--secondary)]/80 to-90% rounded-lg p-[3px] mb-8">
            <div className="bg-white border border-transparent rounded-lg">
                <div className="p-6 bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15">
                    <h2 className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-60% bg-clip-text text-transparent text-2xl font-bold mb-6">
                        Filtrer les annonces
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Recherche</label>
                            <input
                                type="text"
                                placeholder="Titre ou description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Catégorie</label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Entreprise</label>
                            <select
                                value={selectedCompany}
                                onChange={(e) => setSelectedCompany(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--tertiary)]"
                            >
                                {companies.map((comp) => (
                                    <option key={comp} value={comp}>
                                        {comp}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Type de contrat</label>
                            <select
                                value={selectedContractType}
                                onChange={(e) => setSelectedContractType(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--secondary)]"
                            >
                                {contractTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Actions</label>
                            <div className="flex gap-2">
                                <button
                                    onClick={filterAds}
                                    disabled={isLoading}
                                    className="flex-1 bg-[var(--tertiary)] hover:bg-[var(--tertiary)]/70 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                                >
                                    {isLoading ? 'Chargement...' : 'Rechercher'}
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="flex-1 bg-[var(--secondary)] hover:bg-[var(--secondary)]/70 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                                >
                                    Réinitialiser
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}