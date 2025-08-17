import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaLinkedinIn, FaTwitter, FaInstagram } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import { HiPaperAirplane } from 'react-icons/hi';

export default function Footer() {
    const [email, setEmail] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Newsletter subscription:', email);
        setEmail('');
    };

    return (
        <footer className="bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 sm:py-16">
                {/* Main Footer Content */}
                <div className="flex flex-col lg:flex-row gap-10 sm:gap-12 mb-10 sm:mb-12">
                    {/* Left Section - Logo and Email Subscription */}
                    <div className="flex-1 max-w-md animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                        <Link to="/homepage" className="flex items-center mb-5 sm:mb-6">
                            <div className="w-8 h-8 rounded-full bg-yellow-500 mr-3"></div>
                            <span className="text-xl sm:text-2xl font-bold text-white">UrbanEstate</span>
                        </Link>
                        <p className="text-white/70 text-base sm:text-lg leading-relaxed mb-6 sm:mb-8">
                            Discover your dream property with UrbanEstate. Subscribe for the latest updates and exclusive offers.
                        </p>
                        <form onSubmit={handleSubmit} className="max-w-sm">
                            <div className="flex items-center bg-gray-800/50 border border-white/10 rounded-lg p-2.5 sm:p-3 hover:border-yellow-500/30 transition-all duration-300">
                                <MdEmail className="w-5 h-5 text-yellow-500 mr-2" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter Your Email"
                                    className="flex-1 bg-transparent text-white placeholder-white/50 outline-none text-sm sm:text-base"
                                />
                                <button type="submit" className="p-2 text-yellow-500 hover:text-yellow-400 transition-colors duration-300">
                                    <HiPaperAirplane className="w-5 h-5 transform rotate-90" />
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right Section - Navigation Links */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8 flex-1">
                        {/* Home Column */}
                        <div className="animate-fadeIn" style={{ animationDelay: '0.3s' }}>
                            <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-5">Home</h3>
                            <ul className="space-y-2 sm:space-y-3">
                                <li><Link to="/homepage" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Home</Link></li>
                                <li><Link to="/search" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Search Properties</Link></li>
                                <li><Link to="/saved" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Saved Properties</Link></li>
                                <li><Link to="/profile" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Profile</Link></li>
                            </ul>
                        </div>

                        {/* About Us Column */}
                        <div className="animate-fadeIn" style={{ animationDelay: '0.4s' }}>
                            <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-5">About Us</h3>
                            <ul className="space-y-2 sm:space-y-3">
                                <li><Link to="/about" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">About Us</Link></li>
                                <li><Link to="/team" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Our Team</Link></li>
                                <li><Link to="/testimonials" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Testimonials</Link></li>
                                <li><Link to="/blog" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Blog</Link></li>
                            </ul>
                        </div>

                        {/* Properties Column */}
                        <div className="animate-fadeIn" style={{ animationDelay: '0.5s' }}>
                            <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-5">Properties</h3>
                            <ul className="space-y-2 sm:space-y-3">
                                <li><Link to="/properties" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Properties</Link></li>
                                <li><Link to="/featured" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Featured Listings</Link></li>
                                <li><Link to="/new" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">New Listings</Link></li>
                                <li><Link to="/map" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Property Map</Link></li>
                            </ul>
                        </div>

                        {/* Services & Contact Column */}
                        <div className="space-y-6 animate-fadeIn" style={{ animationDelay: '0.6s' }}>
                            <div>
                                <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-5">Services</h3>
                                <ul className="space-y-2 sm:space-y-3">
                                    <li><Link to="/services" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Services</Link></li>
                                    <li><Link to="/management" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Property Management</Link></li>
                                    <li><Link to="/admin-signin" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Admin</Link></li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-5">Contact Us</h3>
                                <ul className="space-y-2 sm:space-y-3">
                                    <li><Link to="/contact" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Contact Us</Link></li>
                                    <li><Link to="/support" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">Support</Link></li>
                                    <li><Link to="/faq" className="text-sm sm:text-base text-white/70 hover:text-yellow-500 transition-colors duration-300">FAQ</Link></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="border-t border-white/10 pt-6 sm:pt-8">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 animate-fadeIn" style={{ animationDelay: '0.7s' }}>
                        <div className="text-sm sm:text-base text-white/70">
                            © 2025 UrbanEstate. All Rights Reserved.
                        </div>
                        <div className="flex items-center space-x-4">
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                               className="text-white/70 hover:text-yellow-500 transition-colors duration-300">
                                <FaFacebookF className="w-5 h-5" />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                               className="text-white/70 hover:text-yellow-500 transition-colors duration-300">
                                <FaTwitter className="w-5 h-5" />
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
                               className="text-white/70 hover:text-yellow-500 transition-colors duration-300">
                                <FaLinkedinIn className="w-5 h-5" />
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                               className="text-white/70 hover:text-yellow-500 transition-colors duration-300">
                                <FaInstagram className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add CSS for animations */}
            <style jsx>{`
                @keyframes fadeIn {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.6s ease-out forwards;
                }
            `}</style>
        </footer>
    );
}