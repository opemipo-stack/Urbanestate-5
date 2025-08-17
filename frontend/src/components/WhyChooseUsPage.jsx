import React from 'react';
import { FaHome, FaUser, FaDollarSign, FaListAlt } from 'react-icons/fa';

export default function WhyChooseUsPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-black/80 via-black/90 to-yellow-900/20 py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Why Choose Us Section */}
                <section className="text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 animate-fadeIn">
                        Why Choose Us
                    </h2>
                    <p className="text-gray-400 text-base sm:text-lg mb-12 max-w-2xl mx-auto animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                        Discover the advantages of partnering with us for your real estate needs, offering exceptional service and tailored solutions.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="flex flex-col items-center p-6 bg-gradient-to-br from-black/60 via-black/50 to-yellow-900/20 backdrop-blur-md rounded-lg border border-yellow-400/20 hover:border-yellow-500/40 transition-all duration-300 animate-slideUp">
                            <FaHome className="text-yellow-400 text-3xl mb-4" />
                            <h3 className="text-lg font-semibold text-white mb-2">Find Your Future Home</h3>
                            <p className="text-gray-300 text-sm text-center">
                                We help you find a new home by offering a smart estate experience tailored to your preferences.
                            </p>
                        </div>

                        <div className="flex flex-col items-center p-6 bg-gradient-to-br from-black/60 via-black/50 to-yellow-900/20 backdrop-blur-md rounded-lg border border-yellow-400/20 hover:border-yellow-500/40 transition-all duration-300 animate-slideUp" style={{ animationDelay: '0.1s' }}>
                            <FaUser className="text-yellow-400 text-3xl mb-4" />
                            <h3 className="text-lg font-semibold text-white mb-2">Experienced Agents</h3>
                            <p className="text-gray-300 text-sm text-center">
                                Find an experienced agent who knows your market best to guide you every step of the way.
                            </p>
                        </div>

                        <div className="flex flex-col items-center p-6 bg-gradient-to-br from-black/60 via-black/50 to-yellow-900/20 backdrop-blur-md rounded-lg border border-yellow-400/20 hover:border-yellow-500/40 transition-all duration-300 animate-slideUp" style={{ animationDelay: '0.2s' }}>
                            <FaDollarSign className="text-yellow-400 text-3xl mb-4" />
                            <h3 className="text-lg font-semibold text-white mb-2">Buy or Rent Homes</h3>
                            <p className="text-gray-300 text-sm text-center">
                                Millions of houses and apartments in your favorite cities are just a click away.
                            </p>
                        </div>

                        <div className="flex flex-col items-center p-6 bg-gradient-to-br from-black/60 via-black/50 to-yellow-900/20 backdrop-blur-md rounded-lg border border-yellow-400/20 hover:border-yellow-500/40 transition-all duration-300 animate-slideUp" style={{ animationDelay: '0.3s' }}>
                            <FaListAlt className="text-yellow-400 text-3xl mb-4" />
                            <h3 className="text-lg font-semibold text-white mb-2">List Your Property</h3>
                            <p className="text-gray-300 text-sm text-center">
                                Sign up now and sell or rent your own properties with our easy-to-use platform.
                            </p>
                        </div>
                    </div>
                </section>
            </div>

            {/* Add CSS for animations */}
            <style jsx>{`
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                @keyframes fadeIn {
                    0% {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes slideUp {
                    0% {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.8s ease-out forwards;
                }
                .animate-slideUp {
                    animation: slideUp 0.6s ease-out forwards;
                }
            `}</style>
        </div>
    );
}