import React, { useEffect, useRef, useState } from "react";
import BpmnModeler from "bpmn-js/lib/Modeler";
import { connectWS, getFile, saveFile } from "./api";
import UsernameDialog from "./Components/UsernameDialog";
import FileList from "./Components/FileList";
import LockOverlay from "./Components/LockOverlay";
import OnlineUsers from "./Components/OnlineUsers";
import "bpmn-js/dist/assets/diagram-js.css";
import "bpmn-js/dist/assets/bpmn-font/css/bpmn.css";
import "bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css";
import "bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css";

function App() {
  const [username, setUsername] = useState("");
  const [fileId, setFileId] = useState("");
  const [users, setUsers] = useState([]);
  const [lock, setLock] = useState(null);
  const [ws, setWS] = useState(null);
  // for tracking who’s focusing what
  const [focusMap, setFocusMap] = useState({});

  const modelerRef = useRef(null);
  const lastXML = useRef("");

  // open the file and initialize modeler
  const openFile = async (id) => {
    setFileId(id);
    const file = await getFile(id);

    if (!modelerRef.current) {
      modelerRef.current = new BpmnModeler({
        container: "#canvas",
        keyboard: { bindTo: document },
      });
    }

    try {
      modelerRef.current.get("overlays").clear();
      await modelerRef.current.importXML(file.xml || "");
      lastXML.current = file.xml || "";
      modelerRef.current.get("canvas").zoom("fit-viewport");
    } catch (e) {
      console.error("XML Import error:", e);
    }

    initWS(id);
  };

  // Initialized the WebSocket for collaboration
  const initWS = (id) => {
    if (ws) ws.close();
    const socket = connectWS(id);
    setWS(socket);

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "join", user: username }));
    };

    socket.onmessage = async (event) => {
      const msg = JSON.parse(event.data);

      switch (msg.type) {
        case "state":
          setUsers(msg.users ?? []);
          setLock(msg.lock ?? null);
          if (msg.focus) highlightFocus(msg.focus);
          break;

        case "xml":
          // another user who updated the BPMN diagram
          if (msg.by === username || !modelerRef.current) break;
          try {
            const canvas = modelerRef.current.get("canvas");
            modelerRef.current.clear();
            await modelerRef.current.importXML(msg.xml);
            lastXML.current = msg.xml;
            canvas.zoom("fit-viewport");
          } catch (err) {
            console.warn("Peer XML import failed:", err);
          }
          break;

        case "lock":
          setLock({ by: msg.by });
          break;

        case "unlock":
          setLock(null);
          break;

        case "lock-denied":
          alert(`File locked by ${msg.lock?.by || "someone else"}`);
          setLock(msg.lock);
          break;

        case "focus":
          setFocusMap((prev) => ({ ...prev, [msg.element]: msg.user }));
          highlightFocus({ ...focusMap, [msg.element]: msg.user });
          break;

        case "blur":
          setFocusMap((prev) => {
            const newMap = { ...prev };
            delete newMap[msg.element];
            highlightFocus(newMap);
            return newMap;
          });
          break;

        default:
          break;
      }
    };

    socket.onclose = () => setWS(null);
  };

  // broadcast XML for all users (shared or locked mode)
  useEffect(() => {
    if (!modelerRef.current) return;
    const eventBus = modelerRef.current.get("eventBus");

    const broadcastXML = async () => {
      if (lock && lock.by && lock.by !== username) return;

      try {
        const { xml } = await modelerRef.current.saveXML({ format: true });
        if (xml !== lastXML.current) {
          ws?.send(JSON.stringify({ type: "xml", user: username, xml }));
          lastXML.current = xml;
          await saveFile(fileId, xml);
        }
      } catch (err) {
        console.error("Broadcast XML failed:", err);
      }
    };

    [
      "commandStack.changed",
      "shape.move.end",
      "connection.create",
      "element.changed",
      "elements.changed",
    ].forEach((evt) => eventBus.on(evt, broadcastXML));

    return () => {
      [
        "commandStack.changed",
        "shape.move.end",
        "connection.create",
        "element.changed",
        "elements.changed",
      ].forEach((evt) => eventBus.off(evt, broadcastXML));
    };
  }, [lock, ws, username, fileId]);

  // track focus (selection markers)
  useEffect(() => {
    if (!modelerRef.current || !ws) return;
    const eventBus = modelerRef.current.get("eventBus");

    const onSelect = (e) => {
      const selected = e.newSelection?.[0];
      if (selected) {
        ws.send(
          JSON.stringify({
            type: "focus",
            user: username,
            element: selected.id,
          })
        );
      } else {
        ws.send(JSON.stringify({ type: "blur", user: username }));
      }
    };

    eventBus.on("selection.changed", onSelect);
    return () => eventBus.off("selection.changed", onSelect);
  }, [ws, username]);

  // highlight users’ focus safely
  const highlightFocus = (focus) => {
    if (!modelerRef.current) return;
    const overlays = modelerRef.current.get("overlays");
    const elementRegistry = modelerRef.current.get("elementRegistry");

    overlays.clear();

    Object.entries(focus).forEach(([elementId, by]) => {
      if (by === username) return;

      const element = elementRegistry.get(elementId);
      if (!element) return;

      const html = document.createElement("div");
      html.innerHTML = `🔒 <span style="font-size:12px;color:#111;">${by}</span>`;
      html.style.background = "rgba(255, 255, 0, 0.85)";
      html.style.padding = "2px 6px";
      html.style.borderRadius = "6px";
      html.style.fontSize = "11px";
      html.style.fontWeight = "500";
      html.style.pointerEvents = "none";

      try {
        overlays.add(element, {
          position: { top: -20, right: 0 },
          html,
        });
      } catch (err) {
        console.warn("Overlay add failed for element:", elementId);
      }
    });
  };

  // Lock/Unlock actions
  const requestLock = () =>
    ws?.send(JSON.stringify({ type: "lock", user: username }));

  const releaseLock = () =>
    ws?.send(JSON.stringify({ type: "unlock", user: username }));

  return (
    <div className="app">
      {username === "" && <UsernameDialog onSubmit={setUsername} />}

      <div className="topbar">
        <h3>BPMN Editor</h3>
        <span className="tag">User: {username}</span>
        <OnlineUsers users={users} />
      </div>

      <div className="layout">
        <FileList current={fileId} onOpen={openFile} />

        <div className="canvas-container">
          <div id="canvas"></div>

          {/* Lock overlay only if file is exclusively locked */}
          {lock?.by && lock.by !== username && (
            <LockOverlay lockedBy={lock.by} currentUser={username} />
          )}

          {/* Lock / Unlock controls */}
          {lock?.by === username ? (
            <button className="unlock-btn" onClick={releaseLock}>
              Release Lock
            </button>
          ) : (
            <button
              className="lock-btn"
              onClick={requestLock}
              disabled={!fileId}
            >
              Request Lock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
