import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function LoginPage() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: ""
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });

    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setFormData({ name: "", email: "", password: "", role: "" });
  };

  const validate = () => {
    let err = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) err.email = "Valid email required";
    if (formData.password.length < 8) err.password = "Minimum 8 characters required";
    if (!formData.role) err.role = "Select your role";
    if (!isLogin && !formData.name.trim()) err.name = "Full name required";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Role-based navigation
    if (formData.role === "Judge") navigate("/judge-dashboard");
    else if (formData.role === "Lawyer") navigate("/lawyer-dashboard");
    else if (formData.role === "Citizen") navigate("/citizen-dashboard");
    else if (formData.role === "Court Staff") navigate("/staff-dashboard");
  };

  return (
    <div className="main-bg">
      <div className="glass-container">
        <div className="emblem">⚖️</div>
        <h1 className="title">AI JUDICIAL SYSTEM</h1>
        <p className="subtitle">Secure Government Intelligence Portal</p>

        <form onSubmit={handleSubmit} noValidate>
          {!isLogin && (
            <div className="input-group">
              <input
                type="text"
                name="name"
                placeholder="Full Legal Name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <span className="error">{errors.name}</span>}
            </div>
          )}

          <div className="input-group">
            <input
              type="email"
              name="email"
              placeholder="Official Email ID"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? "input-error" : ""}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="input-group">
            <input
              type="password"
              name="password"
              placeholder="Secure Password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? "input-error" : ""}
            />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <div className="input-group">
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={errors.role ? "input-error" : ""}
            >
              <option value="" disabled>Select Role</option>
              <option>Judge</option>
              <option>Lawyer</option>
              <option>Citizen</option>
              <option>Court Staff</option>
            </select>
            {errors.role && <span className="error">{errors.role}</span>}
          </div>

          <button type="submit" className="submit-btn">
            {isLogin ? "LOGIN SECURELY" : "REGISTER ACCOUNT"}
          </button>
        </form>

        <button className="switch-btn" onClick={toggleMode}>
          {isLogin ? "New User? Create Account" : "Already Registered? Login"}
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
