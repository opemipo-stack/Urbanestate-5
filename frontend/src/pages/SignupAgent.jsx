import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaFileUpload } from "react-icons/fa";

export default function SignupAgent() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [certificateFile, setCertificateFile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e) => {
    setCertificateFile(e.target.files[0]);
  };

  const uploadToCloudinary = async () => {
    const formData = new FormData();
    formData.append("file", certificateFile);
    formData.append("upload_preset", import.meta.env.VITE_UPLOAD_PRESET);
    formData.append("cloud_name", import.meta.env.VITE_CLOUD_NAME);

    try {
      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUD_NAME}/image/upload`,
        formData
      );
      return response.data.secure_url;
    } catch (error) {
      console.error("Cloudinary upload error: ", error);
      toast.error("Error uploading certificate to Cloudinary.");
      setError("Error uploading certificate.");
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!certificateFile) {
      setError("Please select a certificate file.");
      setLoading(false);
      return;
    }

    const certificateUrl = await uploadToCloudinary();
    if (!certificateUrl) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signup-agent`, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        agentCertificate: certificateUrl,
      });

      if (response.data.success) {
        toast.success("Signup successful! Redirecting to Sign In...");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setError(response.data.message);
        toast.error(response.data.message);
      }
    } catch (error) {
      setLoading(false);
      setError(error.message);
      toast.error("Signup failed, try again.");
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

      {/* Certificate Upload */}
      <div className="relative">
        <div className="flex items-center space-x-3 mb-2">
          <FaFileUpload className="h-5 w-5 text-yellow-400" />
          <span className="text-gray-400 text-sm">Agent Certificate</span>
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          required
          className="w-full px-4 py-3 bg-yellow-50/10 border border-yellow-100/20 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-yellow-500 file:text-white hover:file:bg-yellow-400 focus:outline-none cursor-pointer"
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
          "Create Agent Account"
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