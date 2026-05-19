import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../assets/styles/AcceptIngredient.css";
import { toast } from "react-toastify";

export default function AcceptIngredient() {

    const [pendingRequests, setPendingRequests] = useState([]);
    const [allRequests, setAllRequests] = useState([]);
    const [error, setError] = useState(null);
    const [deletingIds, setDeletingIds] = useState([]);

    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    // helper to delete an ingredient by id
    async function deleteIngredient(id, token) {
        try {
            const response = await fetch(`http://localhost:8080/ingredients/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            if (response.ok) {
                console.log("Ingredient deleted successfully", id);
                return true;
            } else {
                const errorText = await response.text();
                console.error("Failed to delete ingredient:", errorText);
                return false;
            }
        } catch (error) {
            console.error("Error during delete request:", error);
            return false;
        }
    }

    // helper to load pending + all requests
    async function loadRequests() {
        try {
            const [pendingRes, allRes] = await Promise.all([
                fetch("http://localhost:8080/ingredient-request/pending", { headers: { "Authorization": "Bearer " + token } }),
                fetch("http://localhost:8080/ingredient-request/all", { headers: { "Authorization": "Bearer " + token } })
            ]);

            if (pendingRes.ok) {
                const pendingData = await pendingRes.json();
                setPendingRequests(pendingData);
            } else {
                setPendingRequests([]);
            }

            if (allRes.ok) {
                const allData = await allRes.json();
                setAllRequests(allData);
            } else {
                setAllRequests([]);
            }
        } catch (err) {
            setError("Failed to load requests");
        }
    }

    useEffect(() => { loadRequests(); }, []);

    
    async function approve(id, adminMessage) {
        try {
            const res = await fetch(`http://localhost:8080/ingredient-request/${id}/approve`, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(adminMessage)
            });

            if (!res.ok) {
                console.error('Approve failed', res.status);
                setError('Failed to approve request');
                return;
            }

            // refresh lists to reflect the change
            await loadRequests();

            // attempt to notify other pages to refetch ingredients (home page will refetch on this event)
            try {
                const req = allRequests.find(r => r.id === id);
                const ingredientName = req?.name;
                if (ingredientName) {
                    window.dispatchEvent(new CustomEvent('ingredientDeleted', { detail: { name: ingredientName } }));
                }
            } catch (e) { /* no-op */ }
        } catch (err) {
            console.error(err);
            setError('Failed to approve request');
        }
    }

    async function reject(id, adminMessage) {
        try {
            const res = await fetch(`http://localhost:8080/ingredient-request/${id}/reject`, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(adminMessage)
            });

            if (!res.ok) {
                console.error('Reject failed', res.status);
                setError('Failed to reject request');
                return;
            }

            await loadRequests();
        } catch (err) {
            console.error(err);
            setError('Failed to reject request');
        }
    }

    // Delete a previous request (admin) - only deletes the request, not the ingredient
    async function removeRequest(id) {
        console.log('removeRequest called for', id);
        try {
            // delete the request record only
            console.log('Sending DELETE to /ingredient-request/', id);
            const delReqRes = await fetch(`http://localhost:8080/ingredient-request/${id}`, {
                method: "DELETE",
                headers: { "Authorization": "Bearer " + token }
            });

            console.log('ingredient-request DELETE response', delReqRes.status);
            if (!delReqRes.ok) {
                console.error('Failed to delete request', delReqRes.status);
                setError('Failed to delete request');
                return;
            }

            // Optimistically update local state
            setAllRequests(prev => prev.filter(r => r.id !== id));
            setPendingRequests(prev => prev.filter(r => r.id !== id));

            // notify other pages that a request was deleted (so "My requests" list can update)
            try {
                window.dispatchEvent(new CustomEvent('requestDeleted', { detail: { id } }));
            } catch (e) {
                const evt2 = document.createEvent('CustomEvent');
                evt2.initCustomEvent('requestDeleted', true, true, { id });
                window.dispatchEvent(evt2);
            }

        } catch (err) {
            console.error("Failed to delete request", err);
            setError('Failed to delete request');
        }
    }

    function goHome() {
        navigate("/");
    }

    return (
        <div className="accept-page">
            <header className="page-head">
                <h1>Ingredient Requests</h1>
                <p className="page-sub">Review and moderate user-submitted ingredients</p>
            </header>

            <section className="pending-section">
                <h2>Pending Requests</h2>

                {pendingRequests.length === 0 && (
                    <p className="small-muted">No pending ingredient requests.</p>
                )}

                <div className="pending-grid">
                {pendingRequests.map(req => (
                    <article key={req.id} className={`accept-request-card ${req.status?.toLowerCase()}`}>
                        <div className={`status-dot ${req.status === 'Approved' ? 'approved' : req.status === 'Rejected' ? 'rejected' : 'pending'}`} title={req.status}></div>
                        <h3>{req.name} <button className="symbol-pill" aria-label={`symbol ${req.symbol}`}>{req.symbol}</button></h3>

                        <p className="small-muted">Requested by: {req.requestedBy?.email}</p>

                        <textarea
                            className="admin-textarea"
                            placeholder="Admin message..."
                            onChange={(e) => req.adminMessage = e.target.value}
                        ></textarea>

                        <div className="accept-actions">
                            <button className="approve" onClick={() => approve(req.id, req.adminMessage)}>Approve</button>
                            <button className="reject" onClick={() => reject(req.id, req.adminMessage)}>Reject</button>
                        </div>
                    </article>
                ))}
                </div>
            </section>

            <section className="past-section">
                <h2>Previous Requests</h2>

                <div className="past-grid">
                {allRequests
                    .filter(r => r.status !== "Pending")
                    .map(r => (
                        <article key={r.id} className={`accept-request-card ${r.status?.toLowerCase()}`}>
                            <div className={`status-dot ${r.status === 'Approved' ? 'approved' : r.status === 'Rejected' ? 'rejected' : 'pending'}`} title={r.status}></div>
                            <h3>{r.name} <button className="symbol-pill" aria-label={`symbol ${r.symbol}`}>{r.symbol}</button></h3>
                            <p className="small-muted">Requested by: {r.requestedBy?.email}</p>
                            <p>Status: <b>{r.status}</b></p>
                            <p><b>Admin message:</b> {r.adminMessage}</p>
                            <div style={{ marginTop: 8 }}>
                                    <button type="button" className="trash-btn" aria-label={`Delete request ${r.id}`} onClick={async () => {
                                        if (!confirm('Delete this request from the list?')) return;
                                        try {
                                            setDeletingIds(prev => [...prev, r.id]);
                                            await removeRequest(r.id);
                                            // small success feedback
                                            console.log('Deleted request', r.id);
                                        } catch (e) {
                                            console.error('Deletion failed', e);
                                            toast.error('Failed to delete request. See console for details.');
                                        } finally {
                                            setDeletingIds(prev => prev.filter(x => x !== r.id));
                                        }
                                    }} disabled={deletingIds.includes(r.id)}>
                                        {deletingIds.includes(r.id) ? 'Deleting…' : (
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                            <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M10 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        )}
                                    </button>
                                </div>
                        </article>
                    ))
                }
                </div>
            </section>

            <div className="page-actions">
                <button onClick={goHome} className="btn-ghost">Go to HomePage</button>
            </div>
        </div>
    );
}
