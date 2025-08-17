import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaGoogle, FaEnvelope, FaLock } from "react-icons/fa";

function SigninUser() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error: ${response.status}`);
      }

      if (data.user && data.user.role) {
        localStorage.setItem("userRole", data.user.role);
        localStorage.setItem("currentUser", JSON.stringify(data.user));
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("userToken", data.access_token);

        window.dispatchEvent(new Event("userLoggedIn"));
      }

      toast.success("Sign In successful!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Sign In error:", error);
      setError(error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6  p-8">
      <div className="text-center space-y-3">
      <h2 className="text-2xl font-bold text-white">Welcome Back User</h2>
      </div>

    

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email address"
            className="w-full py-3 pl-10 pr-4 bg-black/30 border border-yellow-500/20 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400/30 transition-all duration-300 text-sm"
            required
          />
          <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-yellow-400 w-5 h-5" />
        </div>
        <div className="relative">
          <input
            id="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            className="w-full py-3 pl-10 pr-4 bg-black/30 border border-yellow-500/20 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400/30 transition-all duration-300 text-sm"
            required
          />
          <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-yellow-400 w-5 h-5" />
        </div>

        {error && <p className="text-yellow-400 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-xl transition-all duration-300 transform hover:scale-[1.02] focus:scale-[0.98] shadow-md hover:shadow-yellow-400/30 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="flex flex-col items-center gap-3 text-sm text-white/70">
        <Link to="/forgot-password" className="hover:text-yellow-300 transition-colors">
          Forgot your password?
        </Link>
        <p>
          Don't have an account?{' '}
          <Link to="/signup" className="text-yellow-400 hover:text-yellow-300 underline">
            Sign up
          </Link>
        </p>
      </div>

      <div className="space-y-4">
        <button className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-black/20 hover:bg-yellow-500/20 border border-yellow-500/20 rounded-xl text-white transition-all duration-300 group">
          <FaGoogle className="w-5 h-5 mr-3 text-yellow-400" />
          <span className="group-hover:text-yellow-300 transition-colors text-sm">Continue with Google</span>
        </button>
      </div>
    </div>
  );
}

export default SigninUser;