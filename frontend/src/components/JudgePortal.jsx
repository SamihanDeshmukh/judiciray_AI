import { useState, useEffect } from 'react';
import './JudgePortal.css';

export default function JudgePortal({ onNavigate }) {
    const [activeCase, setActiveCase] = useState(null);
    const [aiSuggestion, setAiSuggestion] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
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

    const handleCaseSelect = (c) => {
        setActiveCase(c);
        setAiSuggestion(null);
    };

    const runAiAnalysis = async () => {
        setIsAnalyzing(true);

        try {
            // Hit the actual Python Mock AI endpoint
            const response = await fetch(`http://127.0.0.1:8005/cases/${activeCase.id}/ai-suggestion`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('courtos_token')}`
                }
            });
            const data = await response.json();

            // Add artificial delay just for the UI "spinning" effect
            setTimeout(() => {
                setAiSuggestion({
                    confidence: data.confidence_percentage,
                    decision: data.suggested_decision,
                    reasoning: data.detailed_reasoning,
                    precedents: data.precedents_referenced
                });
                setIsAnalyzing(false);
            }, 1500);

        } catch (error) {
            console.error("AI engine failure:", error);
            setIsAnalyzing(false);
            alert("Failed to reach the AI Engine. Is the backend running?");
        }
    };

    return (
        <div className="portal-container animate-fade-in">
            <div className="portal-header">
                <h2>Judge Portal: Chamber Dashboard</h2>
                <button onClick={() => onNavigate('home')} className="back-btn">← Back to Dashboard</button>
            </div>

            <div className="judge-layout">
                {/* Left Column: Case Queue */}
                <div className="case-queue card">
                    <h3>My Docket</h3>
                    <div className="queue-list">
                        {dbCases.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>No active cases in docket.</div>
                        ) : (
                            dbCases.map(c => (
                                <div
                                    key={c.id}
                                    className={`queue-item ${activeCase?.id === c.id ? 'active' : ''}`}
                                    onClick={() => handleCaseSelect(c)}
                                >
                                    <div className="queue-item-header">
                                        <span className="case-id">#{c.id}</span>
                                        <span className={`category-badge ${c.category.toLowerCase()}`}>{c.category}</span>
                                    </div>
                                    <h4>{c.title}</h4>
                                    <div className="queue-meta">Plaintiff: {c.plaintiff_name}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Column: Case Details & AI */}
                <div className="case-viewer">
                    {!activeCase ? (
                        <div className="empty-state card">
                            <div className="empty-icon">⚖️</div>
                            <h3>Select a case from your docket</h3>
                            <p>Review details and generate AI suggestions.</p>
                        </div>
                    ) : (
                        <>
                            <div className="case-details card">
                                <div className="details-header">
                                    <h3>{activeCase.title}</h3>
                                    <span className="status-badge">{activeCase.status}</span>
                                </div>
                                <div className="details-grid">
                                    <div className="detail-item">
                                        <label>Category</label>
                                        <div>{activeCase.category}</div>
                                    </div>
                                    <div className="detail-item">
                                        <label>Plaintiff</label>
                                        <div>{activeCase.plaintiff_name || 'Pending'}</div>
                                    </div>
                                    <div className="detail-item">
                                        <label>Defendant</label>
                                        <div>{activeCase.accused_name || 'Pending'}</div>
                                    </div>
                                    <div className="detail-item">
                                        <label>Case Register Date</label>
                                        <div>{new Date(activeCase.created_at).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                
                                <div className="case-narratives" style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="narrative-box plaintiff-side" style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                        <h4 style={{ marginTop: 0, color: '#0f172a' }}>Plaintiff's Claim</h4>
                                        <p style={{ fontSize: '0.95rem', color: '#475569', whiteSpace: 'pre-wrap', margin: 0 }}>{activeCase.description || 'No description provided.'}</p>
                                    </div>
                                    <div className="narrative-box accused-side" style={{ padding: '1rem', background: activeCase.accused_views ? '#f0fdf4' : '#fef2f2', borderRadius: '8px', border: activeCase.accused_views ? '1px solid #dcfce3' : '1px dashed #fca5a5' }}>
                                        <h4 style={{ marginTop: 0, color: activeCase.accused_views ? '#166534' : '#b91c1c' }}>Defendant's Response</h4>
                                        {activeCase.accused_views ? (
                                            <p style={{ fontSize: '0.95rem', color: '#166534', whiteSpace: 'pre-wrap', margin: 0 }}>{activeCase.accused_views}</p>
                                        ) : (
                                            <p style={{ fontSize: '0.9rem', color: '#ef4444', fontStyle: 'italic', margin: 0 }}>Awaiting defendant response...</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* AI Insight Dashboard Fragment */}
                            <div className="ai-dashboard card mt-4">
                                <div className="ai-header">
                                    <div className="ai-title">
                                        <span className="ai-sparkle">✨</span>
                                        <h3>Brain Core: AI Decision Suggestion</h3>
                                    </div>
                                    {!aiSuggestion && !isAnalyzing && (
                                        <button onClick={runAiAnalysis} className="primary-btn ai-btn">
                                            Generate AI Insight
                                        </button>
                                    )}
                                </div>

                                {isAnalyzing && (
                                    <div className="analyzing-state">
                                        <div className="spinner"></div>
                                        <p>Scanning precedents, parsing evidence, and calculating ruling probabilities...</p>
                                    </div>
                                )}

                                {aiSuggestion && (
                                    <div className="ai-results animate-slide-up">
                                        <div className="confidence-meter">
                                            <div className="meter-label">
                                                <span>Confidence Engine</span>
                                                <span className="percent">{aiSuggestion.confidence}%</span>
                                            </div>
                                            <div className="meter-bar">
                                                <div
                                                    className="meter-fill"
                                                    style={{ width: `${aiSuggestion.confidence}%`, backgroundColor: aiSuggestion.confidence > 90 ? '#00c853' : '#ff9100' }}
                                                ></div>
                                            </div>
                                        </div>

                                        <div className="suggestion-box">
                                            <h4>Suggested Verdict</h4>
                                            <div className="decision-text">{aiSuggestion.decision}</div>
                                        </div>

                                        <div className="reasoning-box">
                                            <h4>Algorithmic Reasoning</h4>
                                            <p>{aiSuggestion.reasoning}</p>
                                        </div>

                                        <div className="precedents-box">
                                            <h4>Referenced Target Precedents</h4>
                                            <ul>
                                                {aiSuggestion.precedents.map((p, idx) => (
                                                    <li key={idx} style={{ marginBottom: "0.8rem" }}>
                                                        <div><strong>📖 {p.title}</strong></div>
                                                        <div style={{ fontSize: "0.85rem", color: "#555", marginTop: "0.2rem", marginLeft: "1.5rem" }}>
                                                            {p.summary}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="ai-disclaimer">
                                            ⚠ This is a computational suggestion based on historical data patterns. The final ruling remains strictly the constitutional authority of the presiding Judge.
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
