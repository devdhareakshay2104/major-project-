import React, { useState, useEffect } from "react";
import "boxicons/css/boxicons.min.css";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import Categories from "./Categories";
import Listings from "./Listings";
import BusinessForm from "./BusinessForm";
import Footer from "./Footer";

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
      const response = await fetch("http://localhost:5000/api/listings");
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
              <a href="/" style={{ marginRight: 15 }}>
                Home
              </a>
              <a href="/listings" style={{ marginRight: 15 }}>
                Listings
              </a>
              <a href="/favorites" style={{ marginRight: 15 }}>
                Favorites
              </a>
              <a href="/map" style={{ marginRight: 15 }}>
                Map View
              </a>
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
                        value="business_owner"
                        checked={selectedRole === "business_owner"}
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
            {user && user.role === "business_owner" && (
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

        {/* Main Content */}
        <main style={{ padding: "40px 20px", textAlign: "center" }}>
          <h1
            style={{ color: "red", fontSize: "36px", fontWeight: "bold" }}
          >
            Discover Local Businesses
          </h1>
          <p>
            Find gyms, cafes, general stores, medical centers, and more local
            services
          </p>
          {showBusinessForm && (
            <BusinessForm
              onCancel={() => setShowBusinessForm(false)}
              onSuccess={handleBusinessAdded}
            />
          )}

          {/* Search Bar */}
          <div
            style={{
              marginTop: "30px",
              display: "flex",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            <input
              type="text"
              placeholder="Search listings..."
              style={{
                padding: "10px",
                width: "300px",
                borderRadius: "5px",
                border: "1px solid #ddd",
              }}
            />
            <select
              style={{ padding: "10px", borderRadius: "5px" }}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="Gym">Gym</option>
              <option value="Cafe">Cafe</option>
              <option value="General Store">General Store</option>
              <option value="Medical">Medical</option>
              <option value="Staying">Staying</option>
              <option value="Restaurant">Restaurant</option>
            </select>
            <select
              style={{ padding: "10px", borderRadius: "5px" }}
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
            >
              <option value="">All Prices</option>
              <option value="0-100">0-100 ₹</option>
              <option value="101-500">101-500 ₹</option>
              <option value="501-1000">501-1000 ₹</option>
              <option value="1001-5000">1001-5000 ₹</option>
              <option value="5001-10000">5001-10000 ₹</option>
            </select>
            <button
              style={{
                padding: "10px 20px",
                borderRadius: "5px",
                border: "1px solid red",
                backgroundColor: "white",
                color: "red",
                cursor: "pointer",
              }}
            >
              Map View
            </button>
          </div>
        </main>

        {/* Categories section */}
        <Categories onSelect={setSelectedCategory} />

        {/* Listings filtered by category and price */}
        <Listings
          category={selectedCategory}
          priceRange={selectedPrice}
          listings={businessListings}
          currentUser={user}
          onDeleted={handleListingDeleted}
        />

        {/* Footer */}
        <Footer />
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;
