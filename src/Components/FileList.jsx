import React, { useEffect, useState } from "react";
import { listFiles, createFile } from "../api";

/**
 * Sidebar component that lists all BPMN files and allows creating new ones.
 */
const FileList = ({ current, onOpen }) => {
  const [files, setFiles] = useState([]);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    const result = await listFiles();
    setFiles(result || []);
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const res = await createFile(newName.trim(), "");
    if (res.ok) {
      setNewName("");
      loadFiles();
    } else {
      alert(res.error || "File already exists.");
    }
  };

  return (
    <div className="sidebar">
      <div className="create-file">
        <input
          className="input"
          placeholder="New file name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button className="button" onClick={handleCreate}>
          + Create File
        </button>
      </div>

      {files.map((f) => (
        <div
          key={f}
          className="file-item"
          style={{
            background: f === current ? "#eef2ff" : "#fff",
            borderColor: f === current ? "#4f46e5" : "#ddd",
          }}
          onClick={() => onOpen(f)}
        >
          <span>{f}</span>
          {f === current ? <span style={{ color: "#4f46e5" }}>●</span> : null}
        </div>
      ))}
    </div>
  );
};

export default FileList;
