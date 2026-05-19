import React, {useState} from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { toast } from "react-toastify"
import "../assets/styles/Login.css"

export default function LogIn(){


    const [formData,setFormData]=useState({
        email: "",
        password: ""
    })

    const navigate=useNavigate();
    
    function goHome(){
        navigate("/")
    }

   

    async function handleSubmit(e) {
    e.preventDefault();
    try {
        const response = await fetch("http://localhost:8080/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
        });
        const tokenOrMessage = await response.text();

        if (response.ok) {
            localStorage.setItem("token", tokenOrMessage);
            toast.success("User logged in successfully!");
            setFormData({ email: "", password: "" });
            navigate("/");
            window.location.reload();
        } else {
            toast.error(tokenOrMessage || "Unknown error");
        }

    } catch (error) {
        console.error("Login error:", error);
        toast.error("Cannot connect to server. Please make sure the backend is running on http://localhost:8080");
    }
}


        return (
                <div className="login-page">
                    <motion.div className="login-card"
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.32, ease: "easeOut" }}
                    >
                        <h2>Welcome back</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="email">Email</label>
                                <input id="email" type="email" placeholder="Enter your email" required value={formData.email} onChange={(e)=> setFormData({...formData,email: e.target.value})} />
                            </div>

                            <div className="form-group">
                                <label htmlFor="password">Password</label>
                                <input id="password" type="password" required placeholder="Enter your password" value={formData.password} onChange={(e)=> setFormData({...formData, password: e.target.value})} />
                            </div>

                            <div className="actions">
                                <button type="submit" className="primary">Log In</button>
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
