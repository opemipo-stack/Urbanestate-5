import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { FaLock, FaEnvelope } from 'react-icons/fa';

export default function AdminSignin() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/signin-admin`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true
        }
      );

      const data = response.data;
      console.log("Signin response:", data); // Debug log
      
      if (data.success) {
        // Store both token formats for compatibility
        const tokenToStore = data.token || data.access_token;
        if (!tokenToStore) {
          throw new Error("No token received from server");
        }

        localStorage.setItem("adminToken", tokenToStore);
        localStorage.setItem("userRole", "admin");
        
        // Verify token is stored correctly
        const storedToken = localStorage.getItem("adminToken");
        console.log("Token stored successfully:", !!storedToken); // Debug log
        
        if (!storedToken) {
          throw new Error("Failed to store authentication token");
        }
        
        setLoading(false);
        toast.success("Login successful!");
        
        // Navigate immediately instead of setTimeout
        navigate("/admin-dashboard");
      } else {
        setLoading(false);
        throw new Error(data.message || "Login failed - No token received");
      }
    } catch (error) {
      setLoading(false);
      const errorMessage = error.response?.data?.message || error.message || "Something went wrong!";
      console.error("Login error:", error);
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen flex  bg-black items-center justify-center relative  p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-black opacity-[0.02] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/[0.02] via-transparent to-yellow-600/[0.02]" />

      {/* Main Content Container */}
      <div className="relative w-full max-w-md mx-auto">
        <div className="bg-[#1A1F2E] backdrop-blur-xl rounded-2xl overflow-hidden border border-yellow-500/20 p-6 md:p-8 shadow-xl">
          {/* Header Section */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-3">
              Admin<span className="text-yellow-400">Portal</span>
            </h1>
            <p className="text-gray-400">Access your administrative dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaEnvelope className="h-5 w-5 text-yellow-400" />
              </div>
              <input
                type="email"
                placeholder="Email"
                id="email"
                className="w-full pl-10 pr-3 py-3 bg-black/20 border border-yellow-500/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-transparent transition-all duration-300"
                onChange={handleChange}
                value={formData.email}
                required
              />
            </div>

            {/* Password Input */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="h-5 w-5 text-yellow-400" />
              </div>
              <input
                type="password"
                placeholder="Password"
                id="password"
                className="w-full pl-10 pr-3 py-3 bg-black/20 border border-yellow-500/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-transparent transition-all duration-300"
                onChange={handleChange}
                value={formData.password}
                required
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              disabled={loading}
              className={`w-full bg-gradient-to-r from-yellow-600 to-yellow-500 text-white py-3 px-4 rounded-xl font-medium hover:shadow-lg hover:shadow-yellow-500/25 transition-all duration-300 ${
                loading ? "cursor-not-allowed opacity-75" : ""
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing In...
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            <div className="text-center text-gray-400 text-sm">
              <p>Don't have an admin account?{" "}
                <Link to="/admin-signup" className="text-yellow-400 hover:text-yellow-300 transition-colors duration-300">
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer 
        position="top-right" 
        theme="dark"
        toastStyle={{
          backgroundColor: "#1A1F2E",
          color: "white",
          border: "1px solid rgba(234, 179, 8, 0.2)"
        }}
        progressStyle={{
          background: "linear-gradient(to right, #EAB308, #FCD34D)"
        }}
      />
    </div>
  );
}
