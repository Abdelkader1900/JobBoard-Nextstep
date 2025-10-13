'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AdsCard from '../components/AdsCard';
import AdDetails from '../components/AdDetails';
import SeeMoreCard from '../components/SeeMoreCard';

// Exemple job data
// When using API, we will fetch the 10 most recent jobs
const jobs = [
    {
        id: 1,
        title: 'Développeur Web Full-Stack',
        description:
            'Recherche un développeur expérimenté en React et Node.js pour rejoindre notre équipe.',
        contract_type: 'CDI',
        category_id: 'Développement',
        company_id: 'TechCorp',
        location: 'Paris',
        salary: '50k€',
        duration: 'Indéterminé',
        required_degree: 'Bac+5',
    },
    {
        id: 2,
        title: 'Designer UX/UI',
        description:
            'Poste ouvert pour un designer créatif avec une passion pour l\'expérience utilisateur.',
        contract_type: 'CDD',
        category_id: 'Design',
        company_id: 'DesignStudio',
        location: 'Lyon',
        salary: '40k€',
        duration: '6 mois',
        required_degree: 'Bac+3',
    },
    {
        id: 3,
        title: 'Data Analyst',
        description:
            'Analyser des données pour aider à la prise de décision stratégique dans une entreprise tech.',
        contract_type: 'Freelance',
        category_id: 'Data',
        company_id: 'DataTech',
        location: 'Remote',
        salary: '500€/jour',
        duration: '3 mois',
        required_degree: 'Bac+4',
	},
	{
		id: 4,
		title: 'Chef de Projet IT',
		description:
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus quis lacus sed lacus mollis viverra. Nam pulvinar orci iaculis risus blandit, ac hendrerit justo vestibulum. Vestibulum viverra at ligula in ullamcorper. In et felis dui. Nam velit leo, cursus non lacus nec, elementum porttitor tortor. Sed id nisl vel augue efficitur pretium. Proin pharetra justo lacus, vitae volutpat sem dictum cursus. Nullam sit amet metus dolor. Proin tincidunt vulputate magna nec pretium. Morbi mauris nunc, scelerisque nec nisl ut, consectetur tempus orci. Nam dignissim dolor velit, sit amet aliquet lacus pharetra in. Proin ornare arcu egestas lorem hendrerit, in congue ante volutpat. Ut finibus pharetra mi eu placerat. Aliquam dapibus, tellus sit amet interdum porttitor, erat purus lobortis nunc, non bibendum tortor libero a elit. Etiam vel condimentum odio, vitae rhoncus lorem. Praesent dictum sit amet magna id venenatis. Nullam eu dui at metus ultricies aliquet. Integer maximus in nisl vel tincidunt. Sed at elit sit amet orci fringilla scelerisque aliquam ac dolor. Maecenas vitae blandit enim.',
		contract_type: 'CDI',
		category_id: 'Management',
		company_id: 'ITManager',
		location: 'Marseille',
		salary: '60k€',
		duration: 'Indéterminé',
		required_degree: 'Bac+5',
	},
	{
		id: 5,
		title: 'Ingénieur DevOps',
		description:
		'Nous recherchons un Ingénieur DevOps passionné pour rejoindre notre équipe et travailler sur des projets innovants.',
		contract_type: 'CDI',
		category_id: 'Informatique',
		company_id: 'TechCorp',
		location: 'Paris',
		salary: '55k€',
		duration: 'Indéterminé',
		required_degree: 'Bac+5',
	},
	{
		id: 6,
		title: 'Marketing Digital',
		description:
		'Poste ouvert pour un spécialiste en marketing digital avec une forte expérience en SEO et SEM.',
		contract_type: 'CDD',
		category_id: 'Marketing',
		company_id: 'MarketGuru',
		location: 'Lyon',
		salary: '45k€',
		duration: '12 mois',
		required_degree: 'Bac+3',
	},
	{
		id: 7,
		title: 'Consultant en Cybersécurité',
		description:
		'Nous cherchons un consultant en cybersécurité pour aider à protéger les données sensibles de nos clients.',
		contract_type: 'Freelance',
		category_id: 'Sécurité',
		company_id: 'SecureIT',
		location: 'Remote',
		salary: '600€/jour',
		duration: '6 mois',
		required_degree: 'Bac+4',
	},
];

export default function Home() {
    const [selectedJob, setSelectedJob] = useState(jobs[0]);
    const router = useRouter();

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
                <AdDetails job={selectedJob} />
            </div>
        </div>
    );
}
