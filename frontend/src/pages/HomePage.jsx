import { motion, useScroll, useTransform } from "framer-motion";
import React from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import FeaturedProperties from "../components/FeaturedProperties";
import WhatOurClient from "../components/WhatOurClient";
import FrequentlyAskedQuestions from "../components/FrequentlyAskedQuestions";
import FindProperties from "../components/FindProperties";
import Footer from "../components/Footer";
import RealEstateJourneySection from "../components/RealEstateJourney";
import ServiceCardsSection from "../components/ServiceCardsSection";
import HeroPage from "../components/HeroPage";
import WhyChooseUsPage from "../components/WhyChooseUsPage";
import HowItWorksPage from "../components/HowItWorksPage";

export default function HomePage() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);

  return (
    <div className="min-h-screen bg-black">
      {/* Background Pattern */}
      <motion.div className="absolute inset-0" style={{ opacity, scale }}>
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] bg-center" />
      </motion.div>

      {/* Hero Section */}
      <section className="relative min-h-[70vh] sm:min-h-[80vh] lg:min-h-[90vh] flex items-center">
        <div className="max-w-[1920px] mx-auto w-full px-4 sm:px-6 lg:px-12 xl:px-16">
          <div className="flex flex-col sm:flex-row items-center">
            {/* Image - Above text on mobile, right side on larger screens */}
            <motion.div
              className="w-full sm:w-2/3 lg:w-8/12 order-1 sm:order-2"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <img
                src="/images/homepageblue.png"
                alt="Modern Architecture House"
                className="w-full h-[40vh] sm:h-[60vh] lg:h-[90vh] object-cover object-center"
              />
            </motion.div>

            {/* Text Content - Below image on mobile, left side on larger screens */}
            <motion.div
              className="w-full sm:w-1/3 lg:w-4/12 order-2 sm:order-1 space-y-6 sm:space-y-8 lg:space-y-10 sm:pr-6 lg:pr-0"
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="space-y-4 sm:space-y-6 lg:space-y-8">
                <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
                  Nigeria's{" "}
                  <span className="text-[#FFD700] inline-block animate-bounce">
                    #1
                  </span>{" "}
                  Real Estate Platform
                </h1>
                <p className="text-base sm:text-lg lg:text-xl text-gray-300 max-w-md leading-relaxed">
                  From as low as just ₦5,000 per day with limited time offer
                  discounts.
                </p>
                <Link
                  to="/public-available-apartments"
                  className="inline-flex items-center px-4 py-2 sm:px-6 sm:py-3 bg-[#FFD700] hover:bg-[#FFE55C] text-black font-semibold rounded-lg transition-all duration-300 group text-base sm:text-lg shadow-md hover:shadow-lg"
                >
                  Browse Properties
                  <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300 w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-3 gap-4 sm:gap-6 lg:gap-6">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#FFD700]">
                    280
                  </div>
                  <div className="text-xs sm:text-sm lg:text-base text-gray-300 mt-1 sm:mt-2">
                    Award Winning
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#FFD700]">
                    800+
                  </div>
                  <div className="text-xs sm:text-sm lg:text-base text-gray-300 mt-1 sm:mt-2">
                    Happy Customers
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#FFD700]">
                    500+
                  </div>
                  <div className="text-xs sm:text-sm lg:text-base text-gray-300 mt-1 sm:mt-2">
                    Properties Ready
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Other Sections */}
      <div className="relative bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ServiceCardsSection />
          <FeaturedProperties />
          <HowItWorksPage />
          <HeroPage />
          <WhatOurClient />
          <FrequentlyAskedQuestions />
          <FindProperties />
          <RealEstateJourneySection />
          <Footer />
        </div>
      </div>
    </div>
  );
}
