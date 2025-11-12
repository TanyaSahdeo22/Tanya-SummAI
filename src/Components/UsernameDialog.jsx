import React, { useState } from "react";
import "./UsernameDialog.css";

const UsernameDialog = ({ onSubmit }) => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name before continuing.");
      return;
    }
    onSubmit(name.trim());
  };

  return (
    <div className="username-overlay">
      <div className="username-dialog">
        <h2 className="username-title">👋 Welcome to BPMN Editor</h2>
        <p className="username-subtitle">Please enter your name to start collaborating</p>

        <form onSubmit={handleSubmit} className="username-form">
          <input
            className="username-input"
            placeholder="Your name..."
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            autoFocus
          />
          {error && <p className="username-error">{error}</p>}

          <button
            className={`username-button ${!name.trim() ? "disabled" : ""}`}
            type="submit"
            disabled={!name.trim()}
          >
            Continue →
          </button>
        </form>
      </div>
    </div>
  );
};

export default UsernameDialog;
