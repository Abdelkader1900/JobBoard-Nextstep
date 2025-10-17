'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
    const router = useRouter();

    const [formvalue, setFormvalue] = useState({email: "", password: "",lastname:"",firstname:"", phone:""});

    const handleInput =(e) => {
        const {name, value} = e.target;
        setFormvalue({...formvalue, [name]:value});
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // console.log(formvalue);

        const infos = {
            email: formvalue.email,
            password: formvalue.password,
            first_name: formvalue.firstname,
            last_name: formvalue.lastname,
            phone: formvalue.phone,
        };
        
        const adresse = "http://127.0.0.1:5001/auth/register/people";
        const options = {method: "POST", body: JSON.stringify(infos),headers: { 'Content-Type': 'application/json'}};

        fetch(adresse, options)
            .then((response) => response.json())
            .then((data) => {
                console.log("Success:", data);
                alert("Inscription OK");
                router.push('/login');
        })
        .catch((error) => {
            console.error("Error:", error);
            alert("Error");
        });
    };
    
    

    return(
            <div className ="flex justify-center items-center bg-[url('/bg-login.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full min-h-screen">
                <div className="w-1/2 h-full text-center bg-linear-to-b via-[var(--primary)]50 from-[var(--secondary)]/50 to-[var(--tertiary)]/50 rounded-xl m-10 flex flex-col"> 
                    <h3 className = "text-shadow-lg shadow-sm rounded-lg p-2 text-white text-3xl uppercase font-bold text-center">CREER UN COMPTE</h3>
                    <form onSubmit={handleSubmit} className="flex flex-row justify-center "action="">
                    <div className = "p-4 mt-5 flex flex-col justify-center items-center">
                        <label htmlFor="firstname" className="text-shadow-lg text-white text-sm font-semibold ">Prénom</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="firstname" placeholder ="Prénom" value ={formvalue.firstname} onChange={handleInput} required ></input>

                        <label htmlFor="lastname" className="text-shadow-lg text-white text-sm font-semibold ">Nom de famille</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="text" name="lastname" placeholder ="Nom de famille" value ={formvalue.lastname} onChange={handleInput} required ></input>

                        <label htmlFor="phone" className="text-shadow-lg text-white text-sm font-semibold "  >Numéro de téléphone</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="tel" name="phone" placeholder ="Numéro de téléphone" value ={formvalue.phone} onChange={handleInput}  required></input>

                        <label htmlFor="email" className="text-shadow-lg text-white text-sm font-semibold ">Email</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="email" name="email" placeholder ="Email" value ={formvalue.email} onChange={handleInput}  required></input>

                        <label htmlFor="password" className="text-shadow-lg text-white text-sm font-semibold" >Mot de passe</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="password" name="password" placeholder ="######" value ={formvalue.password} onChange={handleInput} required></input>

                        <button type = "submit" className="m-10 border-2 border-[var(--primary)] p-2 rounded-lg text-white cursor-pointer hover:bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] ">S'inscrire</button>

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

