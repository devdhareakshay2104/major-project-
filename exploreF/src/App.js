import React, { useState, useEffect } from "react";
import "boxicons/css/boxicons.min.css";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { Routes, Route, Link } from 'react-router-dom';
import Categories from "./Categories";
import Listings from "./Listings";
import BusinessForm from "./BusinessForm";
import Footer from "./Footer";

// Import your page components (create these as separate files)
import Home from './Home';
import ListingDetails from './ListingDetails';
import Favorites from './Favorites';
import MapView from './MapView';
import Booking from './Booking';
import BusinessDashboard from './BusinessDashboard';
import UserDashboard from './UserDashboard';

const CLIENT_ID =
  "570926710527-sd96jvtas1a52e4vtvs85lf0abn3n6vl.apps.googleusercontent.com";

function App() {
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [showBusinessForm, setShowBusinessForm] = useState(false);
  const [googleToken, setGoogleToken] = useState(null);
  const [selectedRole, setSelectedRole] = useState("user");
  const [businessListings, setBusinessListings] = useState([]);

  const handleLoginSuccess = (credentialResponse) => {
    setGoogleToken(credentialResponse.credential);
  };

  const sendTokenToBackend = async () => {
    if (!googleToken) return;
    try {
      const response = await fetch("http://localhost:5000/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: googleToken, role: selectedRole }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("token", data.token);
        const userFromJwt = jwtDecode(data.token);
        setUser(userFromJwt);
        setGoogleToken(null);
        fetchListings();
      } else {
        alert(data.message || "Login failed");
      }
    } catch {
      alert("Login failed");
    }
  };

  const handleLoginError = () => {
    console.log("Login Failed");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  const fetchListings = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/businesses");
      if (response.ok) {
        const listings = await response.json();
        setBusinessListings(listings);
      }
    } catch (error) {
      console.error("Failed to fetch listings", error);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleBusinessAdded = () => {
    setShowBusinessForm(false);
    fetchListings();
  };

  const handleListingDeleted = (id) => {
    setBusinessListings((prevListings) =>
      prevListings.filter((listing) => listing._id !== id)
    );
  };

  return (
    <GoogleOAuthProvider clientId={CLIENT_ID}>
        <div style={{ fontFamily: "Arial, sans-serif" }}>
          {/* Header */}
          <header
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 20px",
              borderBottom: "1px solid #ddd",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <div
                style={{ fontWeight: "bold", fontSize: "24px", color: "red" }}
              >
                HomeHeavens
              </div>
              <nav>
                <Link to="/" style={{ marginRight: 15 }}>
                  Home
                </Link>
                <Link to="/listings" style={{ marginRight: 15 }}>
                  Listings
                </Link>
                <Link to="/favorites" style={{ marginRight: 15 }}>
                  Favorites
                </Link>
                <Link to="/map" style={{ marginRight: 15 }}>
                  Map View
                </Link>
              </nav>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {user ? (
                <>
                  <img
                    src={user.picture}
                    alt={user.name}
                    style={{ width: 30, borderRadius: "50%" }}
                  />
                  <span>{user.name}</span>
                  <button onClick={handleLogout} style={{ marginLeft: 10 }}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <GoogleLogin
                    onSuccess={handleLoginSuccess}
                    onError={handleLoginError}
                  />
                  {googleToken && (
                    <div style={{ marginLeft: 10 }}>
                      <label>
                        <input
                          type="radio"
                          name="role"
                          value="user"
                          checked={selectedRole === "user"}
                          onChange={(e) => setSelectedRole(e.target.value)}
                        />
                        User
                      </label>
                      <label style={{ marginLeft: 20 }}>
                        <input
                          type="radio"
                          name="role"
                          value="business-owner"
                          checked={selectedRole === "business-owner"}
                          onChange={(e) => setSelectedRole(e.target.value)}
                        />
                        Business Owner
                      </label>
                      <button style={{ marginLeft: 10 }} onClick={sendTokenToBackend}>
                        Continue
                      </button>
                    </div>
                  )}
                </>
              )}
              {user && user.role === "business-owner" && (
                <button
                  style={{
                    backgroundColor: "red",
                    color: "white",
                    padding: "8px 15px",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowBusinessForm(true)}
                >
                  List Business
                </button>
              )}
            </div>
          </header>

          {/* Routes */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={
              <Listings
                category={selectedCategory}
                priceRange={selectedPrice}
                listings={businessListings}
                currentUser={user}
                onDeleted={handleListingDeleted}
              />
            } />
            <Route path="/listings/:id" element={<ListingDetails user={user} />} />
            <Route path="/listings/:id/book" element={<Booking user={user} />} />
            <Route path="/favorites" element={<Favorites user={user} />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/dashboard/business" element={<BusinessDashboard />} />
            <Route path="/dashboard/user" element={<UserDashboard />} />
          </Routes>

          {/* Business Form Modal */}
          {showBusinessForm && (
            <BusinessForm
              onCancel={() => setShowBusinessForm(false)}
              onSuccess={handleBusinessAdded}
            />
          )}

          {/* Footer */}
          <Footer />
        </div>
    </GoogleOAuthProvider>
  );
}

export default App;
