import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaHome, FaDollarSign, FaBuilding, FaChartLine } from 'react-icons/fa';

const ServiceCardsSection = () => {
  const services = [
    {
      id: 1,
      title: 'Find Your Dream Home',
      icon: <FaHome />,
      link: '/find-home',
    },
    {
      id: 2,
      title: 'Unlock Property Value',
      icon: <FaDollarSign />,
      link: '/unlock-value',
    },
    {
      id: 3,
      title: 'Effortless Property Management',
      icon: <FaBuilding />,
      link: '/property-management',
    },
    {
      id: 4,
      title: 'Smart Investments, Informed Decisions',
      icon: <FaChartLine />,
      link: '/smart-investments',
    },
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.7
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 50,
      scale: 0.9
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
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
    }
  };

  const iconVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 10
      }
    },
    hover: {
      scale: 1.2,
      rotate: 5,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  return (
    <section className="py-16 sm:py-20 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {services.map((service) => (
            <motion.div
              key={service.id}
              className="group relative overflow-hidden rounded-xl bg-black/50 hover:bg-black/70 transition-all duration-300 border border-white/10 hover:border-yellow-500/30 shadow-md hover:shadow-yellow-500/20"
              variants={cardVariants}
              whileHover="hover"
            >
              <Link to={service.link} className="block p-6 sm:p-8 text-center">
                <motion.div 
                  className="flex justify-center mb-4"
                  variants={iconVariants}
                >
                  <span className="text-yellow-500 text-3xl sm:text-4xl transition-colors duration-300 group-hover:text-yellow-400">
                    {service.icon}
                  </span>
                </motion.div>
                <motion.h3 
                  className="text-white text-lg sm:text-xl font-semibold mb-2 leading-tight"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {service.title}
                </motion.h3>
                <motion.div 
                  className="flex justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <span className="text-white/70 text-sm sm:text-base group-hover:text-yellow-500 transition-colors duration-300">
                    Learn More <span className="inline-block ml-1 transform group-hover:translate-x-1 transition-transform duration-300">→</span>
                  </span>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default ServiceCardsSection;