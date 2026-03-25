import { useState } from 'react';
import './Login.css';

export default function Login({ onLogin }) {
    const [isRegistering, setIsRegistering] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Citizen'); // Default role for registration
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            if (isRegistering) {
                // Register a new user
                const regRes = await fetch('http://127.0.0.1:8005/users/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password, role })
                });
                
                if (!regRes.ok) {
                    const errObj = await regRes.json();
                    throw new Error(errObj.detail || 'Failed to register account');
                }
                
                setSuccessMsg('Account created successfully! Logging you in...');
            }

            // Perform Login (either after registration or directly)
            const response = await fetch('http://127.0.0.1:8005/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (!response.ok) {
                throw new Error('Invalid credentials');
            }

            const data = await response.json();
            localStorage.setItem('courtos_token', data.access_token);
            onLogin(data.user);

        } catch (err) {
            setError(err.message || 'Failed to connect to authentication server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container animate-fade-in">
            <div className="login-card">
                <div className="login-header">
                    <div className="login-icon">⚖️</div>
                    <h2>CourtOS <span className="ai-badge">AI</span></h2>
                    <p>{isRegistering ? "Register a New Account" : "Secure Department Authentication"}</p>
                </div>

                {error && <div className="login-error">{error}</div>}
                {successMsg && <div className="login-success" style={{color: 'green', marginBottom: '1rem', textAlign: 'center'}}>{successMsg}</div>}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your assigned username"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    
                    {isRegistering && (
                        <div className="form-group">
                            <label>Role</label>
                            <select value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="Citizen">Citizen</option>
                                <option value="Lawyer">Lawyer</option>
                            </select>
                        </div>
                    )}

                    <button type="submit" className="primary-btn login-btn" disabled={loading}>
                        {loading ? 'Authenticating...' : (isRegistering ? 'Sign Up' : 'Secure Login')}
                    </button>
                    
                    <div style={{textAlign: 'center', marginTop: '1rem'}}>
                        <button 
                            type="button" 
                            onClick={() => {
                                setIsRegistering(!isRegistering);
                                setError('');
                                setSuccessMsg('');
                            }} 
                            style={{background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline'}}>
                            {isRegistering ? "Already have an account? Login here" : "Need an account? Sign up here"}
                        </button>
                    </div>
                </form>

                {!isRegistering && (
                    <div className="login-hints">
                        <h4>Test Accounts (Username / Password)</h4>
                        <ul>
                            <li><span className="hint-role">Citizen:</span> citizen / password</li>
                            <li><span className="hint-role">Lawyer:</span> lawyer / password</li>
                            <li><span className="hint-role">Court Staff:</span> staff / password</li>
                            <li><span className="hint-role">Judge:</span> judge / password</li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
