import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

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

const contentVariants = {
    hidden: { 
        opacity: 0, 
        y: 30,
        filter: "blur(5px)"
    },
    visible: { 
        opacity: 1, 
        y: 0,
        filter: "blur(0px)",
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 20,
            mass: 0.8,
            duration: 0.6
        }
    }
};

const buttonVariants = {
    hidden: { 
        opacity: 0, 
        y: 20,
        scale: 0.95
    },
    visible: { 
        opacity: 1, 
        y: 0,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 200,
            damping: 15,
            duration: 0.4
        }
    },
    hover: {
        scale: 1.05,
        y: -2,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 10,
            duration: 0.2
        }
    },
    tap: {
        scale: 0.95,
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 10,
            duration: 0.1
        }
    }
};

const patternVariants = {
    hidden: { 
        opacity: 0,
        scale: 0.95
    },
    visible: { 
        opacity: 0.4,
        scale: 1,
        transition: {
            duration: 1,
            ease: "easeOut"
        }
    }
};

const RealEstateJourneySection = () => (
    <section className="relative w-full py-16 sm:py-20 bg-black flex items-center justify-center overflow-hidden">
        {/* Geometric background */}
        <motion.div 
            className="absolute inset-0 pointer-events-none z-0"
            variants={patternVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
        >
            <svg width="100%" height="100%" viewBox="0 0 1920 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <g>
                    {/* Left pattern */}
                    <g>
                        {Array.from({ length: 8 }).map((_, row) =>
                            Array.from({ length: 8 }).map((_, col) => (
                                <motion.rect
                                    key={`l-${row}-${col}`}
                                    x={col * 40}
                                    y={row * 40 + 40}
                                    width="16"
                                    height="16"
                                    fill="#FFD700"
                                    opacity={0.1 + 0.03 * (row + col)}
                                    transform={`rotate(${(row + col) % 2 === 0 ? 10 : -10} ${col * 40} ${row * 40 + 40})`}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 0.1 + 0.03 * (row + col), scale: 1 }}
                                    transition={{
                                        delay: (row + col) * 0.05,
                                        duration: 0.5,
                                        ease: "easeOut"
                                    }}
                                />
                            ))
                        )}
                    </g>
                    {/* Right pattern */}
                    <g>
                        {Array.from({ length: 8 }).map((_, row) =>
                            Array.from({ length: 8 }).map((_, col) => (
                                <motion.rect
                                    key={`r-${row}-${col}`}
                                    x={1920 - col * 40 - 16}
                                    y={row * 40 + 40}
                                    width="16"
                                    height="16"
                                    fill="#FFD700"
                                    opacity={0.1 + 0.03 * (row + col)}
                                    transform={`rotate(${(row + col) % 2 === 0 ? -10 : 10} ${1920 - col * 40 - 16} ${row * 40 + 40})`}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 0.1 + 0.03 * (row + col), scale: 1 }}
                                    transition={{
                                        delay: (row + col) * 0.05,
                                        duration: 0.5,
                                        ease: "easeOut"
                                    }}
                                />
                            ))
                        )}
                    </g>
                </g>
            </svg>
        </motion.div>

        {/* Content */}
        <motion.div 
            className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
        >
            <motion.h2 
                className="text-3xl sm:text-4xl font-extrabold text-white mb-4 sm:mb-6 leading-tight text-left"
                variants={contentVariants}
            >
                Start Your Real Estate Journey Today
            </motion.h2>
            <motion.p 
                className="text-base sm:text-lg text-white/70 mb-6 sm:mb-8 leading-relaxed text-left max-w-xl"
                variants={contentVariants}
            >
                Your dream property awaits. Whether you're seeking a home, investment, or advice, Estatein guides you every step. Explore properties or contact our team for support.
            </motion.p>
            <motion.div
                variants={contentVariants}
            >
                <Link
                    to="/public-available-apartments"
                    className="inline-block px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-white text-base sm:text-lg font-semibold rounded-lg shadow-md hover:shadow-yellow-500/20 transition-all duration-300"
                >
                    <motion.span
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                    >
                        Explore Properties
                    </motion.span>
                </Link>
            </motion.div>
        </motion.div>
    </section>
);

export default RealEstateJourneySection;

// Add CSS for animations
<style jsx>{`
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .animate-fadeIn {
    animation: fadeIn 0.6s ease-out forwards;
  }
`}</style>