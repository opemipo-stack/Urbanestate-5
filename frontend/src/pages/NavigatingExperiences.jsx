import React from "react";

export default function NavigatingExperience() {
  return (
    <section className="py-12 bg-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-6">Navigating the UrbanEstate Experience</h2>
        <p className="text-gray-400 mb-8 max-w-2xl mx-auto text-base leading-relaxed">
          At UrbanEstate, we've designed a straightforward process to help you find and purchase your dream property with ease. Here's a step-by-step guide to how it all works.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 p-5 rounded-lg shadow-md text-center">
            <h3 className="text-xl font-semibold text-white">Step 01: Discover a World of Possibilities</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Your journey begins with exploring our carefully curated property listings. Use our intuitive search tools to filter properties based on your preferences, including location.
            </p>
          </div>
          <div className="bg-gray-900 p-5 rounded-lg shadow-md text-center">
            <h3 className="text-xl font-semibold text-white">Step 02: Narrowing Down Your Choices</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Once you've found properties that catch your eye, save them to your account or make a shortlist. This allows you to compare and revisit your favorites as you make your decision.
            </p>
          </div>
          <div className="bg-gray-900 p-5 rounded-lg shadow-md text-center">
            <h3 className="text-xl font-semibold text-white">Step 03: Personalized Guidance</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Have questions about a property or need more information? Our dedicated team of real estate experts is just a call or message away.
            </p>
          </div>
          <div className="bg-gray-900 p-5 rounded-lg shadow-md text-center">
            <h3 className="text-xl font-semibold text-white">Step 04: See It for Yourself</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Arrange viewings of the properties you're interested in. We'll coordinate with the property owners and accompany you to ensure you get a firsthand look at your potential new home.
            </p>
          </div>
          <div className="bg-gray-900 p-5 rounded-lg shadow-md text-center">
            <h3 className="text-xl font-semibold text-white">Step 05: Making Informed Decisions</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Before making an offer, our team will assist you with due diligence, including property inspections, legal checks, and market analysis. We want you to be fully informed.
            </p>
          </div>
          <div className="bg-gray-900 p-5 rounded-lg shadow-md text-center">
            <h3 className="text-xl font-semibold text-white">Step 06: Getting the Best Deal</h3>
            <p className="text-gray-400 mt-2 text-sm">
              We'll help you negotiate the best terms and prepare your offer. Our goal is to secure the property at the right price and on favorable terms.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}