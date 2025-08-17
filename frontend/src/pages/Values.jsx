import React from "react";

export default function Values() {
  return (
    <section className="py-10 bg-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
          Our Values
        </h2>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto text-base leading-relaxed">
          Our journey reflects growth and innovation, driven by a commitment to excellence and client satisfaction.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Value 1: Trust */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              🔒
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Trust</h3>
            <p className="text-gray-400 text-sm leading-tight">
              The foundation of every successful real estate transaction.
            </p>
          </div>
          {/* Value 2: Excellence */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              ⭐
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Excellence</h3>
            <p className="text-gray-400 text-sm leading-tight">
              Setting high standards in properties and services.
            </p>
          </div>
          {/* Value 3: Client-Centric */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              👥
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Client-Centric</h3>
            <p className="text-gray-400 text-sm leading-tight">
              Your needs drive our tailored solutions and support.
            </p>
          </div>
          {/* Value 4: Commitment */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              💼
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Our Commitment</h3>
            <p className="text-gray-400 text-sm leading-tight">
              Delivering top-tier service with professionalism.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}