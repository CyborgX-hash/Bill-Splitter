import React from "react";
import { Link } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import "./Navbar.css";

function Navbar() {
  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.href = "/login"; 
    } catch (err) {
      console.error(err);
      alert("Logout failed");
    }
  };

  return (
    <nav className="navbar">
      <div className="logo">QuickSplit</div>
      <div className="links">
        {auth.currentUser ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <button className="btn-ghost" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
