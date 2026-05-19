import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("Se verifică conexiunea...");

  useEffect(() => {
    fetch("http://localhost:8080/api/test")
      .then((res) => {
        if (!res.ok) throw new Error("Eroare backend");
        return res.text();
      })
      .then((data) => setMessage("Conectată la backend! Răspuns: " + data))
      .catch(() => setMessage("❌ Nu e conectat la backend"));
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>{message}</h1>
    </div>
  );
}

export default App;
