import React from "react";

export default function ValuedClients() {
  return (
    <section className="py-10 bg-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
          Our Valued Clients
        </h2>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto text-base leading-relaxed">
          We proudly serve a diverse range of clients across industries. Meet some of the partners we've had the pleasure of working with.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Client 1 */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-white text-xs font-semibold">Logo</span>
            </div>
            <h3 className="text-xl font-semibold text-yellow-500 mt-4 mb-2">ABC Corporation</h3>
            <p className="text-gray-400 text-sm mb-1">Since 2019</p>
            <p className="text-gray-400 text-sm mb-1">Commercial Real Estate</p>
            <p className="text-gray-400 text-sm mb-1">Luxury Home Development</p>
            <p className="text-gray-400 text-sm mt-2 mb-1">What They Said 😊</p>
            <p className="text-gray-300 text-sm leading-tight">
              UrbanEstate's expertise in finding the perfect office space for our growth was invaluable. They truly get our needs.
            </p>
          </div>
          {/* Client 2 */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-white text-xs font-semibold">Logo</span>
            </div>
            <h3 className="text-xl font-semibold text-yellow-500 mt-4 mb-2">GreenTech Enterprises</h3>
            <p className="text-gray-400 text-sm mb-1">Since 2018</p>
            <p className="text-gray-400 text-sm mb-1">Commercial Real Estate</p>
            <p className="text-gray-400 text-sm mb-1">Retail Space</p>
            <p className="text-gray-400 text-sm mt-2 mb-1">What They Said 😊</p>
            <p className="text-gray-300 text-sm leading-tight">
              UrbanEstate's ability to find prime retail locations boosted our brand. A trusted partner in our success.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}