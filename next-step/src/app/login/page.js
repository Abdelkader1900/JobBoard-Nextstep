'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function PeopleLogin() {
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

    const handleSubmit = async (e) => { //J'ai choisi d'utiliser await ici et non fetch .then car pendant qu'on se login je ne veux pas d'autres scripts puissent s'exécuter
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const infos = {
            email: formData.get('email'),
            password: formData.get('password'),
        };

        const adresse = "http://localhost:5001/auth/login/people";
        const options = { 
            method: "POST", 
            body: JSON.stringify(infos), 
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include' //Recevoir les cookies
        };

        try {
            const response = await fetch(adresse, options);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erreur de connexion');
            }

            console.log("Connexion réussie:", data);
            alert("Connexion réussie");

            const adminCheck = await fetch(`http://localhost:5001/people/${data.person_id}`, {
                method: 'GET',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });

            if (adminCheck.ok) {
                const userData = await adminCheck.json();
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
        <div className ="flex justify-center items-center bg-[url('/bg-login.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full h-[calc(100vh-64px)]">
            <div className="w-full md:w-1/2 text-center bg-linear-to-b via-[var(--primary)]50 from-[var(--secondary)]/50 to-[var(--tertiary)]/50 rounded-xl m-10 flex flex-col"> 
                <h3 className = "text-shadow-lg shadow-sm rounded-lg p-2 text-white text-3xl uppercase font-bold text-center">CONNEXION</h3>
                <form onSubmit={handleSubmit} className="flex flex-row justify-center">
                    <div className = "p-4 mt-5 flex flex-col justify-center items-center">
                        <label htmlFor="email" className="text-shadow-lg text-white text-sm font-semibold required ">Email</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="email" name="email" required placeholder ="Email" />

                        <label htmlFor="password" className="text-shadow-lg text-white text-sm font-semibold required ">Mot de passe</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="password" name="password" required placeholder ="Mot de passe" />

                        {error && (
                            <div className="mt-3 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg w-80%">
                                {error}
                            </div>
                        )}

                        <button type= "submit" disabled={isLoading} className="m-10 border-2 border-[var(--primary)] p-2 rounded-lg text-white cursor-pointer hover:bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] disabled:opacity-50">
                            {isLoading ? 'Connexion en cours' : 'Se connecter'}
                        </button>

                        <div className="w-full text-center">
                            <hr className="my-2 border-white/60" />
                            <p className="text-white"> Pas de compte ?
                                <a href="/register" className=" ml-2 font-bold text-[var(--secondary)] underline hover:bg-indigo-700/50">
                                    Inscrivez-vous ici </a>
                            </p>
                            <p className="pt-1 text-sm text-white">
                                Entreprise ?
                                <a href="/company/login" className=" ml-2 font-bold text-[var(--secondary)] underline hover:bg-indigo-700/50">
                                    Connectez-vous ici </a>
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}