import React from "react";
import Achievements from "./Achievements";
import Values from "./Values";
import ValuedClients from "./ValuedClients";
import Team from "./Team";
import NavigatingExperience from "./NavigatingExperiences";
import Footer from "../components/Footer";

export default function About() {
  return (
    <section className="py-10 bg-black max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Journey Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text ">
          Our Journey
        </h2>
        <p className="text-gray-400 mb-6 max-w-xl mx-auto text-base leading-relaxed">
          From a small team with big dreams, we've grown into a trusted real estate platform, forging partnerships and serving countless clients.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Stat 1: Happy Customers */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              😊
            </div>
            <h3 className="text-2xl font-semibold text-yellow-500 mb-2">200+</h3>
            <p className="text-gray-400 text-sm">Happy Customers</p>
          </div>
          {/* Stat 2: Properties for Clients */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              🏡
            </div>
            <h3 className="text-2xl font-semibold text-yellow-500 mb-2">10K+</h3>
            <p className="text-gray-400 text-sm">Properties For Clients</p>
          </div>
          {/* Stat 3: Years of Experience */}
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-all duration-300 group">
            <div className="w-12 h-12 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              📅
            </div>
            <h3 className="text-2xl font-semibold text-yellow-500 mb-2">16+</h3>
            <p className="text-gray-400 text-sm">Years of Experience</p>
          </div>
        </div>
      </div>
      {/* Imported Components */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <Achievements />
        <Values />
        <ValuedClients />
        <Team />
        <NavigatingExperience />
        <Footer />
      </div>
    </section>
  );
}