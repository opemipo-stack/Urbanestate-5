import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaGoogle, FaApple, FaMicrosoft } from "react-icons/fa";

export default function UserAgentSignin() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [userType, setUserType] = useState("user"); // 'user' or 'agent'
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });

    // Password strength check
    if (e.target.id === "password") {
      const password = e.target.value;
      if (password.length < 8) {
        setPasswordStrength("Weak");
      } else if (password.length >= 8 && /[0-9]/.test(password) && /[!@#$%^&*]/.test(password)) {
        setPasswordStrength("Strong");
      } else {
        setPasswordStrength("Medium");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = userType === "user" 
        ? `${import.meta.env.VITE_BACKEND_URL}/api/auth/signin`
        : `${import.meta.env.VITE_BACKEND_URL}/api/auth/signin-agent`;

      const response = await fetch(endpoint, {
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

      if (userType === "user") {
        if (data.user && data.user.role) {
          localStorage.setItem('userRole', data.user.role);
        }
        toast.success("Sign In successful! Redirecting...");
        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      } else {
        // Agent sign in
        localStorage.setItem("agentToken", data.token);
        localStorage.setItem("agentId", data.agent.agentId);
        localStorage.setItem("userRole", "Agent");
        localStorage.setItem("currentUser", JSON.stringify(data.agent));
        toast.success("Sign In successful! Redirecting...");
        setTimeout(() => {
          navigate("/agent-dashboard");
        }, 1500);
      }
    } catch (error) {
      console.error("Sign In error:", error);
      setError(error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#030712] via-[#0F172A] to-[#1E293B] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 backdrop-blur-xl bg-[#0F1629]/40 p-8 rounded-2xl border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold bg-gradient-to-r from-[#D4AF37] to-[#F0B341] bg-clip-text text-transparent">
            Welcome Back
          </h2>
          <p className="mt-2 text-center text-sm text-[#9CA3AF]">
            Or{" "}
            <Link
              to={userType === "user" ? "/signup" : "/signup-agent"}
              className="font-medium text-[#D4AF37] hover:text-[#F0B341] transition-colors duration-300"
            >
              create a new account
            </Link>
          </p>
        </div>

        {/* User Type Toggle */}
        <div className="flex justify-center space-x-4 p-1 bg-[#1A2137]/60 rounded-xl">
          <button
            onClick={() => setUserType("user")}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-300 ${
              userType === "user"
                ? "bg-gradient-to-r from-[#D4AF37] to-[#F0B341] text-[#030712]"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            User
          </button>
          <button
            onClick={() => setUserType("agent")}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-300 ${
              userType === "agent"
                ? "bg-gradient-to-r from-[#D4AF37] to-[#F0B341] text-[#030712]"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            Agent
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="appearance-none relative block w-full px-4 py-3 bg-[#1A2137]/60 border border-white/5 placeholder-gray-500 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 focus:border-transparent transition-all duration-300"
                placeholder="Email address"
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="appearance-none relative block w-full px-4 py-3 bg-[#1A2137]/60 border border-white/5 placeholder-gray-500 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 focus:border-transparent transition-all duration-300"
                placeholder="Password"
              />
              {passwordStrength && (
                <p className={`mt-1 text-sm ${
                  passwordStrength === "Strong" ? "text-green-400" :
                  passwordStrength === "Medium" ? "text-yellow-400" :
                  "text-red-400"
                }`}>
                  Password Strength: {passwordStrength}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <Link
                to="/forgot-password"
                className="font-medium text-[#D4AF37] hover:text-[#F0B341] transition-colors duration-300"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-[#030712] bg-gradient-to-r from-[#D4AF37] to-[#F0B341] hover:from-[#F0B341] hover:to-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#D4AF37] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#0F1629] text-gray-400">OR</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              className="flex items-center justify-center px-4 py-2 border border-gray-700 rounded-xl text-gray-400 hover:bg-[#1A2137]/60 transition-all duration-300"
            >
              <FaGoogle className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="flex items-center justify-center px-4 py-2 border border-gray-700 rounded-xl text-gray-400 hover:bg-[#1A2137]/60 transition-all duration-300"
            >
              <FaApple className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="flex items-center justify-center px-4 py-2 border border-gray-700 rounded-xl text-gray-400 hover:bg-[#1A2137]/60 transition-all duration-300"
            >
              <FaMicrosoft className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
}
