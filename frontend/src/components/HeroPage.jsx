import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";

const HeroPage = () => {
  const { scrollYProgress } = useScroll();

  // Animation variants with smoother, more fluid springs
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.25,
        delayChildren: 0.1,
      },
    },
  };

  const textVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 50,
        damping: 18,
        mass: 0.7,
      },
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, x: 60, scale: 0.97 },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 50,
        damping: 18,
        mass: 0.7,
      },
    },
  };

  const buttonVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 14,
      },
    },
    hover: {
      scale: 1.06,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 16,
      },
    },
  };

  return (
    <section className="py-16 sm:py-20 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Text Content */}
          <motion.div
            className="space-y-6 sm:space-y-8"
            variants={textVariants}
          >
            <motion.h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight"
              variants={textVariants}
            >
              Find Your Dream Home with Ease
            </motion.h2>
            <motion.p
              className="text-white/70 text-lg sm:text-xl leading-relaxed"
              variants={textVariants}
            >
              Discover a wide range of properties that match your lifestyle and
              preferences. From modern apartments to luxurious villas, we have
              the perfect home for you.
            </motion.p>
            <motion.div variants={buttonVariants} whileHover="hover">
              <Link
                to="/public-available-apartments"
                className="inline-flex items-center px-6 py-3 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition-colors duration-300 group"
              >
                Explore Properties
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Image */}
          <motion.div className="relative" variants={imageVariants}>
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-transparent rounded-2xl"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
            <motion.img
              src="/images/unsplash2.jpg"
              alt="Modern Home Interior"
              className="w-full h-[400px] sm:h-[500px] object-cover rounded-2xl"
              initial={{ scale: 1.05, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 1,
                type: "spring",
                stiffness: 40,
                damping: 18,
              }}
            />
            <motion.div
              className="absolute -bottom-6 -right-6 bg-black/80 backdrop-blur-sm p-4 rounded-xl border border-yellow-500/20"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.4,
                type: "spring",
                stiffness: 60,
                damping: 18,
              }}
            >
              <div className="text-yellow-500 text-2xl font-bold">500+</div>
              <div className="text-white/70 text-sm">Properties Available</div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 sm:mt-20"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            delay: 0.6,
            type: "spring",
            stiffness: 50,
            damping: 18,
          }}
        >
          {[
            {
              title: "Wide Selection",
              description: "Browse through thousands of verified properties",
            },
            {
              title: "Expert Support",
              description:
                "Get guidance from our experienced real estate agents",
            },
            {
              title: "Secure Process",
              description: "Safe and transparent property transactions",
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              className="bg-black/50 rounded-xl border border-white/10 p-6 hover:border-yellow-500/30 transition-colors duration-300"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.8 + index * 0.18,
                type: "spring",
                stiffness: 60,
                damping: 18,
              }}
            >
              <h3 className="text-xl font-semibold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-white/70">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroPage;
