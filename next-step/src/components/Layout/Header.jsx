'use client';

import { useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';

export default function Header() {
    const { user, isLoading, logout } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        try {
            const response = await fetch('http://localhost:5001/auth/logout', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });

            if (response.ok) {
                console.log('Déconnexion réussie');
                logout();
                router.push('/');
            }
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        }
    };

    return (
        <header className="fixed top-0 min-h-[64px] w-full bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] flex justify-between items-center shadow-xl p-2 z-50">
            <Link href="/" className="pl-2 md:pl-6 z-100">
                <Image src="/logo.png" alt="Logo" width={50} height={50} />
            </Link>
            <div className="flex gap-4 text-xs min-[500px]:text-base">
                <Link href="/ads">
                    <button className="hover:bg-[var(--tertiary)] text-white border-1 px-4 py-2 rounded-lg">
                        Rechercher
                    </button>
                </Link>
                {!isLoading && (
                    user ? (
                        <>
                            <Link href="/profile">
                                <button className="hover:bg-[var(--tertiary)] text-white border-1 px-4 py-2 rounded-lg">
                                    <span className="block min-[400px]:hidden">
                                        <FontAwesomeIcon icon={faUser} />
                                    </span>
                                    <span className="hidden min-[400px]:block">
                                        Profil
                                    </span>
                                </button>
                            </Link>
                            <button 
                                onClick={handleLogout}
                                className="mr-0 min-[400px]:mr-4 hover:bg-[var(--secondary)] text-white border-1 px-4 py-2 rounded-lg"
                            >
                                <span className="block min-[400px]:hidden">
                                    <FontAwesomeIcon icon={faSignOutAlt} />
                                </span>
                                <span className="hidden min-[400px]:block">
                                    Déconnexion
                                </span>
                            </button>
                        </>
                    ) : (
                        <Link href="/login">
                            <button className="mr-4 hover:bg-[var(--secondary)] text-white border-1 px-4 py-2 rounded-lg">
                                Connexion
                            </button>
                        </Link>
                    )
                )}
            </div>
        </header>
    );
}