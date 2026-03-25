import React, { useState } from "react";
import Caseform from "./Caseform";

const CitizenDashboard = () => {
  const [cases, setCases] = useState([]);

  // This function is sent to Caseform
  const handleNewCase = (caseData) => {
    setCases([...cases, caseData]);
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1>Citizen Judicial Portal</h1>

      <Caseform onCaseSubmit={handleNewCase} />

      <h2 style={{ marginTop: "40px" }}>Your Filed Cases</h2>

      {cases.length === 0 ? (
        <p>No cases filed yet.</p>
      ) : (
        <ul>
          {cases.map((c) => (
            <li key={c.caseId}>
              <strong>ID:</strong> {c.caseId} | <strong>Title:</strong> {c.caseTitle}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CitizenDashboard;
