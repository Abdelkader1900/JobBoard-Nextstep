'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function CompanyRegister() {
    const router = useRouter();
    const { user, login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const companySizes = ['1-10', '11-50', '51-200', '201-500', '500+'];

    useEffect(() => {
        if (user) {
            router.push('/company');
        }
    }, [user, router]);

    function onSubmit(event) {
        event.preventDefault();
        setError('');
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);

        fetch('http://localhost:5001/auth/register/companies', {
            method: 'POST',
            body: formData,
            credentials: 'include'
        })
        .then(response => response.json().then(data => ({ response, data })))
        .then(({ response, data }) => {
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de l\'inscription');
            }
            
            console.log("Inscription réussie:", data);
            alert('Inscription réussie');

            return fetch(`http://localhost:5001/companies/${data.company_id}`, {
                method: 'GET',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Impossible de récupérer les données entreprise');
            }
            return response.json();
        })
        .then(companyData => {
            login(companyData);
            setIsLoading(false);
            router.push('/company');
        })
        .catch(err => {
            setIsLoading(false);
            setError(err.message || 'Une erreur est survenue');
            console.error(err);
        });
    }

    return (
        <div className="flex justify-center items-center bg-[url('/bg-login.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen">
            <div className="w-full md:w-1/2 h-full text-center bg-linear-to-b via-[var(--primary)]50 from-[var(--secondary)]/50 to-[var(--tertiary)]/50 rounded-xl m-10 flex flex-col">
                <h3 className="text-shadow-lg shadow-sm rounded-lg p-2 text-white text-3xl uppercase font-bold text-center">INSCRIPTION ENTREPRISE</h3>
                <form onSubmit={onSubmit} className="flex flex-row justify-center">
                    <div className="p-4 mt-5 flex flex-col justify-center items-center w-full">

                        <label htmlFor="name" className="text-shadow-lg text-white text-sm font-semibold">Nom de l'entreprise</label>
                        <input className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="name" placeholder="Nom" required></input>

                        <label htmlFor="email" className="text-shadow-lg text-white text-sm font-semibold mt-3">Email</label>
                        <input className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="email" name="email" placeholder="Email" required></input>

                        <label htmlFor="password" className="text-shadow-lg text-white text-sm font-semibold mt-3">Mot de passe</label>
                        <input className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="password" name="password" placeholder="••••••" required></input>

                        <label htmlFor="website_link" className="text-shadow-lg text-white text-sm font-semibold mt-3">Site web</label>
                        <input className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="url" name="website_link" placeholder="https://example.com" required></input>

                        <label htmlFor="company_size" className="text-shadow-lg text-white text-sm font-semibold mt-3">Taille de l'entreprise</label>
                        <select className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl" name="company_size" required>
                            <option value="">Sélectionnez une taille</option>
                            {companySizes.map((size) => (
                                <option key={size} value={size}>
                                    {size} employés
                                </option>
                            ))}
                        </select>

                        <label htmlFor="description" className="text-shadow-lg text-white text-sm font-semibold mt-3">Description</label>
                        <textarea className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl" name="description" placeholder="Décrivez votre entreprise..." rows="4" required></textarea>

                        <label htmlFor="logo" className="text-shadow-lg text-white text-sm font-semibold mt-3">Logo (image)</label>
                        <input className="p-2 mt-1 w-[80%] lg:w-[60%] border-[#EC8342] border-2 bg-indigo-200 rounded-xl file:bg-[var(--secondary)] file:hover:bg-[var(--secondary)]/80 file:p-1 file:rounded file:cursor-pointer" type="file" name="logo" accept="image/*" required></input>

                        {error && (
                            <div className="mt-3 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg w-80%">
                                {error}
                            </div>
                        )}

                        <button type="submit" disabled={isLoading} className="m-10 border-2 border-[var(--primary)] p-2 rounded-lg text-white cursor-pointer hover:bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] disabled:opacity-50">
                            {isLoading ? 'Inscription en cours' : 'S\'inscrire'}
                        </button>

                        <div className="w-full text-center">
                            <hr className="my-2 border-white/60" />
                            <p className="text-white">Vous avez déjà un compte ?
                                <a href="/company/login" className="ml-2 font-bold text-[var(--secondary)] underline hover:bg-indigo-700/50">
                                    Connectez-vous ici </a>
                            </p>
                        </div>

                    </div>
                </form>
            </div>
        </div>
    );
}