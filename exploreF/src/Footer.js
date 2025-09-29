import React from "react";
import { Link } from 'react-router-dom';

const footerStyles = {
  background: "#fff",
  padding: "40px 0 30px 0",
  color: "#9a9a9a",
  borderTop: "1px solid #eee",
  marginTop: "70px",
  width: "100%",
};

const sectionStyles = {
  flex: 1,
  minWidth: "220px",
  padding: "0 20px",
};

const logoStyles = {
  color: "red",
  fontWeight: "bold",
  fontSize: "22px",
  marginBottom: "10px",
};

const titleStyles = {
  color: "red",
  fontWeight: "bold",
  marginBottom: "10px",
};

const linksStyles = {
  lineHeight: "2.2",
};

const Footer = () => (
  <footer style={footerStyles}>
    <div style={{ display: "flex", justifyContent: "center", maxWidth: "1300px", margin: "auto", gap: "50px" }}>
      <div style={sectionStyles}>
        <div style={logoStyles}><i className="bx bx-home" style={{marginRight:"6px"}}/> HomeHeavens</div>
        <div style={linksStyles}>Your complete guide to discovering local businesses and services in your community.</div>
      </div>
      <div style={sectionStyles}>
        <div style={titleStyles}>Quick Links</div>
        <div style={linksStyles}><Link to="/">Home</Link></div>
        <div style={linksStyles}><Link to="/listings">Listings</Link></div>
        <div style={linksStyles}><Link to="/favorites">Favorites</Link></div>
        <div style={linksStyles}><Link to="/map">Map View</Link></div>
      </div>
      <div style={sectionStyles}>
        <div style={titleStyles}>Categories</div>
        <div style={linksStyles}>Gym</div>
        <div style={linksStyles}>Cafe</div>
        <div style={linksStyles}>Restaurant</div>
      </div>
      <div style={sectionStyles}>
        <div style={titleStyles}>For Business</div>
        <div style={linksStyles}><Link to="/list-business">List Your Business</Link></div>
        <div style={linksStyles}><Link to="/dashboard/business">Business Dashboard</Link></div>
      </div>
    </div>
    <div style={{ textAlign: "center", marginTop: "32px", color: "#bbb", fontSize: "16px" }}>
      © 2024 HomeHeavens. All rights reserved.
    </div>
  </footer>
);

export default Footer;
