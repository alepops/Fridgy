import { useState, useEffect } from "react";
import "../assets/styles/AddIngredient.css";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function AddIngredient() {

    const [name, setName] = useState("");
    const [symbol, setSymbol] = useState("");
    const [message, setMessage] = useState("");
    const [requests, setRequests] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [deletingIds, setDeletingIds] = useState([]);
    

    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    let email = null;
    if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));
        email = payload.sub; 
    }

    useEffect(() => {
        if (!email) return;

        fetch(`http://localhost:8080/ingredient-request/my?email=${email}`, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        })
        .then(res => res.json())
        .then(data => setRequests(data))
        .catch(() => console.log("Failed to load ingredient requests"));
    }, [email]);

    // Fetch all ingredients
    useEffect(() => {
        fetch(`http://localhost:8080/ingredients`, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        })
        .then(res => res.json())
        .then(data => setIngredients(data))
        .catch(() => console.log("Failed to load ingredients"));
    }, []);

    // listen for request deletions (from admin) and remove locally if present
    useEffect(() => {
        function onRequestDeleted(e) {
            const id = e?.detail?.id || (e?.detail && e.detail.id);
            if (!id) return;
            setRequests(prev => prev.filter(r => r.id !== id));
        }

        window.addEventListener('requestDeleted', onRequestDeleted);
        return () => window.removeEventListener('requestDeleted', onRequestDeleted);
    }, []);

    // Users should not be able to delete requests from this view; admin-only deletion

    // Delete ingredient completely from backend
    async function deleteIngredient(ingredientId, ingredientName) {
        if (!confirm(`Delete "${ingredientName}" completely? It will be removed from the database and all pages.`)) return;
        
        try {
            setDeletingIds(prev => [...prev, ingredientId]);
            
            console.log('Deleting ingredient:', ingredientId, ingredientName);
            
            // Delete the ingredient from backend
            const response = await fetch(`http://localhost:8080/ingredients/${ingredientId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            console.log('Delete response status:', response.status);

            if (response.ok || response.status === 204) {
                // Remove from local state
                setIngredients(prev => prev.filter(i => i.id !== ingredientId));
                
                // Notify other pages to refresh (HomePage will refetch ingredients)
                try {
                    window.dispatchEvent(new CustomEvent('ingredientDeleted', { 
                        detail: { name: ingredientName } 
                    }));
                } catch (e) {
                    const evt = document.createEvent('CustomEvent');
                    evt.initCustomEvent('ingredientDeleted', true, true, { name: ingredientName });
                    window.dispatchEvent(evt);
                }
                
                console.log('Ingredient deleted successfully from backend');
                toast.success(`"${ingredientName}" deleted successfully!`);
            } else {
                const errorText = await response.text();
                console.error('Delete failed:', response.status, errorText);
                toast.error(`Failed to delete ingredient from backend (${response.status}): ${errorText || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error deleting ingredient:', error);
            toast.error(`Cannot connect to backend. Make sure it's running on http://localhost:8080\n\nError: ${error.message}`);
        } finally {
            setDeletingIds(prev => prev.filter(id => id !== ingredientId));
        }
    }

    async function sendRequest() {

        if (!name || !symbol) {
            setMessage("Completează numele și simbolul ingredientului.");
            return;
        }

        if (!email) {
            setMessage("User not logged in.");
            return;
        }

        const dto = {
            name: name,
            symbol: symbol,
            email: email
        };

        const res = await fetch("http://localhost:8080/ingredient-request", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(dto)
        });

        if (res.ok) {
            setMessage("Cererea a fost trimisă cu succes!");
            setName("");
            setSymbol("");

            fetch(`http://localhost:8080/ingredient-request/my?email=${email}`, {
                headers: { "Authorization": "Bearer " + token }
            })
            .then(res => res.json())
            .then(data => setRequests(data));

        } else {
            setMessage("Eroare la trimiterea cererii.");
        }
    }

    return (
        <div className="add-ingredient-page">
            <div className="card">
                <div className="card-head">
                    <h1>Request new ingredient</h1>
                    <p className="card-sub">Suggest an ingredient and a small emoji to help others recognise it.</p>
                </div>

                <div className="card-body">
                    <div className="form-row">
                        <label>Ingredient name</label>
                        <input className="input-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cherry Tomatoes" />
                    </div>

                                        <div className="form-row symbol-row">
                                                <div>
                                                    <label>Emoji symbol</label>
                                                    <input className="input-symbol" value={symbol} onChange={(e) => setSymbol(e.target.value)} maxLength={4} placeholder="🍅" />
                                                </div>
                                                <div className="symbol-preview" aria-hidden="true">{symbol ? symbol : '❖'}</div>
                                        </div>

                    <div className="form-actions">
                        <button onClick={sendRequest} className="btn-primary">{symbol ? `${symbol} Send request` : "Send request"}</button>
                        <button onClick={() => navigate("/")} className="btn-ghost">Go home</button>
                    </div>

                    {message && <p className="message">{message}</p>}
                </div>
            </div>

            <section className="requests-list">
                <h2>My ingredient requests</h2>

                {requests.length === 0 ? (
                    <p className="muted">No requests yet.</p>
                ) : requests.map(r => (
                    <div key={r.id} className={`request-card request-${r.status?.toLowerCase()}`}>
                        <div className="request-head">
                            <div className="request-name">{r.name}</div>
                            <div className="request-symbol">{r.symbol}</div>
                        </div>
                        <div className="request-meta">Status: <strong>{r.status}</strong></div>
                        {r.adminMessage && <div className="request-admin">Admin: {r.adminMessage}</div>}
                        </div>
                ))}
            </section>

            <section className="requests-list" style={{marginTop: '32px'}}>
                <h2>Manage Ingredients</h2>
                <p className="muted" style={{marginBottom: '1rem', fontSize: '13px'}}>Delete ingredients permanently from the database</p>

                {ingredients.length === 0 ? (
                    <p className="muted">No ingredients available.</p>
                ) : (
                    <div className="ingredients-grid">
                        {ingredients.map(ingredient => (
                            <div key={ingredient.id} className="ingredient-item">
                                <div className="ingredient-info">
                                    <span className="ingredient-symbol">{ingredient.symbol}</span>
                                    <span className="ingredient-name">{ingredient.name}</span>
                                </div>
                                <button 
                                    type="button" 
                                    className="delete-ingredient-btn" 
                                    onClick={() => deleteIngredient(ingredient.id, ingredient.name)}
                                    disabled={deletingIds.includes(ingredient.id)}
                                    aria-label={`Delete ${ingredient.name}`}
                                    title={`Delete ${ingredient.name}`}
                                >
                                    {deletingIds.includes(ingredient.id) ? '...' : (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M10 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
