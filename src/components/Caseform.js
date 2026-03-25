import React, { useState } from "react";
import "./Caseform.css";

const Caseform = () => {
  const [formData, setFormData] = useState({
    citizenName: "",
    email: "",
    phone: "",
    aadhaar: "",
    caseTitle: "",
    caseType: "",
    description: "",
    incidentDate: "",
    location: "",
  });

  const [evidence, setEvidence] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setEvidence(e.target.files[0]);
  };

  const generateCaseId = () => {
    return "CASE-" + Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newCase = {
      caseId: generateCaseId(),
      ...formData,
      evidenceName: evidence ? evidence.name : "No file uploaded",
    };

    try {
      const response = await fetch("http://localhost:8080/api/cases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newCase)
      });

      if (!response.ok) {
        throw new Error("Failed to submit case");
      }

      const data = await response.json();
      console.log("Case created:", data);

      alert("Case Submitted Successfully!");

      // Reset form after success
      setFormData({
        citizenName: "",
        email: "",
        phone: "",
        aadhaar: "",
        caseTitle: "",
        caseType: "",
        description: "",
        incidentDate: "",
        location: "",
      });

      setEvidence(null);

    } catch (error) {
      console.error("Error:", error);
      alert("Error submitting case. Please check backend connection.");
    }
  };

  return (
    <div className="case-container">
      <h2 className="main-heading">Citizen Case Submission Portal</h2>

      <form onSubmit={handleSubmit} className="case-form">

        <h3 className="section-title">Citizen Details</h3>

        <input
          name="citizenName"
          placeholder="Full Name"
          value={formData.citizenName}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <input
          name="aadhaar"
          placeholder="Aadhaar Number"
          value={formData.aadhaar}
          onChange={handleChange}
          required
        />

        <h3 className="section-title">Case Details</h3>

        <input
          name="caseTitle"
          placeholder="Case Title"
          value={formData.caseTitle}
          onChange={handleChange}
          required
        />

        <select
          name="caseType"
          value={formData.caseType}
          onChange={handleChange}
          required
        >
          <option value="">Select Case Type</option>
          <option>Theft</option>
          <option>Fraud</option>
          <option>Cyber Crime</option>
          <option>Property Dispute</option>
        </select>

        <textarea
          name="description"
          placeholder="Describe the incident in full detail..."
          value={formData.description}
          onChange={handleChange}
          required
          className="incident-box"
        />

        <input
          type="date"
          name="incidentDate"
          value={formData.incidentDate}
          onChange={handleChange}
          required
        />

        <input
          name="location"
          placeholder="Incident Location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <h3 className="evidence-heading">Evidence</h3>

        <input
          type="file"
          onChange={handleFileChange}
          className="file-input"
        />

        <button type="submit" className="submit-btn">
          SUBMIT CASE
        </button>

      </form>
    </div>
  );
};

export default Caseform;