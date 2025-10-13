'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdsCard from '../components/AdsCard';
import AdDetails from '../components/AdDetails';
import SeeMoreCard from '../components/SeeMoreCard';

export default function Home() {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const router = useRouter();

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await fetch('http://localhost:5001/ads/ten');
                const data = await response.json();
                if (data.ads && data.ads.length > 0) {
                    setJobs(data.ads);
                    setSelectedJob(data.ads[0]);
                }
            } catch (error) {
                console.error('Erreur lors de la récupération des annonces:', error);
            }
        };
        fetchJobs();
    }, []);

    return (
        <div className="bg-[url('/ads-bg.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen">
            <div className="overflow-x-auto snap-x snap-mandatory scrollbar-hide py-4 px-8">
                <div className="flex gap-6 min-w-max">
                    {jobs.map((job) => (
                        <AdsCard
                            key={job.id}
                            job={job}
                            onClick={() => setSelectedJob(job)}
                            isSelected={selectedJob?.id === job.id}
                        />
                    ))}
                    <SeeMoreCard onClick={() => router.push('/ads')} />
                </div>
            </div>

            <div className="px-8 md:px-12">
                {selectedJob && <AdDetails job={selectedJob} />}
            </div>
        </div>
    );
}
