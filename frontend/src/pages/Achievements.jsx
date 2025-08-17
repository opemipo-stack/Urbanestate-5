import React from "react";

export default function Achievements() {
  return (
    <section className="py-10 bg-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text ">
          Our Achievements
        </h2>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto text-base leading-relaxed">
          From humble beginnings to industry leaders, our journey reflects growth, passion, and excellence.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Achievement 1: Years of Excellence */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              🏆
            </div>
            <h3 className="text-xl font-semibold text-yellow-500 mb-2">3+ Years of Excellence</h3>
            <p className="text-gray-400 text-sm leading-tight">
              Over 3 years of industry expertise and knowledge.
            </p>
          </div>
          {/* Achievement 2: Happy Clients */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              😊
            </div>
            <h3 className="text-xl font-semibold text-yellow-500 mb-2">Happy Clients</h3>
            <p className="text-gray-400 text-sm leading-tight">
              Client satisfaction drives our passion and success.
            </p>
          </div>
          {/* Achievement 3: Industry Recognition */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              🎖️
            </div>
            <h3 className="text-xl font-semibold text-yellow-500 mb-2">Industry Recognition</h3>
            <p className="text-gray-400 text-sm leading-tight">
              Respected by peers with accolades for excellence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}