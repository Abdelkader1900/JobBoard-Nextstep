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
