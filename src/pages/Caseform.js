import React, { useState } from "react";
import "./Caseform.css";

const Caseform = ({ onCaseSubmit }) => {
  const [formData, setFormData] = useState({
    citizenName: "",
    email: "",
    phone: "",
    aadhaar: "",
    caseTitle: "",
    caseType: "",
    description: "",
    incidentDate: "",
    location: ""
  });

  const [evidence, setEvidence] = useState(null);
  const [message, setMessage] = useState("");

  // Generate Random Case ID
  const generateCaseId = () => {
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return "CASE-" + random;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setEvidence(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const caseId = generateCaseId();

    const caseData = {
      ...formData,
      caseId,
      evidenceName: evidence ? evidence.name : "No file"
    };

    // Send data to CitizenDashboard
    if (onCaseSubmit) {
      onCaseSubmit(caseData);
    }

    setMessage(`✅ Case Filed Successfully! Your Case ID: ${caseId}`);

    // Reset form
    setFormData({
      citizenName: "",
      email: "",
      phone: "",
      aadhaar: "",
      caseTitle: "",
      caseType: "",
      description: "",
      incidentDate: "",
      location: ""
    });
    setEvidence(null);
  };

  return (
    <div className="caseform-wrapper">
      <div className="caseform-container">
        <h2>File a Legal Case</h2>

        {message && <p>{message}</p>}

        <form onSubmit={handleSubmit}>
          <h3>Citizen Details</h3>

          <input type="text" name="citizenName" placeholder="Full Name" value={formData.citizenName} onChange={handleChange} required />
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
          <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
          <input type="text" name="aadhaar" placeholder="Aadhaar Number" value={formData.aadhaar} onChange={handleChange} required />

          <h3>Case Details</h3>

          <input type="text" name="caseTitle" placeholder="Case Title" value={formData.caseTitle} onChange={handleChange} required />

          <select name="caseType" value={formData.caseType} onChange={handleChange} required>
            <option value="">Select Case Type</option>
            <option>Theft</option>
            <option>Fraud</option>
            <option>Assault</option>
            <option>Cyber Crime</option>
            <option>Property Dispute</option>
          </select>

          <textarea name="description" placeholder="Describe the incident in full detail..." value={formData.description} onChange={handleChange} required />

          <input type="date" name="incidentDate" value={formData.incidentDate} onChange={handleChange} required />
          <input type="text" name="location" placeholder="Incident Location" value={formData.location} onChange={handleChange} required />

          <h3 className="evidence-heading">Evidence</h3>
          <input type="file" onChange={handleFileChange} />

          <button type="submit" className="submit-btn">Submit Case</button>
        </form>
      </div>
    </div>
  );
};

export default Caseform;
