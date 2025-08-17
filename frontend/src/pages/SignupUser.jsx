import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";

export default function SignupUser() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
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
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (!result.success) {
        setLoading(false);
        setError(result.message);
        toast.error(result.message || "Signup failed");
        return;
      }

      setLoading(false);
      setError(null);
      toast.success("Signup successful! Redirecting...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error) {
      setLoading(false);
      setError(error.message);
      toast.error(error.message || "Something went wrong!");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Username Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FaUser className="h-5 w-5 text-yellow-400" />
        </div>
        <input
          type="text"
          id="username"
          required
          placeholder="Username"
          className="w-full pl-10 pr-4 py-3 bg-yellow-50/10 border border-yellow-100/20 rounded-lg focus:outline-none focus:border-yellow-500 text-white placeholder-gray-400 transition-colors"
          value={formData.username}
          onChange={handleChange}
        />
      </div>

      {/* Email Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FaEnvelope className="h-5 w-5 text-yellow-400" />
        </div>
        <input
          type="email"
          id="email"
          required
          placeholder="Email address"
          className="w-full pl-10 pr-4 py-3 bg-yellow-50/10 border border-yellow-100/20 rounded-lg focus:outline-none focus:border-yellow-500 text-white placeholder-gray-400 transition-colors"
          value={formData.email}
          onChange={handleChange}
        />
      </div>

      {/* Password Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FaLock className="h-5 w-5 text-yellow-400" />
        </div>
        <input
          type="password"
          id="password"
          required
          placeholder="Password"
          className="w-full pl-10 pr-4 py-3 bg-yellow-50/10 border border-yellow-100/20 rounded-lg focus:outline-none focus:border-yellow-500 text-white placeholder-gray-400 transition-colors"
          value={formData.password}
          onChange={handleChange}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="text-yellow-400 text-sm bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg font-medium shadow-lg hover:from-yellow-400 hover:to-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating Account...
          </span>
        ) : (
          "Create Account"
        )}
      </button>

      {/* Sign In Link */}
      <div className="text-center text-gray-400">
        Already have an account?{" "}
        <Link to="/login" className="text-yellow-400 hover:text-yellow-300 font-medium transition-colors">
          Sign In
        </Link>
      </div>
    </form>
  );
}