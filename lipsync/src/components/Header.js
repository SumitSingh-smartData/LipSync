import React from "react";

const Header = () => {
  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: "#718096",
        padding: "1rem",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <h1 style={{ color: "#f7fafc", margin: 0, textAlign:"center"}}>LipSync</h1>
      <div
        style={{
          width: "2px",
          height: "24px",
          backgroundColor: "#4a5568",
          marginLeft: "12px",
        }}
      />
    </header>
  );
};

export default Header;
