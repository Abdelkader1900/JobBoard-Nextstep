'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdsCard from '../components/AdsCard';
import AdDetails from '../components/AdDetails';
import SeeMoreCard from '../components/SeeMoreCard';
import ApplyForm from '../components/ApplyForm';
import Footer from '@/components/Layout/Footer';

export default function Home() {
    const [ads, setAds] = useState([]);
    const [selectedAd, setSelectedAd] = useState(null);
    const [applyingAd, setApplyingAd] = useState(null);
    const router = useRouter();

    useEffect(() => {
        const fetchAds = async () => {
            try {
                const response = await fetch('http://localhost:5001/ads/ten');
                const data = await response.json();
                if (data.ads && data.ads.length > 0) {
                    setAds(data.ads);
                    setSelectedAd(data.ads[0]);
                }
            } catch (error) {
                console.error('Erreur lors de la récupération des annonces:', error);
            }
        };
        fetchAds();
    }, []);

    return (
        <>
            <header className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] text-white py-12 px-8 md:px-12">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl lg:text-6xl font-bold mb-4">Bienvenue sur Next-Step</h1>
                    <p className="text-lg lg:text-xl mb-6">Votre plateforme de recherche d'emplois idéale. Découvrez des milliers d'offres et faites le prochain pas dans votre carrière.</p>
                    <button className="border-1 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-100" onClick={() => router.push('/ads')}>
                        Explorer les offres
                    </button>
                </div>
            </header>
            <div className={`bg-[url('/ads-bg.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen transition-all duration-300`}>
                <div className="overflow-x-auto snap-x snap-mandatory scrollbar-hide py-4 px-8">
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
                        <SeeMoreCard onClick={() => router.push('/ads')} />
                    </div>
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
