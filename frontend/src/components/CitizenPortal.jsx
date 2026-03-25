import { useState, useRef, useEffect } from 'react';
import './CitizenPortal.css';

export default function CitizenPortal({ onNavigate, citizenId }) {
    const fileInputRef = useRef(null);
    const respondFileInputRef = useRef(null);
    const [activeTab, setActiveTab] = useState('file'); // 'file' or 'myCases'
    const [myCases, setMyCases] = useState([]);
    
    // For filing new case
    const [caseForm, setCaseForm] = useState({
        title: '',
        category: 'Civil',
        plaintiff_name: 'Jane Doe (Citizen)',
        accused_name: '',
        accused_mobile: '',
        accused_email: '',
        description: '',
        requires_physical_pickup: false,
        pickup_address: '',
        pickup_datetime: ''
    });
    const [digitalEvidence, setDigitalEvidence] = useState([]);
    const [submitted, setSubmitted] = useState(false);
    
    // For responding to a case
    const [respondingTo, setRespondingTo] = useState(null); // case id the user is responding to
    const [responseForm, setResponseForm] = useState({ accused_views: '' });
    const [responseEvidence, setResponseEvidence] = useState([]);

    const [loading, setLoading] = useState(false);
    const [caseId, setCaseId] = useState(null);

    const getUsername = () => {
        const token = localStorage.getItem('courtos_token');
        if (!token) return '';
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.sub || '';
        } catch { return ''; }
    };
    const currentUsername = getUsername();

    useEffect(() => {
        if (activeTab === 'myCases') {
            fetchMyCases();
        }
    }, [activeTab]);

    const fetchMyCases = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:8005/cases/my-cases`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('courtos_token')}` }
            });
            if (res.ok) {
                const data = await res.json();
                setMyCases(data);
            }
        } catch (e) {
            console.error("Failed to fetch cases", e);
        }
    };

    const handleFileOp = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) setDigitalEvidence(prev => [...prev, ...files]);
    };

    const removeFile = (indexToRemove) => {
        setDigitalEvidence(digitalEvidence.filter((_, index) => index !== indexToRemove));
    };

    const handleRespondFileOp = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) setResponseEvidence(prev => [...prev, ...files]);
    };

    const removeRespondFile = (indexToRemove) => {
        setResponseEvidence(responseEvidence.filter((_, index) => index !== indexToRemove));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);



        try {
            // Strip extra UI properties that backend Pydantic validation might reject
            const { requires_physical_pickup, pickup_address, pickup_datetime, ...safePayload } = caseForm;
            
            const response = await fetch(`http://127.0.0.1:8005/cases/?citizen_id=${citizenId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('courtos_token')}`
                },
                body: JSON.stringify(safePayload)
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`API Error creating case: ${errText}`);
            }
            const data = await response.json();
            const newCaseId = data.id;

            if (digitalEvidence.length > 0) {
                const formData = new FormData();
                digitalEvidence.forEach(file => formData.append('files', file));
                const uploadRes = await fetch(`http://127.0.0.1:8005/cases/${newCaseId}/upload`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('courtos_token')}`
                    },
                    body: formData
                });
                if (!uploadRes.ok) throw new Error('API Error uploading files');
            }

            setCaseId(newCaseId);
            setSubmitted(true);
        } catch (error) {
            console.error("Error submitting case:", error);
            alert(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleRespondSubmit = async (e, cId) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch(`http://127.0.0.1:8005/cases/${cId}/respond`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('courtos_token')}`
                },
                body: JSON.stringify(responseForm)
            });
            if (!response.ok) throw new Error('API Error submitting response');
            
            if (responseEvidence.length > 0) {
                const formData = new FormData();
                responseEvidence.forEach(file => formData.append('files', file));
                const uploadRes = await fetch(`http://127.0.0.1:8005/cases/${cId}/upload`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('courtos_token')}` },
                    body: formData
                });
                if (!uploadRes.ok) throw new Error('API Error uploading files');
            }
            alert("Response submitted successfully!");
            setRespondingTo(null);
            setResponseForm({ accused_views: '' });
            setResponseEvidence([]);
            fetchMyCases(); // refresh list
        } catch (error) {
            console.error("Error submitting response:", error);
            alert("Failed to connect to the backend server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="portal-container animate-fade-in">
            <div className="portal-header">
                <h2>Citizen Portal: E-Filing & Tracking</h2>
                <button onClick={() => onNavigate('home')} className="back-btn">← Back to Dashboard</button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button 
                    className={`outline-btn ${activeTab === 'file' ? 'active-tab' : ''}`} 
                    onClick={() => setActiveTab('file')}
                    style={activeTab === 'file' ? { background: 'var(--primary-color)', color: 'white' } : {}}
                >
                    Register a New Case
                </button>
                <button 
                    className={`outline-btn ${activeTab === 'myCases' ? 'active-tab' : ''}`} 
                    onClick={() => setActiveTab('myCases')}
                    style={activeTab === 'myCases' ? { background: 'var(--primary-color)', color: 'white' } : {}}
                >
                    My Cases & Notifications
                </button>
            </div>

            {activeTab === 'file' && (
                !submitted ? (
                <div className="filing-card">
                    <h3>Register a New Case</h3>
                    <p className="subtitle">Completely paperless and instant case registration.</p>

                    <form onSubmit={handleSubmit} className="premium-form">
                        <div className="form-group">
                            <label>Case Title</label>
                            <input
                                type="text"
                                required
                                value={caseForm.title}
                                onChange={e => setCaseForm({ ...caseForm, title: e.target.value })}
                                placeholder="E.g., Property Dispute Title"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Category</label>
                                <select
                                    value={caseForm.category}
                                    onChange={e => setCaseForm({ ...caseForm, category: e.target.value })}
                                >
                                    <option>Civil</option>
                                    <option>Criminal</option>
                                    <option>Corporate</option>
                                    <option>Family</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Accused User (Username)</label>
                                <input
                                    type="text"
                                    required
                                    value={caseForm.accused_name}
                                    onChange={e => setCaseForm({ ...caseForm, accused_name: e.target.value })}
                                    placeholder="Username"
                                />
                            </div>
                        </div>
                        
                        <div className="form-row">
                            <div className="form-group">
                                <label>Accused Mobile</label>
                                <input
                                    type="tel"
                                    value={caseForm.accused_mobile}
                                    onChange={e => setCaseForm({ ...caseForm, accused_mobile: e.target.value })}
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                            <div className="form-group">
                                <label>Accused Email</label>
                                <input
                                    type="email"
                                    value={caseForm.accused_email}
                                    onChange={e => setCaseForm({ ...caseForm, accused_email: e.target.value })}
                                    placeholder="defendant@email.com"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Detailed Description</label>
                            <textarea
                                required
                                rows="5"
                                value={caseForm.description}
                                onChange={e => setCaseForm({ ...caseForm, description: e.target.value })}
                                placeholder="Provide a chronological account of the grievance..."
                            ></textarea>
                        </div>

                        <hr className="form-divider" />

                        <h4 className="section-title">Evidence Submission</h4>

                        <div className="form-group">
                            <label>Digital Evidence (PDF, Image, Video)</label>
                            <div
                                className="evidence-upload-zone"
                                onClick={() => fileInputRef.current.click()}
                            >
                                <input
                                    type="file"
                                    multiple
                                    className="hidden-file-input"
                                    ref={fileInputRef}
                                    onChange={handleFileOp}
                                />
                                <span className="upload-icon">📁</span>
                                <span>Click to upload digital evidence files</span>
                            </div>

                            {digitalEvidence.length > 0 && (
                                <ul className="uploaded-files-list">
                                    {digitalEvidence.map((file, idx) => (
                                        <li key={idx}>
                                            <span className="file-name">{file.name}</span>
                                            <span className="file-remove" onClick={() => removeFile(idx)}>✖</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="form-group checkbox-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={caseForm.requires_physical_pickup}
                                    onChange={e => setCaseForm({ ...caseForm, requires_physical_pickup: e.target.checked })}
                                />
                                I have physical evidence that needs to be securely picked up from my residence.
                            </label>
                        </div>

                        {caseForm.requires_physical_pickup && (
                            <div className="pickup-schedule-box animate-slide-up">
                                <h5>Schedule Secure Evidence Pickup</h5>
                                <div className="form-group">
                                    <label>Pickup Address</label>
                                    <input
                                        type="text"
                                        required={caseForm.requires_physical_pickup}
                                        value={caseForm.pickup_address}
                                        onChange={e => setCaseForm({ ...caseForm, pickup_address: e.target.value })}
                                        placeholder="Full residential address for courier"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Preferred Pickup Window</label>
                                    <input
                                        type="datetime-local"
                                        required={caseForm.requires_physical_pickup}
                                        value={caseForm.pickup_datetime}
                                        onChange={e => setCaseForm({ ...caseForm, pickup_datetime: e.target.value })}
                                    />
                                </div>
                                <p className="secure-notice">🔒 A verified court courier will arrive to collect and tag your physical evidence.</p>
                            </div>
                        )}

                        <button type="submit" className="primary-btn mt-4" disabled={loading}>
                            {loading ? 'Filing Case...' : 'Submit & Register Case'}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="success-banner animate-slide-up">
                    <div className="success-icon">✓</div>
                    <h3>Case Filed Successfully</h3>
                    <p>Your case has been securely recorded on the judiciary database.</p>
                    <div className="tracking-info">
                        <strong>Official Database ID:</strong> #{caseId}
                        <br />
                        <strong>Status:</strong> Registered - Awaiting verification
                    </div>
                    <button onClick={() => {
                        setSubmitted(false);
                        setDigitalEvidence([]);
                        setCaseForm({
                            title: '', accused_name: '', description: '',
                            category: 'Civil', plaintiff_name: 'Jane Doe (Citizen)',
                            requires_physical_pickup: false, pickup_address: '', pickup_datetime: ''
                        });
                    }} className="outline-btn mt-4">File Another Case</button>
                </div>
            )
            )}

            {activeTab === 'myCases' && (
                <div className="cases-list-container">
                    {myCases.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#666', marginTop: '2rem' }}>You have no active cases or notifications.</p>
                    ) : (
                        myCases.map(c => {
                            const isAccused = c.accused_name === currentUsername;
                            return (
                                <div key={c.id} className="filing-card mb-4" style={{ marginBottom: '1.5rem', borderLeft: isAccused ? '4px solid #ef4444' : '4px solid var(--accent-color)' }}>
                                    <h3 style={{ margin: 0 }}>{c.title} (Case #{c.id})</h3>
                                    <p style={{ margin: '0.5rem 0', color: '#666' }}>
                                        <strong>Role:</strong> <span style={{ color: isAccused ? '#ef4444' : '#059669', fontWeight: 'bold' }}>{isAccused ? 'Accused/Defendant' : 'Plaintiff'}</span> |
                                        <strong> Category:</strong> {c.category} |
                                        <strong> Status:</strong> {c.status}
                                    </p>
                                    
                                    {isAccused && !c.accused_views && respondingTo !== c.id && (
                                        <div style={{ background: '#fef2f2', padding: '1rem', borderRadius: '8px', border: '1px solid #fee2e2', marginTop: '1rem' }}>
                                            <strong style={{ color: '#b91c1c' }}>⚠ Notice to Appear or Respond:</strong>
                                            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>You have been named as a defendant in this case. Please submit your defense statement and evidence.</p>
                                            <button className="primary-btn" style={{ padding: '0.5rem 1rem', width: 'auto', background: '#ef4444' }} onClick={() => setRespondingTo(c.id)}>Submit Defense Response</button>
                                        </div>
                                    )}

                                    {isAccused && c.accused_views && (
                                        <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '8px', border: '1px solid #dcfce3', marginTop: '1rem' }}>
                                            <strong style={{ color: '#166534' }}>✓ Response Submitted</strong>
                                            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>Your defense statement and evidence are pending judicial review.</p>
                                        </div>
                                    )}

                                    {respondingTo === c.id && (
                                        <form onSubmit={(e) => handleRespondSubmit(e, c.id)} className="premium-form animate-slide-up" style={{ marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
                                            <h4 style={{ margin: '0 0 1rem 0' }}>Submit Your Defense for Case #{c.id}</h4>
                                            
                                            <div className="form-group">
                                                <label>Defense Statement / Your Views</label>
                                                <textarea
                                                    required
                                                    rows="4"
                                                    value={responseForm.accused_views}
                                                    onChange={e => setResponseForm({ accused_views: e.target.value })}
                                                    placeholder="State your side of the story and facts defending your position..."
                                                ></textarea>
                                            </div>

                                            <div className="form-group">
                                                <label>Upload Proofs / Counter-evidence</label>
                                                <div className="evidence-upload-zone" onClick={() => respondFileInputRef.current.click()} style={{ padding: '1rem' }}>
                                                    <input type="file" multiple className="hidden-file-input" ref={respondFileInputRef} onChange={handleRespondFileOp} />
                                                    <span className="upload-icon">📁</span>
                                                    <span>Click to attach documents/images</span>
                                                </div>
                                                {responseEvidence.length > 0 && (
                                                    <ul className="uploaded-files-list">
                                                        {responseEvidence.map((file, idx) => (
                                                            <li key={idx}>
                                                                <span className="file-name">{file.name}</span>
                                                                <span className="file-remove" onClick={() => removeRespondFile(idx)}>✖</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                            
                                            <div style={{ display: 'flex', gap: '1rem' }}>
                                                <button type="submit" className="primary-btn submit-btn" disabled={loading} style={{ background: '#059669', flex: 1 }}>
                                                    {loading ? 'Submitting...' : 'Submit Defense'}
                                                </button>
                                                <button type="button" className="outline-btn" style={{ flex: 1 }} onClick={() => { setRespondingTo(null); setResponseEvidence([]); }}>Cancel</button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}
