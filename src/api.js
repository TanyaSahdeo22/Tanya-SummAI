const API_BASE = "http://localhost:8000";

// load blank XML template
export async function loadBlankXml() {
  const response = await fetch("/bpmnBlank.xml");
  const xml = await response.text();
  return xml;
}

export async function listFiles() {
  const res = await fetch(`${API_BASE}/files`);
  return res.json();
}

export async function createFile(name, xml) {
  const res = await fetch(`${API_BASE}/files`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, xml }),
  });
  return res.json();
}

export async function getFile(id) {
  const res = await fetch(`${API_BASE}/files/${id}`);
  return res.json();
}

export async function saveFile(id, xml) {
  const res = await fetch(`${API_BASE}/files/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ xml }),
  });
  return res.json();
}

export function connectWS(fileId) {
  const wsURL = API_BASE.replace("http", "ws") + `/ws/${fileId}`;
  return new WebSocket(wsURL);
}
