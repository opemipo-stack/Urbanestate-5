import React, { useState } from "react";
import { FaUser, FaUserTie } from "react-icons/fa";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SignupUser from "./SignupUser";
import SignupAgent from "./SignupAgent";

export default function AuthPageSignup() {
  const [activeTab, setActiveTab] = useState("user");

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row items-center relative bg-cover bg-center p-4 sm:p-6 md:p-8"
      style={{ backgroundImage: `url('/images/family.jpg')` }}
    >
      {/* Gradient Overlay for Text Visibility */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-black/55 to-black/35 z-0"></div>

      {/* Left Text Overlay Section */}
      <div className="relative z-10 w-full lg:w-1/2 p-4 sm:p-6 md:p-8 lg:p-12 text-white flex items-center justify-center">
        <div className="max-w-sm sm:max-w-md space-y-4 sm:space-y-6 mt-8 sm:mt-10 lg:mt-12">
          <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight animate-fade-in tracking-wide text-shadow-lg">
              Urban Estate
              <span className="text-yellow-400 block mt-2 sm:mt-3 text-2xl sm:text-3xl font-semibold relative">
                Join the Urban Lifestyle
                <span className="absolute left-0 bottom-[-8px] w-12 sm:w-16 h-1 bg-yellow-400 rounded-full"></span>
              </span>
            </h1>
          </div>
        </div>
      </div>

      {/* Main Content Container - Positioned Below on Mobile, Right on Larger Screens */}
      <div className="relative z-10 w-full lg:w-1/2 flex justify-center lg:justify-end">
        <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg mx-4 sm:mx-6 md:mx-8 lg:mr-4 lg:md:mr-8">
          <div className="bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 p-4 sm:p-6 md:p-8 shadow-lg">
            {/* Mobile Brand - Only shown on mobile */}
            <div className="text-center mb-4 sm:mb-6 lg:hidden">
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 sm:mb-3">
                Urban<span className="text-yellow-400">Estate</span>
              </h1>
              <div className="flex justify-center items-center gap-2 sm:gap-3 text-white/70 text-xs sm:text-sm">
                <span>Modern design</span>
                <span className="w-1 h-1 rounded-full bg-yellow-400"></span>
                <span>Prime location</span>
                <span className="w-1 h-1 rounded-full bg-yellow-400"></span>
                <span>24/7 security</span>
              </div>
            </div>

            {/* Welcome Text */}
            <div className="mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-semibold text-white mb-1 sm:mb-2">Create Account</h2>
              <p className="text-white/70 text-sm sm:text-base">Join our community and start your journey</p>
            </div>

            {/* Tab Switcher */}
            <div className="flex p-1 bg-black/20 rounded-xl mb-4 sm:mb-6">
              <button
                className={`flex-1 py-2 sm:py-3 text-center rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base ${
                  activeTab === "user"
                    ? "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
                onClick={() => setActiveTab("user")}
              >
                <FaUser className="w-4 h-4" />
                <span className="font-medium">User Signup</span>
              </button>
              <button
                className={`flex-1 py-2 sm:py-3 text-center rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base ${
                  activeTab === "agent"
                    ? "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
                onClick={() => setActiveTab("agent")}
              >
                <FaUserTie className="w-4 h-4" />
                <span className="font-medium">Agent Signup</span>
              </button>
            </div>

            {/* Form Container */}
            <div className="bg-black/20 rounded-xl p-3 sm:p-4">
              {activeTab === "user" ? <SignupUser /> : <SignupAgent />}
            </div>
          </div>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </div>
  );
}