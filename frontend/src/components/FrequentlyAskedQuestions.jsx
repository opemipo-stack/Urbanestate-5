import React, { useState } from 'react';
import { motion } from 'framer-motion'; // Import Framer Motion
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const faqs = [
    {
        id: 1,
        question: "How do I search for properties on UrbanEstate?",
        description: "Learn how to use our user-friendly search tools to find properties that match your criteria.",
        link: ""
    },
    {
        id: 2,
        question: "What documents do I need to sell my property through UrbanEstate?",
        description: "Find out about the necessary documentation for listing your property with us.",
        link: ""
    },
    {
        id: 3,
        question: "How can I contact an UrbanEstate agent?",
        description: "Discover the different ways you can get in touch with our experienced agents.",
        link: ""
    }
];

export default function FrequentlyAskedQuestions() {
    const [currentPage] = useState(1);
    const totalPages = 10;

    // Improved animation variants with spring effect
    const enhancedFadeInUp = {
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
                duration: 0.9,
                ease: "easeOut"
            }
        },
        exit: {
            opacity: 0,
            y: 30,
            scale: 0.95,
            transition: { duration: 0.4, ease: "easeIn" }
        },
    };

    const staggerCards = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.25,
                delayChildren: 0.1,
                staggerDirection: 1
            },
        },
    };

    return (
        <section className="py-20 sm:py-24 bg-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
                {/* Header Section */}
                <motion.div
                    className="flex flex-col sm:flex-row justify-between items-start mb-14 sm:mb-16"
                    initial="hidden"
                    whileInView="visible"
                    exit="exit"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={enhancedFadeInUp}
                >
                    <div className="max-w-xl">
                        <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 sm:mb-6 leading-tight">
                            Frequently Asked Questions
                        </h2>
                        <p className="text-white/70 text-lg sm:text-xl leading-relaxed max-w-3xl">
                            Get answers to common questions about UrbanEstate's services, property listings, and the real estate process. We're here to guide you every step of the way.
                        </p>
                    </div>
                    <motion.a
                       
                        className="mt-6 sm:mt-0 px-6 py-3 bg-yellow-500 text-black rounded-xl hover:bg-yellow-400 transition-all duration-300 text-base sm:text-lg font-semibold shadow-lg hover:shadow-yellow-500/20 hover:-translate-y-1"
                        initial="hidden"
                        whileInView="visible"
                        exit="exit"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={enhancedFadeInUp}
                    >
                        View All FAQ's
                    </motion.a>
                </motion.div>

                {/* FAQ Cards Grid */}
                <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 sm:mb-16"
                    initial="hidden"
                    whileInView="visible"
                    exit="exit"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={staggerCards}
                >
                    {faqs.map((faq) => (
                        <motion.div
                            key={faq.id}
                            className="bg-black/50 rounded-xl p-6 flex flex-col h-full hover:bg-black/70 transition-all duration-300 border border-white/10 hover:border-yellow-500/30 shadow-md hover:shadow-yellow-500/20"
                            variants={enhancedFadeInUp}
                        >
                            <h3 className="text-xl sm:text-2xl font-semibold text-white mb-4">
                                {faq.question}
                            </h3>
                            <p className="text-white/60 text-base sm:text-lg mb-6 flex-grow leading-relaxed">
                                {faq.description}
                            </p>
                            <a
                               
                                className="text-white bg-yellow-500 px-5 py-2.5 rounded-lg hover:bg-yellow-400 transition-all duration-300 text-sm sm:text-base font-medium w-fit shadow-md hover:shadow-yellow-500/20 hover:-translate-y-0.5"
                            >
                                Read More
                            </a>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Pagination */}
                <motion.div
                    className="flex justify-between items-center"
                    initial="hidden"
                    whileInView="visible"
                    exit="exit"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={enhancedFadeInUp}
                >
                    <div className="text-white/60 text-lg sm:text-xl">
                        {String(currentPage).padStart(2, '0')} of {String(totalPages).padStart(2, '0')}
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            className="p-3 rounded-lg bg-black/50 text-white hover:bg-yellow-500 hover:text-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-yellow-500/20 shadow-md hover:shadow-yellow-500/20"
                            disabled={currentPage === 1}
                        >
                            <FaChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            className="p-3 rounded-lg bg-black/50 text-white hover:bg-yellow-500 hover:text-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-yellow-500/20 shadow-md hover:shadow-yellow-500/20"
                            disabled={currentPage === totalPages}
                        >
                            <FaChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}