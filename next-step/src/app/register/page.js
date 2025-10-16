'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
    return(
            <div className ="flex justify-center items-center bg-[url('/bg-login.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen">
                <div className="w-1/2 h-full text-center bg-linear-to-b via-[var(--primary)]50 from-[var(--secondary)]/50 to-[var(--tertiary)]/50 rounded-xl m-10 flex flex-col"> 
                    <h3 className = "text-shadow-lg shadow-sm rounded-lg p-2 text-white text-3xl uppercase font-bold text-center">REGISTER</h3>
                    <form className="flex flex-row justify-center "action="">
                    <div className = "p-4 mt-5 flex flex-col justify-center items-center">
                        <label htmlFor="FirstName" className="text-shadow-lg text-white text-sm font-semibold ">FirstName</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="FirstName" placeholder ="FirstName"></input>

                        <label htmlFor="LastName" className="text-shadow-lg text-white text-sm font-semibold ">LastName</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="LastName" placeholder ="LastName"></input>

                        <label htmlFor="phone" className="text-shadow-lg text-white text-sm font-semibold " required >Phone Number</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="tel" name="phone" placeholder ="Phone Number"></input>

                        <label htmlFor="password" className="text-shadow-lg text-white text-sm font-semibold" required>Password</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="password" placeholder ="######"></input>

                        <label htmlFor="email" className="text-shadow-lg text-white text-sm font-semibold " required>Email</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="password" placeholder ="Email"></input>

                        <button className="m-10 border-2 border-[var(--primary)] p-2 rounded-lg text-white cursor-pointer hover:bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] ">Register</button>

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