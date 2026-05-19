import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import "../assets/styles/Register.css";

export default function Register(){

        const navigate = useNavigate();

        function goHome(){ navigate("/") }
    
        const [formData,setFormData]=useState({ name: "", email: "", password: "" })

        async function handleSubmit(e) {
            e.preventDefault();
            try {
                const response = await fetch("http://localhost:8080/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                });

                const message = await response.text(); 

                if (response.ok) {
                    toast.success(message);

                    const loginResponse = await fetch("http://localhost:8080/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: formData.email, password: formData.password }),
                    });

                    const token = await loginResponse.text();

                    if (loginResponse.ok) {
                        localStorage.setItem("token", token);
                        setFormData({ name: "", email: "", password: "" });
                        navigate("/");
                        window.location.reload();
                    } else {
                        toast.error(token || "Login failed after registration");
                    }
                } else {
                    toast.error(message || "Registration failed");
                }

            } catch (error) {
                console.error("Registration error:", error);
                toast.error("Cannot connect to server. Please make sure the backend is running on http://localhost:8080");
            }
        }

        return (
            <div className="register-page">
                <motion.div className="register-card"
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.34, ease: "easeOut" }}
                >
                    <h2>Create your account</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="name">Name</label>
                            <input id="name" type="text" placeholder="Enter your name" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input id="email" type="email" placeholder="Enter your email" required value={formData.email} onChange={(e)=> setFormData({...formData,email: e.target.value})} />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input id="password" type="password" placeholder="Enter your password" required value={formData.password} onChange={(e)=> setFormData({...formData,password: e.target.value})} />
                        </div>

                        <div className="actions">
                            <button type="submit" className="primary">Register</button>
                            <button type="button" className="ghost" onClick={goHome}>Cancel</button>
                        </div>
                    </form>

                    <div className="goto-home">
                        <button type="button" className="ghost" onClick={goHome}>Go to Homepage</button>
                    </div>
                </motion.div>
            </div>
        )

}
