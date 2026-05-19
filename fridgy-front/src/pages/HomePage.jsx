import React, { useEffect, useState } from "react";
import "../assets/styles/Home.css";
// corner photos commented out per request
// import cornerPhoto from "../images/slice.png";
// import cornerPhotoRight from "../images/tomatoe.png";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import html2pdf from "html2pdf.js";

export default function Home() {
  const [foods, setFoods] = useState([]);
  const [selected, setSelected] = useState([]);
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);
  const [timerMinutes, setTimerMinutes] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  const navigate = useNavigate();

  const goRegister = () => navigate("/register");
  const goLogIn = () => navigate("/login");
  const goToMyAccount = () => navigate("/myAccount");
  const goLogOut = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/");
    window.location.reload();
  };
  const goToDashboard = () => navigate("/admin");
  const goToAddIngredient = () => navigate("/addIngredient");
  const goToAcceptIngredient = () => navigate("/acceptIngredient");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return setIsLoggedIn(false);

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setRole(payload.role);
      setIsLoggedIn(true);
    } catch {
      setIsLoggedIn(false);
      return;
      }
    }, []);

  useEffect(() => {
    const getFoods = async () => {
      try {
        const res = await fetch("http://localhost:8080/ingredients");
        const data = await res.json();
        setFoods(data);
      } catch (err) {
        console.error(err);
      }
    };
    getFoods();
  }, []);

  // listen for ingredient deletions triggered by admin actions in other pages
  useEffect(() => {
    async function onIngredientDeleted(e) {
      const name = e?.detail?.name || (e?.detail && e.detail.name);
      if (!name) return;

      // refetch ingredients from server to ensure we have the latest list
      try {
        const res = await fetch("http://localhost:8080/ingredients");
        if (res.ok) {
          const data = await res.json();
          setFoods(data);
        } else {
          // fallback to local filter if fetch failed
          setFoods(prev => prev.filter(f => f.name !== name));
        }
      } catch (err) {
        setFoods(prev => prev.filter(f => f.name !== name));
      }

      // also ensure selection state is updated
      setSelected(prev => prev.filter(n => n !== name));
    }

    window.addEventListener('ingredientDeleted', onIngredientDeleted);
    return () => window.removeEventListener('ingredientDeleted', onIngredientDeleted);
  }, []);

  useEffect(() => {
    let interval;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimerRunning(false);
            toast.success("Timer finished! Your dish is ready.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const startTimer = () => {
    if (timerMinutes > 0) {
      setTimeLeft(timerMinutes * 60);
      setTimerRunning(true);
      toast.info(`Timer started for ${timerMinutes} minutes!`);
    }
  };

  const stopTimer = () => {
    setTimerRunning(false);
    setTimeLeft(0);
    toast.warning("Timer stopped.");
  };

  const toggleFood = (food) => {
    setSelected((prev) => (prev.includes(food) ? prev.filter((f) => f !== food) : [...prev, food]));
  };

  const generateRecipe = async () => {
    if (selected.length === 0) return toast.warning("Select at least one ingredient!");

    setLoading(true);
    setRecipe("");
    const token = localStorage.getItem("token");

    try {
      await fetch("http://localhost:8080/fridgy/ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(selected),
      });

      const response = await fetch("http://localhost:8080/fridgy", { method: "GET", headers: { Authorization: "Bearer " + token } });
      if (!response.ok) throw new Error("Server error!");
      const text = await response.text();
      setRecipe(text);
    } catch (error) {
      setRecipe("An error occurred while generating the recipe.");
    } finally {
      setLoading(false);
    }
  };

  const renderRecipe = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      // headings starting with # => render as heading with a dot
      if (/^#+\s*/.test(line)) {
        const content = line.replace(/^#+\s*/, '');
        return (
          <div key={i} className="recipe-heading">
            <span className="recipe-bullet">•</span>
            <span className="recipe-heading-text">{content}</span>
          </div>
        );
      }

      if (line.trim() === '') return <div key={i} className="recipe-empty">&nbsp;</div>;

      return (
        <div key={i} className="recipe-line">{line}</div>
      );
    });
  };

  const exportToPDF = () => {
    const element = document.querySelector('.recipe-card');
    if (!element) return toast.error("No recipe to export!");
    const opt = {
      margin: 1,
      filename: 'fridgy-recipe.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
    toast.success("PDF exported!");
  };

  return isLoggedIn ? (
    <div className="home vogue">
      {/* corner photos commented out - start
      <img src={cornerPhoto} alt="Fridgy" className="corner-photo" />
      <img src={cornerPhotoRight} alt="Tomato" className="corner-photo-right" />
      corner photos commented out - end */}
      <div className="top-buttons">
        <button onClick={goToMyAccount}>My Account</button>
        <button onClick={goToAddIngredient}>Ingredients</button>
        {role === "ADMIN" && (
          <>
            <button onClick={goToAcceptIngredient}>Requested</button>
            <button onClick={goToDashboard}>Dashboard</button>
          </>
        )}
        <button onClick={goLogOut}>Log out</button>
      </div>

      <h1 className="vogue-title">Fridgy</h1>
      <p className="title">Create recipes from what's in your kitchen</p>

      <div className="fridge">
        {foods.length === 0 ? (
          <p className="empty">Loading ingredients…</p>
        ) : (
          foods.map((f) => (
            <button
              key={f.name}
              onClick={() => toggleFood(f.name)}
              className={`food-button ${selected.includes(f.name) ? "selected" : ""}`}
              aria-pressed={selected.includes(f.name)}
            >
              <span className="food-emoji" aria-hidden="true">{f.symbol ? f.symbol : "•"}</span>
              <span className="food-name">{f.name}</span>
            </button>
          ))
        )}
      </div>

      <button className="generate-button" onClick={generateRecipe} disabled={loading}>
        {loading ? "Generating…" : "Generate recipe"}
      </button>

      {recipe && (
        <div className="recipe-card">
          <h2 className="recipe-title">Your recipe</h2>
          <div className="recipe-text">{renderRecipe(recipe)}</div>
          <button className="export-pdf-button" onClick={exportToPDF}>Export to PDF</button>
          <div className="timer-section">
            <label>Timer (minutes): <input type="number" value={timerMinutes} onChange={(e) => setTimerMinutes(Number(e.target.value))} min="1" /></label>
            <button onClick={startTimer} disabled={timerRunning}>Start Timer</button>
            <button onClick={stopTimer}>Stop Timer</button>
            {timerRunning && <p>Time left: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</p>}
          </div>
        </div>
      )}
    </div>
  ) : (
    <div className="unauth-hero has-image">
        <div className="unauth-content">
          <h1>Fridgy</h1>
          <h2>You need to be connected to have access.</h2>
          <h4>If you don't have an account, create a new one now!</h4>

          <div className="unauth-top-actions">
            <button onClick={goRegister}>Register</button>
            <button onClick={goLogIn}>Login</button>
          </div>
        </div>
      </div>
    )
}
