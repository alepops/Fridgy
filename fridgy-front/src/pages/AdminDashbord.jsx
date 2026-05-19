import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import "../assets/styles/AdminDashbord.css";

export default function AdminDashBoard() {

    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [recipes, setRecipes] = useState([]);
    
    function goHome(){
        navigate("/")
    }

    useEffect(() => {
        fetch("http://localhost:8080/auth/users")
        .then(res => res.json())
        .then(data => setUsers(data))


        fetch("http://localhost:8080/api/recipes/all")
            .then(res => res.json())
            .then(data => setRecipes(data))
    }, []);


    return (
        <div className="admin-page">
            <h1>Admin Dashboard</h1>

            <div className="top-actions">
                <button onClick={goHome} className="btn-home">Go to HomePage</button>
            </div>

            <div className="stats-row">
                <div className="stat">
                    <h3>{users.length}</h3>
                    <p>Registered users</p>
                </div>
                <div className="stat">
                    <h3>{recipes.length}</h3>
                    <p>Recipes in system</p>
                </div>
            </div>

            <div className="grid">
                <div className="card">
                    <h2>List of users</h2>
                    {users.length === 0 ? (
                        <p className="small-muted">There are no users in the system.</p>
                    ) : (
                        users.map(u => (
                            <div key={u.id} className="user-card">
                                <p><strong>ID:</strong> {u.id}</p>
                                <p><strong>Name:</strong> {u.name}</p>
                                <p><strong>Email:</strong> {u.email}</p>
                                <p><strong>Role:</strong> {u.role}</p>
                            </div>
                        ))
                    )}
                </div>

                <div className="card">
                    <h2>All recipes in the system</h2>
                    {recipes.length === 0 ? (
                        <p className="small-muted">There are no recipes.</p>
                    ) : (
                        recipes.map(r => (
                            <div key={r.id} className="recipe-card">
                                <p><strong>ID:</strong> {r.id}</p>
                                <p><strong>Title:</strong> {r.title}</p>
                                <div className="recipe-instructions"><strong>Instructions:</strong>
                                    <div>{r.instructions}</div>
                                </div>
                                <p><strong>User ID:</strong> {r.user?.id}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}