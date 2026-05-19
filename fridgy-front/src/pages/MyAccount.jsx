import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import "../assets/styles/MyAccount.css"

export default function MyAccount(){
    const [user,setUser] = useState(null)
    const [error,setError] = useState(null)
    const [recipes,setRecipes] = useState([])
    const navigate=useNavigate();

    function goHome(){ navigate("/") }

    useEffect(()=>{
        const token=localStorage.getItem("token")

        if (!token) {
            setError("No token found. Please login first.");
            return;
        }

        fetch("http://localhost:8080/api/users/me",{
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }
        })
        .then((res) => {
            if (!res.ok) {
                throw new Error("Failed to load user. Status: " + res.status);
            }
            return res.json();
        })
        .then((data)=>{
            setUser(data)
        })
        .catch((err) => {
            setError(err.message);
        });

        fetch("http://localhost:8080/api/recipes/me",{
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }
        })
        .then((res) => {
            if (!res.ok) {
                throw new Error("Failed to load recipes. Status: " + res.status);
            }
            return res.json();
        })
        .then((data)=>{
            setRecipes(data)
        })
        .catch((err) => {
            setError(err.message);
        });

    },[])

    if (error) {
        return <div className="account-page"><div className="profile-card"><div className="profile-info">Error: {error}</div></div></div>;
    }

    if (!user) {
        return <div className="account-page"><div className="profile-card"><div className="profile-info">Loading...</div></div></div>;
    }

    return (
        <div className="account-page">
          <motion.div className="profile-card"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32 }}
          >
            <div className="profile-info">
              <h2>{user.name}</h2>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
              <div className="actions">
                <button className="btn home-btn" onClick={goHome}>Home</button>
              </div>
            </div>

            <div className="recipes-section">
              <h3>Istoricul Rețetelor Tale</h3>
              {recipes.length === 0 ? (
                <p className="empty">Nu există rețete salvate încă.</p>
              ) : (
                <div className="recipes-grid">
                  {recipes.map((r, i) => (
                    <motion.div key={r.id || i} className="recipe-card" whileHover={{ scale: 1.02 }}>
                      <h4>{r.title}</h4>
                      <p><strong>Instructions:</strong> {r.instructions}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
    )
}
