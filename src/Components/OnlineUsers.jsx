import React from "react";

const colors = [
  "#ef4444",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#84cc16",
  "#06b6d4",
];

const OnlineUsers = ({ users = [] }) => {
  return (
    <div className="online-users">
      {users.map((u, i) => (
        <span
          key={u}
          title={u}
          style={{
            background: colors[i % colors.length],
            color: "white",
            padding: "4px 8px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: 500,
          }}
        >
          {u}
        </span>
      ))}
    </div>
  );
};

export default OnlineUsers;
