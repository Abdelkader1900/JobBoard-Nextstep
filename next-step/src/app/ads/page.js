'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdsCard from '@/components/AdsCard';
import AdDetails from '@/components/AdDetails';
import ApplyForm from '@/components/ApplyForm';
import Footer from '@/components/Layout/Footer';
import Filters from '@/components/Filters';

export default function AdsPage() {
    const [allAds, setAllAds] = useState([]);
    const [ads, setAds] = useState([]);
    const [selectedAd, setSelectedAd] = useState(null);
    const [applyingAd, setApplyingAd] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('http://localhost:5001/ads')
            .then(response => response.json().then(data => ({ response, data })))
            .then(({ response, data }) => {
                if (!response.ok) {
                    throw new Error(data.error || 'Erreur lors de la récupération des annonces');
                }
                if (data.ads && data.ads.length > 0) {
                    setAllAds(data.ads);
                    setAds(data.ads);
                    setSelectedAd(data.ads[0]);
                }
                setIsLoading(false);
            })
            .catch(err => {
                setError(err.message || 'Une erreur est survenue');
                setIsLoading(false);
                console.error(err);
            });
    }, []);

    const handleFiltersApply = (filtered) => {
        if (filtered.length > 0) {
            setAds(filtered);
            setSelectedAd(filtered[0]);
            setError('');
        } else {
            setAds([]);
            setSelectedAd(null);
            setError('Aucune annonce trouvée pour vos filtres');
        }
    };

    return (
        <>
            <div className={`bg-[url('/ads-bg.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen transition-all duration-300`}>
                <div className="px-8 md:px-12 mb-8">
                    {!isLoading && <Filters ads={allAds} onFiltersApply={handleFiltersApply} />}
                </div>

                <div className="overflow-x-auto snap-x snap-mandatory scrollbar-hide py-4 px-8">
                    {isLoading ? (
                        <div className="text-center text-gray-500">Chargement des annonces...</div>
                    ) : error ? (
                        <div className="text-center text-red-500 text-lg">{error}</div>
                    ) : ads.length === 0 ? (
                        <div className="text-center text-gray-500 text-lg">Aucune annonce trouvée</div>
                    ) : (
                        <div className="flex gap-6 min-w-max">
                            {ads.map((ad) => (
                                <AdsCard
                                    key={ad.id}
                                    ad={ad}
                                    onClick={() => setSelectedAd(ad)}
                                    isSelected={selectedAd?.id === ad.id}
                                    onApply={setApplyingAd}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="px-8 md:px-12">
                    {selectedAd && <AdDetails ad={selectedAd} />}
                </div>
            </div>

            {applyingAd && (
                <ApplyForm 
                    ad={applyingAd} 
                    onClose={() => setApplyingAd(null)} 
                />
            )}
            <Footer />
        </>
    );
}