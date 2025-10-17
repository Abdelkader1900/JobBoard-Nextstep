'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
    const router = useRouter();
    const [formvalue, setFormvalue] = useState({ email: "", password: "" });

    const handleInput = (e) => {
        const { name, value } = e.target;
        setFormvalue({ ...formvalue, [name]: value });
    };

    const infos = {
            email: formvalue.email,
            password: formvalue.password,
            first_name: formvalue.firstname,
            last_name: formvalue.lastname,
            phone: formvalue.phone,
        };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(formvalue);


        const adresse = "http://127.0.0.1:5001/auth/register/people";
        const options = {method: "POST", body: JSON.stringify(infos),headers: { 'Content-Type': 'application/json'}};

        fetch(adresse, options)
            .then((response) => response.json())
            .then((data) => {
                console.log("Success:", data);
                alert("Connexion OK");
                router.push('/');  })

        .catch((error) => {
            console.error("Error:", error);
            alert("Error");
    });
};

        

    return(
        <div className ="flex justify-center items-center bg-[url('/bg-login.jpg')] bg-cover bg-fixed bg-center bg-opacity-10 py-6 w-full h-[calc(100vh-64px)]">
                <div className="w-1/2 text-center bg-linear-to-b via-[var(--primary)]50 from-[var(--secondary)]/50 to-[var(--tertiary)]/50 rounded-xl m-10 flex flex-col"> 
                    <h3 className = "text-shadow-lg shadow-sm rounded-lg p-2 text-white text-3xl uppercase font-bold text-center">CONNEXION</h3>
                    <form onSubmit={handleSubmit} className="flex flex-row justify-center "action="">
                    <div className = "p-4 mt-5 flex flex-col justify-center items-center">

                        <label htmlFor="email" className="text-shadow-lg text-white text-sm font-semibold required ">Email</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="email" name="email" required value ={formvalue.email} onChange={handleInput} placeholder ="Email" ></input>

                        <label htmlFor="password" className="text-shadow-lg text-white text-sm font-semibold required ">Mot de passe</label>
                        <input className ="p-2 w-80% border-[#EC8342] border-2 bg-indigo-200 rounded-xl" type="password"  value ={formvalue.password} onChange={handleInput} name="password" required placeholder ="Mot de passe"></input>

                        <button type= "submit" className="m-10 border-2 border-[var(--primary)] p-2 rounded-lg text-white cursor-pointer hover:bg-linear-to-r via-[var(--primary)] from-[var(--secondary)] to-[var(--tertiary)] ">Se connecter</button>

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