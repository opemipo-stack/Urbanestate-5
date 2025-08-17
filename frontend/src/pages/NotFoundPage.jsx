import React from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import Footer from "../components/Footer";

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-sm max-md:px-4 py-20 relative bg-gray-900 bg-opacity-90 overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.05)_0%,_rgba(0,0,0,0.8)_70%)] z-0"></div>

      <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-8">
        {/* Title with animation */}
        <h1 className="text-5xl md:text-7xl font-extrabold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent animate-fade-in-down">
          404 Not Found
        </h1>

        {/* Decorative Line with Animation */}
        <div className="h-1 w-96 md:w-[28rem] rounded-lg bg-gradient-to-r from-gray-600 to-gray-800 transform animate-pulse-slow"></div>

        {/* Message with Animation */}
        <p className="text-lg md:text-2xl text-gray-300 max-w-xl leading-relaxed animate-fade-in-up">
          Oops! The page you’re looking for doesn’t exist or has been moved. Let’s
          get you back on track!
        </p>

        {/* Back to Home Button with Hover Effect and Animation */}
        <Link
          to="/"
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-8 py-3 rounded-full shadow-lg hover:shadow-xl hover:from-yellow-400 hover:to-yellow-500 transition-all duration-300 transform hover:scale-105 animate-fade-in"
        >
          Back to Home
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="stroke-current"
          >
            <path
              d="M4.583 11h12.833m0 0L11 4.584M17.416 11 11 17.417"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default NotFoundPage;