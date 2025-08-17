import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const cities = [
    {
        id: 1,
        name: 'Abuja',
        propertyCount: 8,
        image: '/images/abuja.png',
        className: 'col-span-2 row-span-1'
    },
    {
        id: 2,
        name: 'Kwara',
        propertyCount: 2,
        image: '/images/kwara.jpg',
        className: 'col-span-1 row-span-1'
    },
    {
        id: 3,
        name: 'Kano',
        propertyCount: 1,
        image: '/images/kano.jpg',
        className: 'col-span-1 row-span-1'
    },
    {
        id: 4,
        name: 'Port Harcourt',
        propertyCount: 6,
        image: '/images/potharcourt.png',
        className: 'col-span-1 row-span-1'
    },
    {
        id: 5,
        name: 'Delta',
        propertyCount: 3,
        image: '/images/delta.png',
        className: 'col-span-1 row-span-1'
    },
    {
        id: 6,
        name: 'Ibadan',
        propertyCount: 2,
        image: '/images/ibadan.png',
        className: 'col-span-2 row-span-1'
    }
];

// Animation variants with adjusted timing
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15, // Faster stagger
            delayChildren: 0.2    // Shorter initial delay
        }
    }
};

const headerVariants = {
    hidden: { 
        opacity: 0, 
        y: 30,  // Reduced distance
        filter: "blur(5px)"  // Reduced blur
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

const cardVariants = {
    hidden: { 
        opacity: 0, 
        y: 30,  // Reduced distance
        scale: 0.98,  // Less scale reduction
        filter: "blur(5px)"  // Reduced blur
    },
    visible: { 
        opacity: 1, 
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: {
            type: "spring",
            stiffness: 100,
            damping: 20,
            mass: 0.8,
            duration: 0.6
        }
    },
    hover: {
        scale: 1.02,
        transition: {
            type: "spring",
            stiffness: 300,
            damping: 15,
            mass: 0.5,
            duration: 0.3
        }
    }
};

export default function FindProperties() {
    return (
        <div className="py-20 sm:py-24 bg-black">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
                {/* Section Header */}
                <motion.div 
                    className="text-center mb-14 sm:mb-16"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                >
                    <motion.h2 
                        className="text-4xl sm:text-5xl font-extrabold text-white mb-4 sm:mb-6 leading-tight"
                        variants={headerVariants}
                    >
                        Find Properties in These Cities
                    </motion.h2>
                    <motion.p 
                        className="text-white/70 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto"
                        variants={headerVariants}
                    >
                        Explore our extensive collection of properties across major cities, each offering unique opportunities for your real estate journey.
                    </motion.p>
                </motion.div>

                {/* Cities Grid */}
                <motion.div 
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                >
                    {cities.map((city) => (
                        <motion.div
                            key={city.id}
                            variants={cardVariants}
                            whileHover="hover"
                            className={city.className}
                        >
                            <Link
                                to={`#`}
                                className="group relative overflow-hidden rounded-xl block"
                            >
                                {/* Background Image */}
                                <motion.div 
                                    className="relative h-[300px] w-full overflow-hidden"
                                    whileHover={{ scale: 1.05 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20, duration: 0.3 }}
                                >
                                    <img
                                        src={city.image}
                                        alt={`${city.name} properties`}
                                        className="w-full h-full object-cover"
                                    />

                                    {/* Gradient Overlay */}
                                    <motion.div 
                                        className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/80"
                                        whileHover={{ 
                                            background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.1), rgba(0,0,0,0.9))"
                                        }}
                                        transition={{ duration: 0.2 }}
                                    />

                                    {/* Content */}
                                    <div className="absolute inset-0 p-6 flex flex-col justify-between">
                                        {/* Property Count */}
                                        <motion.div 
                                            className="inline-flex items-center bg-black/50 rounded-full px-4 py-2 border border-yellow-500/20 w-fit"
                                            whileHover={{ scale: 1.05, backgroundColor: "rgba(0,0,0,0.7)" }}
                                            transition={{ type: "spring", stiffness: 400, damping: 10, duration: 0.2 }}
                                        >
                                            <span className="text-white/80 text-sm sm:text-base font-medium">
                                                {city.propertyCount} {city.propertyCount === 1 ? 'Property' : 'Properties'}
                                            </span>
                                        </motion.div>

                                        {/* City Name */}
                                        <motion.div 
                                            className="transform group-hover:translate-y-0 translate-y-2"
                                            whileHover={{ y: 0 }}
                                            transition={{ type: "spring", stiffness: 300, damping: 20, duration: 0.2 }}
                                        >
                                            <motion.h3 
                                                className="text-2xl sm:text-3xl font-bold text-white mb-2"
                                                whileHover={{ scale: 1.05 }}
                                                transition={{ type: "spring", stiffness: 400, damping: 10, duration: 0.2 }}
                                            >
                                                {city.name}
                                            </motion.h3>

                                            {/* View Properties Link */}
                                            <motion.div 
                                                className="flex items-center text-white/70 text-sm sm:text-base group-hover:text-yellow-500"
                                                whileHover={{ x: 5 }}
                                                transition={{ type: "spring", stiffness: 400, damping: 10, duration: 0.2 }}
                                            >
                                                <span>View Properties</span>
                                                <motion.svg
                                                    className="w-4 h-4 ml-2"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                    whileHover={{ x: 5 }}
                                                    transition={{ type: "spring", stiffness: 400, damping: 10, duration: 0.2 }}
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                                </motion.svg>
                                            </motion.div>
                                        </motion.div>
                                    </div>
                                </motion.div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}