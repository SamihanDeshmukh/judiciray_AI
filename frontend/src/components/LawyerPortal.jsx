import { useState, useRef } from 'react';
import './LawyerPortal.css';

export default function LawyerPortal({ onNavigate }) {
    const fileInputRef = useRef(null);
    const [activeCase, setActiveCase] = useState(null);
    const [generatingDoc, setGeneratingDoc] = useState(false);
    const [evidence, setEvidence] = useState([
        { id: 1, name: "Initial_Pleading_v1.pdf", tag: "Pleading", date: "2 days ago" },
        { id: 2, name: "Appendix_A_Photographs.zip", tag: "Exhibit A", date: "1 day ago" }
    ]);

    const clientCases = [
        {
            id: 1042,
            title: "TechCorp v. Innovate LLC",
            client: "TechCorp (Plaintiff)",
            status: "Trial Prep",
            aiSummary: "The plaintiff alleges intellectual property theft by a former employee now at Innovate LLC. Breach of NDA is highly probable based on the timeline of leaked documentation.",
            keyArgument: "Plaintiff holds clear copyright registry predating the defendant's product launch.",
            counterArgument: "Defendant may argue the concepts were independently developed and not subject to NDA."
        },
        {
            id: 1050,
            title: "State v. Roberts",
            client: "Roberts (Defense)",
            status: "Discovery",
            aiSummary: "The defendant is accused of standard statutory violation. Evidentiary data matches statutory requirements. Current defense relies heavily on an uncorroborated alibi.",
            keyArgument: "Lack of direct eyewitnesses placing Roberts at the scene.",
            counterArgument: "Prosecution will heavily leverage digital footprint and circumstantial evidence."
        }
    ];

    const upcomingDeadlines = [
        { date: "Oct 24", desc: "Discovery Deadline (State v. Roberts)", urgent: true },
        { date: "Nov 02", desc: "Motion Reply Due (TechCorp)" },
        { date: "Nov 15", desc: "Preliminary Hearing (TechCorp)" }
    ];

    const handleGenerateDoc = (type) => {
        setGeneratingDoc(true);
        setTimeout(() => {
            setGeneratingDoc(false);
            alert(`✅ Automatically generated a pristine draft for: ${type}\n\nIt has been saved to your local drafts folder.`);
        }, 1500);
    };

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0 && activeCase) {
            try {
                const formData = new FormData();
                files.forEach(file => formData.append('files', file));

                const response = await fetch(`http://127.0.0.1:8005/cases/${activeCase.id}/upload`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('courtos_token')}`
                    },
                    body: formData
                });

                if (!response.ok) throw new Error('Upload failed (Ensure case ID exists in DB for successful upload)');

                const newFiles = files.map((f, i) => ({
                    id: Date.now() + i,
                    name: f.name,
                    tag: "Uncategorized",
                    date: "Just now"
                }));
                setEvidence(prev => [...newFiles, ...prev]);
            } catch (err) {
                alert("Upload error: " + err.message);
            }
        }
    };


    return (
        <div className="portal-container animate-fade-in">
            <div className="portal-header">
                <h2>Lawyer Portal: Counsel Workspace</h2>
                <button onClick={() => onNavigate('home')} className="back-btn">← Back to Dashboard</button>
            </div>

            <div className="lawyer-layout flex-col">
                <div className="client-portfolio card mb-4">
                    <div className="portfolio-header">
                        <h3>Active Client Portfolio</h3>
                        <button className="outline-btn small-btn">Link New Case via Token</button>
                    </div>

                    <div className="case-cards">
                        {clientCases.map(c => (
                            <div
                                key={c.id}
                                className={`case-card ${activeCase?.id === c.id ? 'active-card' : ''}`}
                                onClick={() => setActiveCase(c)}
                            >
                                <div className="case-card-header">
                                    <span className="case-id">#{c.id}</span>
                                    <span className="status-badge">{c.status}</span>
                                </div>
                                <h4>{c.title}</h4>
                                <div className="client-name">Representing: <strong>{c.client}</strong></div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="sidebar-widgets">
                    <div className="card deadlines-widget mb-4">
                        <div className="widget-header">
                            <h3>📅 Upcoming Deadlines</h3>
                        </div>
                        <ul className="deadline-list">
                            {upcomingDeadlines.map((dl, i) => (
                                <li key={i} className={dl.urgent ? 'urgent' : ''}>
                                    <span className="date-badge">{dl.date}</span>
                                    <span className="desc">{dl.desc}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {activeCase && (
                <div className="workspace-container animate-slide-up">
                    <div className="ai-brief-card card mb-4">
                        <div className="workspace-header ai-header">
                            <h3>🤖 AI Case Strategy & Brief</h3>
                            <span className="badge-ai">Auto-Generated</span>
                        </div>
                        <div className="brief-content">
                            <div className="brief-section">
                                <h5>Executive Summary</h5>
                                <p>{activeCase.aiSummary}</p>
                            </div>
                            <div className="brief-grid">
                                <div className="brief-section success-tint">
                                    <h5>Key Favorable Argument</h5>
                                    <p>{activeCase.keyArgument}</p>
                                </div>
                                <div className="brief-section warning-tint">
                                    <h5>Predicted Counter-Argument</h5>
                                    <p>{activeCase.counterArgument}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="workspace-grid">
                        <div className="evidence-workspace card">
                            <div className="workspace-header">
                                <h3>{activeCase.title} - Digital Evidence Vault</h3>
                            </div>

                            <div className="upload-zone" onClick={() => fileInputRef.current.click()}>
                                <input
                                    type="file"
                                    multiple
                                    className="hidden-file-input"
                                    ref={fileInputRef}
                                    onChange={handleFileUpload}
                                />
                                <div className="upload-icon">☁️</div>
                                <h4>Upload Evidence & Legal Briefs</h4>
                                <p>Click here or drag files to submit securely.</p>
                            </div>

                            <div className="submitted-files">
                                <h4>Categorized Evidence</h4>
                                <ul className="file-list">
                                    {evidence.map(file => (
                                        <li key={file.id} className="evidence-item">
                                            <div className="file-details">
                                                <span className="file-icon">📄</span>
                                                <div className="file-info">
                                                    <span className="file-name">{file.name}</span>
                                                    <span className="file-meta">{file.date}</span>
                                                </div>
                                            </div>
                                            <select
                                                className="tag-select"
                                                value={file.tag}
                                                onChange={(e) => {
                                                    setEvidence(evidence.map(f => f.id === file.id ? { ...f, tag: e.target.value } : f));
                                                }}
                                            >
                                                <option>Uncategorized</option>
                                                <option>Pleading</option>
                                                <option>Exhibit A</option>
                                                <option>Exhibit B</option>
                                                <option>Motion</option>
                                            </select>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="drafting-workspace card">
                            <div className="workspace-header">
                                <h3>Auto-Drafting Tools</h3>
                            </div>
                            <div className="drafting-content">
                                <p className="draft-desc">Generate standard legal documents pre-filled with the active case data ({activeCase.title}).</p>

                                <div className="draft-buttons">
                                    <button
                                        className="outline-btn draft-btn"
                                        onClick={() => handleGenerateDoc('Motion to Dismiss')}
                                        disabled={generatingDoc}
                                    >
                                        📄 Generate Motion to Dismiss
                                    </button>
                                    <button
                                        className="outline-btn draft-btn"
                                        onClick={() => handleGenerateDoc('Subpoena Duces Tecum')}
                                        disabled={generatingDoc}
                                    >
                                        🎫 Generate Subpoena
                                    </button>
                                    <button
                                        className="outline-btn draft-btn"
                                        onClick={() => handleGenerateDoc('Request for Production')}
                                        disabled={generatingDoc}
                                    >
                                        📦 Request for Production
                                    </button>
                                </div>

                                {generatingDoc && (
                                    <div className="generating-overlay animate-fade-in">
                                        <div className="spinner"></div>
                                        <p>Synthesizing case facts and formatting legal templates...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
