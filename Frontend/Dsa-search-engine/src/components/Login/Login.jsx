import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./Login.css";
import {API_URL} from "../../config.js"

function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const endpoint = isLogin
            ? `${API_URL}/user/login`
            : `${API_URL}/user/register`;

        const bodyData = isLogin
            ? { Email:email, Password:password }
            : { Name:name, Email:email, Password:password };

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(bodyData),
            });

            const data = await res.json();

            if (!res.ok) {
                console.log(data.error);
                return;
            }

            if (isLogin) {
                if (data.token) localStorage.setItem("token", data.token);
                toast.success(`Welcome back ${data.user.Name.charAt(0).toUpperCase() + data.user.Name.slice(1)}!!!`);
                navigate("/");
            } else {
                setIsLogin(true);
                setName("");
                setPassword("");
            }
        } catch (error) {
            console.error("Error:", error);
        }
    };

    const toggleMode = () => {
        setIsLogin((prev) => !prev);
    };

    return (
        <div className="login-container">
            <h1>Welcome to DSA Search Engine</h1>
            <br></br>
            <p>Find 6000+ dsa problems on single platform</p>
            <br></br>
            <div className="login-card">
                <h2 className="login-title">{isLogin ? "Login" : "Sign Up"}</h2>
                <form onSubmit={handleSubmit} className="login-form">
                    {!isLogin && (
                        <div className="form-group">
                            <label>Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                placeholder="Enter your name"
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="Enter your email"
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Enter your password"
                        />
                    </div>

                    <button type="submit" className="login-btn">
                        {isLogin ? "Login" : "Sign Up"}
                    </button>
                </form>

                <p className="login-toggle">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button type="button" onClick={toggleMode} className="toggle-link">
                        {isLogin ? "Sign Up" : "Login"}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Login;