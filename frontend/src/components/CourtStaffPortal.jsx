import { useState, useEffect } from 'react';
import './CourtStaff.css';

export default function CourtStaffPortal({ onNavigate }) {
    const [activeTab, setActiveTab] = useState('verify');
    const [dbCases, setDbCases] = useState([]);

    // Fetch real cases from MySQL on load
    useEffect(() => {
        fetch('http://127.0.0.1:8005/cases/', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('courtos_token')}`
            }
        })
            .then(res => res.json())
            .then(data => setDbCases(data))
            .catch(err => console.error("Error fetching cases:", err));
    }, []);

    const pendingSummons = [
        { id: 'S-772', caseId: 1045, plaintiff: 'Jane Doe', accused: 'John Smith', status: 'Pending Delivery', date: '2024-03-01' },
    ];

    return (
        <div className="portal-container animate-fade-in">
            <div className="portal-header">
                <h2>Court Staff Portal: Operations</h2>
                <button onClick={() => onNavigate('home')} className="back-btn">← Back to Dashboard</button>
            </div>

            <div className="staff-layout">
                <div className="staff-sidebar card">
                    <div className="sidebar-menu">
                        <button
                            className={`menu-item ${activeTab === 'verify' ? 'active' : ''}`}
                            onClick={() => setActiveTab('verify')}
                        >
                            📋 Verify New Filings
                        </button>
                        <button
                            className={`menu-item ${activeTab === 'summons' ? 'active' : ''}`}
                            onClick={() => setActiveTab('summons')}
                        >
                            📨 Manage Summons
                        </button>
                        <button
                            className={`menu-item ${activeTab === 'docket' ? 'active' : ''}`}
                            onClick={() => setActiveTab('docket')}
                        >
                            📅 Schedule Hearings
                        </button>
                    </div>
                </div>

                <div className="staff-content card">
                    {activeTab === 'summons' && (
                        <div className="summons-view animate-slide-up">
                            <div className="content-header">
                                <div>
                                    <h3>Summons & Accused Tracking</h3>
                                    <p style={{ color: '#64748b', margin: '0.3rem 0 0 0', fontSize: '0.9rem' }}>Monitor and issue legal notices to defendants.</p>
                                </div>
                                <button className="primary-btn small-btn" style={{ background: '#059669', borderBottom: '3px solid #047857' }}>+ Issue New Summons</button>
                            </div>

                            <div className="table-responsive">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>Summons ID</th>
                                            <th>Case Ref</th>
                                            <th>Plaintiff vs Accused</th>
                                            <th>Issued Date</th>
                                            <th>Tracking Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pendingSummons.map(s => (
                                            <tr key={s.id}>
                                                <td className="fw-bold">{s.id}</td>
                                                <td><span style={{color: 'var(--primary-color)', fontWeight: '500'}}>#{s.caseId}</span></td>
                                                <td>{s.plaintiff} <span style={{color: '#94a3b8', margin: '0 4px'}}>v.</span> {s.accused}</td>
                                                <td>{s.date}</td>
                                                <td>
                                                    <span className={`status-pill ${s.status === 'Delivered' ? 'success' : 'pending'}`}>
                                                        {s.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className="action-btn" onClick={() => alert("Opening Summons Tracker for " + s.accused)}>Tracking Info</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'docket' && (
                        <div className="docket-view animate-fade-in">
                            <div className="content-header">
                                <div>
                                    <h3>Hearing Scheduler</h3>
                                    <p style={{ color: '#64748b', margin: '0.3rem 0 0 0', fontSize: '0.9rem' }}>Assign judges, courtrooms, and timeslots intelligently.</p>
                                </div>
                                <button className="outline-btn small-btn" onClick={() => alert("Auto-scheduling algorithm initiated.")}>✨ Auto-Schedule</button>
                            </div>

                            <div className="scheduler-form animate-slide-up">
                                <h4>Assign Case to Judge & Courtroom</h4>
                                <div className="form-row">
                                    <div className="form-group" style={{ flex: '1.5' }}>
                                        <label>Select Pending Case</label>
                                        <select defaultValue="">
                                            <option value="" disabled>Select a pending case...</option>
                                            <option value="1">#1045 - Doe v. Smith (Civil)</option>
                                            <option value="2">#1050 - State v. Roberts (Criminal)</option>
                                        </select>
                                    </div>
                                    <div className="form-group" style={{ flex: '1' }}>
                                        <label>Assign Presiding Judge</label>
                                        <select defaultValue="">
                                            <option value="" disabled>Select available Judge...</option>
                                            <option value="1">Hon. Sarah Chen (Civil)</option>
                                            <option value="2">Hon. Marcus Wright (Criminal)</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-row mt-3">
                                    <div className="form-group">
                                        <label>Date & Time</label>
                                        <input type="datetime-local" />
                                    </div>
                                    <div className="form-group">
                                        <label>Courtroom Resource</label>
                                        <select defaultValue="1">
                                            <option value="1">Courtroom 3A (Virtual Enabled)</option>
                                            <option value="2">Courtroom 4B</option>
                                            <option value="3">Chamber 2 (Mediation)</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                                    <button className="primary-btn" onClick={() => alert("Hearing Scheduled! Automated emails and SMS notifications sent to all parties.")} style={{ width: 'auto', padding: '0.8rem 2rem' }}>
                                        Confirm Schedule & Notify Parties
                                    </button>
                                </div>
                            </div>

                            <h4 className="mt-5 mb-3" style={{ color: '#334155', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>📅 Upcoming Hearings (Next 7 Days)</h4>
                            <div className="table-responsive">
                                <table className="modern-table">
                                    <thead>
                                        <tr>
                                            <th>Date & Time</th>
                                            <th>Case</th>
                                            <th>Judge</th>
                                            <th>Room</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td style={{ fontWeight: '500' }}>Tomorrow, 10:00 AM</td>
                                            <td><span style={{color: 'var(--primary-color)'}}>#1042</span> - TechCorp v. Innovate</td>
                                            <td>Hon. S. Chen</td>
                                            <td>3A</td>
                                            <td><span className="status-pill success">Confirmed</span></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'verify' && (
                        <div className="summons-view">
                            <div className="content-header">
                                <h3>Citizen Filing Verification Queue</h3>
                            </div>

                            {dbCases.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">📋</div>
                                    <p>No new cases found in the database.</p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="modern-table">
                                        <thead>
                                            <tr>
                                                <th>DB ID</th>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th>Plaintiff</th>
                                                <th>Accused</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {dbCases.map(c => (
                                                <tr key={c.id}>
                                                    <td className="fw-bold">#{c.id}</td>
                                                    <td>{c.title}</td>
                                                    <td><span className="status-pill pending">{c.category}</span></td>
                                                    <td>{c.plaintiff_name}</td>
                                                    <td>{c.accused_name}</td>
                                                    <td>
                                                        <button className="action-btn" onClick={() => alert("Mock Action: Added to Docket & Summons Issued.")}>Approve</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
