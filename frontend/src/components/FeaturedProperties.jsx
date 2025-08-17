import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaBed, FaBath, FaMapMarkerAlt, FaTags } from 'react-icons/fa';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function FeaturedProperties() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const containerRef = useRef(null);
    const scrollIntervalRef = useRef(null);
    const { scrollYProgress } = useScroll();

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
                delayChildren: 0.3
            }
        }
    };

    const cardVariants = {
        hidden: { 
            opacity: 0, 
            x: -50,
            scale: 0.9
        },
        visible: { 
            opacity: 1, 
            x: 0,
            scale: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 10
            }
        },
        hover: {
            scale: 1.02,
            transition: {
                type: "spring",
                stiffness: 400,
                damping: 10
            }
        }
    };

    const imageVariants = {
        hidden: { scale: 1.2, opacity: 0 },
        visible: { 
            scale: 1, 
            opacity: 1,
            transition: {
                duration: 0.6,
                ease: "easeOut"
            }
        },
        hover: {
            scale: 1.1,
            transition: {
                duration: 0.4,
                ease: "easeOut"
            }
        }
    };

    const titleVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: {
                duration: 0.4,
                ease: "easeOut"
            }
        }
    };

    useEffect(() => {
        fetchListings();
    }, []);

    // Auto-scroll effect
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scroll = () => {
            if (container.scrollLeft >= (container.scrollWidth - container.clientWidth)) {
                container.scrollLeft = 0;
            } else {
                container.scrollLeft += 1;
            }
        };

        scrollIntervalRef.current = setInterval(scroll, 10);

        return () => {
            if (scrollIntervalRef.current) {
                clearInterval(scrollIntervalRef.current);
            }
        };
    }, [listings]); // Re-run when listings change

    const fetchListings = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch('/api/listing/featured?limit=6');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setListings(data);

        } catch (error) {
            console.error('Error fetching listings:', error);
            setError(error.message || 'Failed to fetch listings. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartX(e.pageX - containerRef.current.offsetLeft);
        setScrollLeft(containerRef.current.scrollLeft);
        if (scrollIntervalRef.current) {
            clearInterval(scrollIntervalRef.current);
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        // Restart auto-scroll
        const container = containerRef.current;
        if (!container) return;

        const scroll = () => {
            if (container.scrollLeft >= (container.scrollWidth - container.clientWidth)) {
                container.scrollLeft = 0;
            } else {
                container.scrollLeft += 1;
            }
        };

        scrollIntervalRef.current = setInterval(scroll, 10);
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        containerRef.current.scrollLeft = scrollLeft - walk;
    };

    // Handle mouse leave
    const handleMouseLeave = () => {
        if (isDragging) {
            setIsDragging(false);
            handleMouseUp();
        }
    };

    if (loading) {
        return (
            <motion.div 
                className="py-12 sm:py-14 bg-black"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border border-white/10">
                    <div className="flex items-center justify-center space-x-4">
                        <div className="w-10 h-10 rounded-full border-4 border-yellow-400/20 border-t-yellow-400 animate-spin" />
                        <span className="text-white/70 text-base sm:text-lg font-medium">Loading...</span>
                    </div>
                </div>
            </motion.div>
        );
    }

    if (error) {
        return (
            <motion.div 
                className="py-12 sm:py-14 bg-black"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border border-white/10">
                    <div className="text-center">
                        <div className="inline-flex items-center px-4 py-2 bg-red-500/10 rounded-lg border border-red-500/20 mb-4">
                            <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-red-500 text-base sm:text-lg font-medium">{error}</span>
                        </div>
                        <button
                            onClick={fetchListings}
                            className="text-yellow-400 hover:text-yellow-300 text-base sm:text-lg font-medium transition-colors duration-200 underline hover:no-underline"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div 
            className="py-12 sm:py-16 relative bg-gradient-to-br from-black via-black/90 to-yellow-900/10"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8  relative">
                {/* Section Header */}
                <motion.div 
                    className="text-left max-w-2xl mb-10 sm:mb-12"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 sm:mb-4 leading-tight">
                        Featured Properties
                    </h2>
                    <p className="text-white/70 text-lg sm:text-xl leading-relaxed">
                        Explore our curated selection of premium properties.
                    </p>
                </motion.div>

                {/* Scrolling Container */}
                <motion.div
                    ref={containerRef}
                    className="overflow-x-auto hide-scrollbar"
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    style={{
                        cursor: isDragging ? 'grabbing' : 'grab',
                        WebkitOverflowScrolling: 'touch',
                        scrollBehavior: isDragging ? 'auto' : 'smooth'
                    }}
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                >
                    <div className="inline-flex gap-6 py-6">
                        {/* Properties Cards */}
                        {[...listings, ...listings].map((listing, index) => (
                            <motion.div
                                key={`${listing._id}-${index}`}
                                className="w-[280px] sm:w-[320px] flex-none bg-gradient-to-br from-black/80 via-black/70 to-yellow-900/20 backdrop-blur-md rounded-2xl overflow-hidden border border-yellow-400/20 hover:border-yellow-500/40 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-500"
                                variants={cardVariants}
                                whileHover="hover"
                            >
                                <motion.div 
                                    className="relative h-[160px] sm:h-[180px] overflow-hidden"
                                    variants={imageVariants}
                                >
                                    <img
                                        src={listing.images?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80'}
                                        alt={listing.name || 'Apartment'}
                                        className="w-full h-full object-cover"
                                    />
                                    <motion.div 
                                        className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-yellow-400/30"
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        <span className="text-white text-sm font-semibold">₦{listing.regularPrice?.toLocaleString()}</span>
                                    </motion.div>
                                    <motion.div 
                                        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent opacity-0 hover:opacity-70 transition-opacity duration-500"
                                        whileHover={{ opacity: 0.7 }}
                                    />
                                </motion.div>

                                <motion.div 
                                    className="p-4"
                                    variants={titleVariants}
                                >
                                    <motion.div 
                                        className="flex items-center gap-2 mb-2"
                                        initial={{ opacity: 0, x: -20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        <div className="w-6 h-6 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                                            <FaMapMarkerAlt className="text-yellow-400 w-3 h-3" />
                                        </div>
                                        <span className="text-gray-300 text-xs truncate">{listing.address}</span>
                                    </motion.div>

                                    <motion.h3 
                                        className="text-lg font-semibold text-white mb-1 hover:text-yellow-400 transition-colors duration-300"
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 }}
                                    >
                                        {listing.name}
                                    </motion.h3>

                                    <motion.p 
                                        className="text-gray-400 text-xs line-clamp-2 mb-3"
                                        initial={{ opacity: 0 }}
                                        whileInView={{ opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                    >
                                        {listing.description}
                                    </motion.p>

                                    <motion.div 
                                        className="flex flex-wrap gap-2 mb-4"
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.6 }}
                                    >
                                        <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-2.5 py-1 border border-yellow-400/20 hover:bg-yellow-400/20 transition-all duration-300">
                                            <FaBed className="text-yellow-400 w-3 h-3" />
                                            <span className="text-gray-300 text-xs">{listing.bedrooms} Beds</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-2.5 py-1 border border-yellow-400/20 hover:bg-yellow-400/20 transition-all duration-300">
                                            <FaBath className="text-yellow-400 w-3 h-3" />
                                            <span className="text-gray-300 text-xs">{listing.bathrooms} Baths</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-2.5 py-1 border border-yellow-400/20 hover:bg-yellow-400/20 transition-all duration-300">
                                            <FaTags className="text-yellow-400 w-3 h-3" />
                                            <span className="text-gray-300 text-xs">{listing.category}</span>
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.7 }}
                                    >
                                        <Link
                                            to={`/listing/${listing._id}`}
                                            className="block w-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-md hover:shadow-yellow-500/30"
                                        >
                                            View Details
                                        </Link>
                                    </motion.div>
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

        </div>

            {/* Add CSS for animations and scrollbar hiding */}
            <style jsx>{`
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </motion.div>
    );
}