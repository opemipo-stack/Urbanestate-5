import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaStar, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const testimonials = [
    {
        id: 1,
        name: 'Wade Warren',
        location: 'USA, California',
        rating: 5,
        review: 'Our experience with Estatein was outstanding. Their team\'s dedication and professionalism made finding our dream home a breeze. Highly recommended!',
        image: '/images/badge1.jpg'
    },
    {
        id: 2,
        name: 'Emelie Thomson',
        location: 'USA, Florida',
        rating: 5,
        review: 'Estatein provided us with top-notch service. They helped us sell our property quickly and at a great price. We couldn\'t be happier with the results.',
        image: '/images/badge.jpg'
    },
    {
        id: 3,
        name: 'John Mans',
        location: 'USA, Nevada',
        rating: 5,
        review: 'The Estatein team guided us through the entire buying process. Their knowledge and commitment to our needs were impressive. Thank you for your support!',
        image: '/images/badge1.jpg'
    }
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.3,
            delayChildren: 0.2,
            duration: 0.5
        }
    }
};

const headerVariants = {
    hidden: { 
        opacity: 0, 
        y: 50,
        scale: 0.9,
        filter: "blur(10px)"
    },
    visible: { 
        opacity: 1, 
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 15,
            mass: 1
        }
    }
};

const cardVariants = {
    hidden: { 
        opacity: 0, 
        y: 50,
        scale: 0.9,
        filter: "blur(10px)"
    },
    visible: { 
        opacity: 1, 
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 15,
            mass: 1
        }
    },
    hover: {
        scale: 1.03,
        y: -5,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 10,
            mass: 0.5
        }
    }
};

const starVariants = {
    hidden: { 
        opacity: 0, 
        scale: 0.5,
        rotate: -180
    },
    visible: (i) => ({
        opacity: 1,
        scale: 1,
        rotate: 0,
        transition: {
            delay: i * 0.1,
            type: "spring",
            stiffness: 200,
            damping: 10
        }
    })
};

const textVariants = {
    hidden: { 
        opacity: 0, 
        y: 20,
        filter: "blur(5px)"
    },
    visible: { 
        opacity: 1, 
        y: 0,
        filter: "blur(0px)",
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 15,
            mass: 1
        }
    }
};

const buttonVariants = {
    hidden: { 
        opacity: 0, 
        y: 20,
        scale: 0.9
    },
    visible: { 
        opacity: 1, 
        y: 0,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 200,
            damping: 10
        }
    },
    hover: {
        scale: 1.05,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 10
        }
    },
    tap: {
        scale: 0.95
    }
};

export default function WhatOurClient() {
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = 10;

    return (
        <section className="py-16 sm:py-20 bg-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
                {/* Header Section with Flex Container */}
                <motion.div 
                    className="flex flex-col sm:flex-row justify-between items-start mb-12 sm:mb-16"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                >
                    <div className="max-w-xl">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 sm:mb-4 leading-tight">
                            What Our Clients Say
                        </h2>
                        <p className="text-white/70 text-base sm:text-lg">
                            Hear from our valued clients about their success stories with Estatein and why they trust us for their real estate journey.
                        </p>
                    </div>
                    <a
                        href="/testimonials"
                        className="mt-6 sm:mt-0 px-5 py-2.5 bg-yellow-400 text-black rounded-lg hover:bg-yellow-300 transition-colors duration-300 text-sm sm:text-base font-medium shadow-md hover:shadow-yellow-400/20"
                    >
                        View All Testimonials
                    </a>
                </motion.div>

                {/* Testimonials Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 sm:mb-12">
                    {testimonials.map((testimonial) => (
                        <div
                            key={testimonial.id}
                            className="bg-black/50 rounded-xl p-6 hover:bg-black/70 transition-all duration-300 border border-white/10 hover:border-yellow-400/30 shadow-md hover:shadow-yellow-400/10 animate-slideIn"
                            style={{ animationDelay: `${testimonial.id * 0.1}s` }}
                        >
                            {/* Rating */}
                            <motion.div 
                                className="flex gap-1.5 mb-5"
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                            >
                                {[...Array(testimonial.rating)].map((_, i) => (
                                    <FaStar key={i} className="text-yellow-400 w-4 h-4" />
                                ))}
                            </motion.div>

                            {/* Review */}
                            <motion.p 
                                className="text-white/60 text-sm sm:text-base mb-6 leading-relaxed min-h-[120px]"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                {testimonial.review}
                            </motion.p>

                            {/* Client Info */}
                            <motion.div 
                                className="flex items-center gap-3 pt-4 border-t border-yellow-400/20"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <img
                                    src={testimonial.image}
                                    alt={testimonial.name}
                                    className="w-10 h-10 rounded-md object-cover"
                                />
                                <div>
                                    <h4 className="text-white font-semibold text-sm sm:text-base">
                                        {testimonial.name}
                                    </h4>
                                    <p className="text-white/60 text-xs sm:text-sm">
                                        {testimonial.location}
                                    </p>
                                </div>
                            </motion.div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <div className="flex justify-between items-center">
                    <div className="text-white/60 text-base sm:text-lg">
                        {String(currentPage).padStart(2, '0')} of {String(totalPages).padStart(2, '0')}
                    </div>
                    <div className="flex gap-2">
                        <motion.button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            className="p-2.5 rounded-lg bg-black/50 text-white hover:bg-yellow-400 hover:text-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-yellow-400/20"
                            disabled={currentPage === 1}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <FaChevronLeft className="w-4 h-4" />
                        </motion.button>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            className="p-2.5 rounded-lg bg-black/50 text-white hover:bg-yellow-400 hover:text-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-yellow-400/20"
                            disabled={currentPage === totalPages}
                        >
                            <FaChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Add CSS for animations */}
            <style jsx>{`
                @keyframes slideIn {
                    0% { opacity: 0; transform: translateX(-20px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                .animate-slideIn {
                    animation: slideIn 0.5s ease-out forwards;
                }
            `}</style>
        </section>
    );
}