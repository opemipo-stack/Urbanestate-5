import React from "react";

export default function Team() {
  return (
    <section className="py-10 bg-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
          Meet the UrbanEstate Team
        </h2>
        <p className="text-gray-400 mb-8 max-w-xl mx-auto text-base leading-relaxed">
          Our success at UrbanEstate is driven by the dedication and expertise of our team. Discover the faces behind your real estate journey.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Team Member 1 */}
          <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 p-5 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1470&auto=format&fit=crop"
                alt="Max Mitchell"
                className="w-full h-full rounded-full object-cover border-4 border-transparent group-hover:border-yellow-500/50 transition-colors duration-300"
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Max Mitchell</h3>
            <p className="text-gray-400 text-sm mb-3">Founder</p>
            <button className="px-4 py-1.5 bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-semibold rounded-full text-sm hover:from-yellow-500 hover:to-yellow-300 transition-all duration-300 shadow-md hover:shadow-yellow-400/40">
              Say Hello 👋
            </button>
          </div>
          {/* Team Member 2 */}
          <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 p-5 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1470&auto=format&fit=crop"
                alt="Sarah Johnson"
                className="w-full h-full rounded-full object-cover border-4 border-transparent group-hover:border-yellow-500/50 transition-colors duration-300"
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Sarah Johnson</h3>
            <p className="text-gray-400 text-sm mb-3">Chief Real Estate Officer</p>
            <button className="px-4 py-1.5 bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-semibold rounded-full text-sm hover:from-yellow-500 hover:to-yellow-300 transition-all duration-300 shadow-md hover:shadow-yellow-400/40">
              Say Hello 👋
            </button>
          </div>
          {/* Team Member 3 */}
          <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 p-5 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1470&auto=format&fit=crop"
                alt="David Brown"
                className="w-full h-full rounded-full object-cover border-4 border-transparent group-hover:border-yellow-500/50 transition-colors duration-300"
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">David Brown</h3>
            <p className="text-gray-400 text-sm mb-3">Head of Property Management</p>
            <button className="px-4 py-1.5 bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-semibold rounded-full text-sm hover:from-yellow-500 hover:to-yellow-300 transition-all duration-300 shadow-md hover:shadow-yellow-400/40">
              Say Hello 👋
            </button>
          </div>
          {/* Team Member 4 */}
          <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 p-5 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1470&auto=format&fit=crop"
                alt="Michael Turner"
                className="w-full h-full rounded-full object-cover border-4 border-transparent group-hover:border-yellow-500/50 transition-colors duration-300"
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Michael Turner</h3>
            <p className="text-gray-400 text-sm mb-3">Legal Counsel</p>
            <button className="px-4 py-1.5 bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-semibold rounded-full text-sm hover:from-yellow-500 hover:to-yellow-300 transition-all duration-300 shadow-md hover:shadow-yellow-400/40">
              Say Hello 👋
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}