import { useState, useEffect } from 'react'
import CitizenPortal from './components/CitizenPortal'
import JudgePortal from './components/JudgePortal'
import LawyerPortal from './components/LawyerPortal'
import CourtStaffPortal from './components/CourtStaffPortal'
import Login from './components/Login'
import './index.css'

function App() {
    const [currentUser, setCurrentUser] = useState(null);
    const [currentView, setCurrentView] = useState('home');

    // If no user is logged in, force them to the Login screen
    if (!currentUser) {
        return (
            <div className="app-container">
                <header className="premium-header">
                    <div className="header-logo">
                        <h1>CourtOS <span className="ai-badge">AI</span></h1>
                    </div>
                </header>
                <Login onLogin={(user) => {
                    setCurrentUser(user);
                    // Auto-route based on RBAC
                    if (user.role === 'Citizen') setCurrentView('citizen');
                    else if (user.role === 'Lawyer') setCurrentView('lawyer');
                    else if (user.role === 'CourtStaff') setCurrentView('staff');
                    else if (user.role === 'Judge') setCurrentView('judge');
                }} />
            </div>
        );
    }

    const renderView = () => {
        // Enforce RBAC - Security check
        if (currentView === 'citizen' && currentUser.role !== 'Citizen') return <UnauthorizedAccess />;
        if (currentView === 'lawyer' && currentUser.role !== 'Lawyer') return <UnauthorizedAccess />;
        if (currentView === 'staff' && currentUser.role !== 'CourtStaff') return <UnauthorizedAccess />;
        if (currentView === 'judge' && currentUser.role !== 'Judge') return <UnauthorizedAccess />;

        switch (currentView) {
            case 'citizen':
                return <CitizenPortal onNavigate={setCurrentView} citizenId={currentUser.id} />;
            case 'judge':
                return <JudgePortal onNavigate={setCurrentView} />;
            case 'lawyer':
                return <LawyerPortal onNavigate={setCurrentView} />;
            case 'staff':
                return <CourtStaffPortal onNavigate={setCurrentView} />;
            default:
                return (
                    <main className="dashboard animate-fade-in">
                        <section className="welcome-section">
                            <div className="welcome-icon">🏛️</div>
                            <h2>Welcome to the Digital Courts</h2>
                            <p>A completely paperless, structured, AI-assisted judiciary process.</p>

                            <div className="portal-cards">
                                <div className={`portal-card ${currentUser.role !== 'Citizen' ? 'disabled-card' : ''}`} onClick={() => currentUser.role === 'Citizen' && setCurrentView('citizen')}>
                                    <h3>Citizen & Plaintiff</h3>
                                    <p>Electronically register a case, upload initial reports, and track status instantly.</p>
                                    <span className="launch-link">Launch Portal →</span>
                                </div>

                                <div className={`portal-card ${currentUser.role !== 'Lawyer' ? 'disabled-card' : ''}`} onClick={() => currentUser.role === 'Lawyer' && setCurrentView('lawyer')}>
                                    <h3>Lawyer Workspace</h3>
                                    <p>Manage active client portfolios and submit digital evidence directly to the vault.</p>
                                    <span className="launch-link">Launch Portal →</span>
                                </div>

                                <div className={`portal-card ${currentUser.role !== 'CourtStaff' ? 'disabled-card' : ''}`} onClick={() => currentUser.role === 'CourtStaff' && setCurrentView('staff')}>
                                    <h3>Court Staff Operations</h3>
                                    <p>Issue electronic summons, track delivery status, and manage the judicial docket.</p>
                                    <span className="launch-link">Launch Portal →</span>
                                </div>

                                <div className={`portal-card ${currentUser.role !== 'Judge' ? 'disabled-card' : ''}`} onClick={() => currentUser.role === 'Judge' && setCurrentView('judge')}>
                                    <h3>Judge's Chamber</h3>
                                    <p>Access the Chamber Dashboard and utilize the AI Suggestion Engine to evaluate cases.</p>
                                    <span className="launch-link">Launch Portal →</span>
                                </div>
                            </div>
                        </section>
                    </main>
                );
        }
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setCurrentView('home');
    };

    return (
        <div className="app-container">
            <header className="premium-header">
                <div className="header-logo" onClick={() => setCurrentView('home')} style={{ cursor: 'pointer' }}>
                    <h1>CourtOS <span className="ai-badge">AI</span></h1>
                </div>
                <nav>
                    {currentUser.role === 'Citizen' && <button onClick={() => setCurrentView('citizen')} className={currentView === 'citizen' ? 'active' : ''}>Citizen</button>}
                    {currentUser.role === 'Lawyer' && <button onClick={() => setCurrentView('lawyer')} className={currentView === 'lawyer' ? 'active' : ''}>Lawyer</button>}
                    {currentUser.role === 'CourtStaff' && <button onClick={() => setCurrentView('staff')} className={currentView === 'staff' ? 'active' : ''}>Staff</button>}
                    {currentUser.role === 'Judge' && <button onClick={() => setCurrentView('judge')} className={currentView === 'judge' ? 'active' : ''}>Judge</button>}
                    <button onClick={handleLogout} className="logout-btn" style={{ marginLeft: '2rem', color: '#ef4444' }}>Logout ({currentUser.username})</button>
                </nav>
            </header>

            {renderView()}
        </div>
    )
}

function UnauthorizedAccess() {
    return (
        <div className="dashboard" style={{ textAlign: 'center', marginTop: '10vh' }}>
            <h2>🔒 Access Denied</h2>
            <p>You do not have the required role clearances to access this department's system.</p>
        </div>
    )
}

export default App
