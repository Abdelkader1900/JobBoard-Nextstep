'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase, faTag, faBuilding, faMapMarkerAlt, faEuroSign, faClock, faGraduationCap } from '@fortawesome/free-solid-svg-icons';

export default function AdDetails({ job }) {
  if (!job) return null;

  return (
    <div className='bg-white rounded-lg'>
      <div className="w-full bg-gradient-to-r from-[var(--secondary)]/15 via-[var(--tertiary)]/15 to-[var(--secondary)]/15 rounded-lg shadow-xl p-6 mt-6">
        <div className="mb-6">
          <h2 className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-30% bg-clip-text text-transparent text-3xl font-bold">
            {job.title}
          </h2>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <div className="bg-[var(--secondary)] text-white px-4 py-2 rounded-full text-sm flex items-center">
            <FontAwesomeIcon icon={faBriefcase} className="mr-2" /> {job.contract_type}
          </div>
          <div className="bg-[var(--tertiary)] text-white px-4 py-2 rounded-full text-sm flex items-center">
            <FontAwesomeIcon icon={faTag} className="mr-2" /> {job.category_name}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <div className="flex items-start space-x-3">
            <FontAwesomeIcon icon={faBuilding} className="text-[var(--secondary)] text-xl mt-1" />
            <div>
              <p className="text-sm text-gray-500 font-medium">Entreprise</p>
              <p className="text-gray-800 font-semibold text-lg">{job.company_name}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[var(--tertiary)] text-xl mt-1" />
            <div>
              <p className="text-sm text-gray-500 font-medium">Localisation</p>
              <p className="text-gray-800 font-semibold text-lg">{job.location}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <FontAwesomeIcon icon={faEuroSign} className="text-[var(--secondary)] text-xl mt-1" />
            <div>
              <p className="text-sm text-gray-500 font-medium">Salaire</p>
              <p className="text-gray-800 font-semibold text-lg">{job.salary}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <FontAwesomeIcon icon={faClock} className="text-[var(--tertiary)] text-xl mt-1" />
            <div>
              <p className="text-sm text-gray-500 font-medium">Durée</p>
              <p className="text-gray-800 font-semibold text-lg">{job.duration}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <FontAwesomeIcon icon={faGraduationCap} className="text-[var(--secondary)] text-xl mt-1" />
            <div>
              <p className="text-sm text-gray-500 font-medium">Diplôme requis</p>
              <p className="text-gray-800 font-semibold text-lg">{job.required_degree}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-300 pt-6">
          <h3 className="text-xl font-bold bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] to-30% bg-clip-text text-transparent mb-3">Description du poste</h3>
          <p className="text-gray-800 text-base leading-relaxed">{job.description}</p>
        </div>
      </div>
    </div>
  );
}