import "../assets/styles/Navbar.css";

export default function Navbar() {
  const handleScroll = () => {
    const section = document.getElementById("scroll-target");
    if (section) section.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="navbar">
      <div className="logo">Fridgy</div>
      <div className="scroll-text" onClick={handleScroll}>
        Explorează ↓
      </div>
      <div className="actions">
        <a href="/login">Login</a>
        <a href="/register">Register</a>
      </div>
    </nav>
  );
}
