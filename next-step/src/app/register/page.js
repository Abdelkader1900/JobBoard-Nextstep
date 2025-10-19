'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function PeopleRegister() {
    const router = useRouter();
    const { user, login } = useAuth();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            if (user.is_admin) {
                router.push('/admin');
            } else {
                router.push('/');
            }
        }
    }, [user, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const infos = {
            email: formData.get('email'),
            password: formData.get('password'),
            first_name: formData.get('firstname'),
            last_name: formData.get('lastname'),
            phone: formData.get('phone'),
        };
        
        const adresse = "http://localhost:5001/auth/register/people";
        const options = {
            method: "POST",
            body: JSON.stringify(infos),
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        };

        try {
            const response = await fetch(adresse, options);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de l\'inscription');
            }

            console.log("Inscription réussie:", data);
            alert("Inscription réussie");

            const userInfo = await fetch(`http://localhost:5001/people/${data.person_id}`, {
                method: 'GET',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });

            if (userInfo.ok) {
                const userData = await userInfo.json();
                login(userData);
            } else {
                throw new Error('Impossible de récupérer les données utilisateur');
            }
            
        } catch (error) {
            console.error("Erreur:", error);
            setError(error.message || 'Une erreur est survenue');
            setIsLoading(false);
        }
    };
    
    return(
        <div className ="flex justify-center items-center bg-[url('/bg-login.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen">
            <div className="w-full md:w-1/2 h-full text-center bg-linear-to-b via-[var(--primary)]50 from-[var(--secondary)]/50 to-[var(--tertiary)]/50 rounded-xl m-10 flex flex-col"> 
                <h3 className = "text-shadow-lg shadow-sm rounded-lg p-2 text-white text-3xl uppercase font-bold text-center">CREER UN COMPTE</h3>
                <form onSubmit={handleSubmit} className="flex flex-row justify-center">
                    <div className = "p-4 mt-5 flex flex-col justify-center items-center">
                        <label htmlFor="firstname" className="text-shadow-lg text-white text-sm font-semibold ">Prénom</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="firstname" placeholder ="Prénom" required ></input>

                        <label htmlFor="lastname" className="text-shadow-lg text-white text-sm font-semibold ">Nom de famille</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="lastname" placeholder ="Nom de famille" required ></input>

                        <label htmlFor="phone" className="text-shadow-lg text-white text-sm font-semibold "  >Numéro de téléphone</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="tel" name="phone" placeholder ="Numéro de téléphone" required></input>

                        <label htmlFor="email" className="text-shadow-lg text-white text-sm font-semibold ">Email</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="email" name="email" placeholder ="Email" required></input>

                        <label htmlFor="password" className="text-shadow-lg text-white text-sm font-semibold" >Mot de passe</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="password" name="password" placeholder ="######" required></input>

                        {error && (
                            <div className="mt-3 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg w-80%">
                                {error}
                            </div>
                        )}

                        <button type = "submit" disabled={isLoading} className="m-10 border-2 border-[var(--primary)] p-2 rounded-lg text-white cursor-pointer hover:bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] disabled:opacity-50">
                            {isLoading ? 'Inscription en cours' : 'S\'inscrire'}
                        </button>

                        <div className="w-full text-center">
                            <hr className="my-2 border-white/60" />
                            <p className="text-white"> Vous avez déja un compte ? 
                                <a href="/login" className="ml-2 font-bold text-[var(--secondary)] underline hover:bg-indigo-700/50">
                                    Connectez-vous ici </a>
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}