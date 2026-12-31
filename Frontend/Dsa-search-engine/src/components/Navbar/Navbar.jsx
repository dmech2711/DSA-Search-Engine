
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import logo from "./Logo/logo.png";

const Navbar = () => {

    const navigate = useNavigate();

    const [showProfile, setShowProfile] = useState(false);

    const {
        currentStreak,
        solvedProblemsCount
    } = useSelector((state) => state.dashboard);

    // Get user information from JWT
    const token = localStorage.getItem("token");

    let user = {};

    if (token) {
        try {
            user = JSON.parse(atob(token.split(".")[1]));
        } catch (error) {
            console.error("Invalid token:", error);
        }
    }

    const userName = user.Name;
    const userEmail = user.Email;

    // Logout
    const handleLogout = () => {

        localStorage.removeItem("token");

        navigate("/login");

    };

    return (

        <header className="navbar">

            {/* Brand Logo */}
            <div
                className="brand"
                onClick={() => navigate("/")}
            >
                <img
                    src={logo}
                    alt="CODE HUB"
                    className="brand-logo"
                />
            </div>


            {/* Navigation */}
            <div className="nav-links">

                <NavLink to="/">
                    Problems
                </NavLink>

                <NavLink to="/sheet">
                    Sheets
                </NavLink>

            </div>


            {/* User Stats */}
            <div className="nav-right">

                <div className="nav-stat">
                    🔥 {currentStreak}
                </div>

                <div className="nav-stat">
                    ✅ {solvedProblemsCount}
                </div>

                <button className="calendar-btn">
                    📅
                </button>


                <div
                    className="profile-wrapper"
                    onMouseEnter={() => setShowProfile(true)}
                    onMouseLeave={() => setShowProfile(false)}
                >
                    <button className="profile-btn">
                        {userName.charAt(0).toUpperCase()}
                    </button>

                    {showProfile && (
                        <div className="profile-dropdown">

                            <div className="profile-details">
                                <h3>{userName.toUpperCase()}</h3>
                                <p>{userEmail}</p>
                            </div>

                            <div className="profile-divider"></div>

                            <button
                                className="logout-btn"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>

                        </div>
                    )}
                </div>

            </div>

        </header>

    );

};

export default Navbar;
