'use client';

import { User, CreditCard, TrendingUp, Calendar, Shield, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ReportCard({ report, onView }) {
  const getScoreColor = (score) => {
    if (score >= 750) return 'from-emerald-400 via-green-500 to-emerald-600';
    if (score >= 650) return 'from-amber-400 via-orange-500 to-amber-600';
    return 'from-red-400 via-rose-500 to-red-600';
  };

  const getScoreGradient = (score) => {
    if (score >= 750) return 'bg-gradient-to-br from-emerald-400 to-green-500';
    if (score >= 650) return 'bg-gradient-to-br from-amber-400 to-orange-500';
    return 'bg-gradient-to-br from-red-400 to-rose-500';
  };

  const getScoreLabel = (score) => {
    if (score >= 750) return 'Excellent';
    if (score >= 650) return 'Good';
    if (score >= 550) return 'Fair';
    return 'Poor';
  };

  const formatBalance = (amount) => {
    if (!amount) return '₹0';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount}`;
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.9
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 15,
        duration: 0.6
      }
    },
    hover: {
      y: -12,
      scale: 1.03,
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    },
    tap: {
      scale: 0.98,
      y: -2
    }
  };

  const floatAnimation = {
    y: [0, -8, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut"
    }
  };

  const glowVariants = {
    hover: {
      opacity: 1,
      scale: 1.1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    },
    rest: {
      opacity: 0,
      scale: 1
    }
  };

  const statItemVariants = {
    hover: {
      scale: 1.08,
      y: -4,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      whileTap="tap"
      className="group relative cursor-pointer w-full"
      onClick={onView}
    >
      {/* Enhanced Background Glow Effect */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/15 to-indigo-500/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100"
        variants={glowVariants}
        initial="rest"
        whileHover="hover"
      />
      
      {/* Animated Border Gradient */}
      <motion.div 
        className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 p-0.5"
        variants={glowVariants}
      >
        <div className="w-full h-full bg-white rounded-3xl" />
      </motion.div>

      {/* Main Card Content */}
      <div className="relative bg-white/95 backdrop-blur-md border border-gray-200/60 group-hover:border-transparent transition-all duration-500 rounded-3xl overflow-hidden shadow-lg group-hover:shadow-2xl">
        
        {/* Animated Top Gradient Bar */}
        <motion.div 
          className={`h-1.5 bg-gradient-to-r ${getScoreColor(report.credit_score)}`}
          whileHover={{ scaleX: 1.2 }}
          transition={{ type: "spring", stiffness: 300 }}
        />
        
        <div className="pt-6 px-5 pb-5 sm:pt-7 sm:px-6 sm:pb-6">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row items-start justify-between mb-6 sm:mb-7 gap-4 sm:gap-0">
            <div className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0 w-full sm:w-auto">
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg relative overflow-hidden">
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  <User className="h-6 w-6 sm:h-7 sm:w-7 text-blue-600 relative z-10" />
                </div>
                {/* Online indicator for active status */}
                {report.active_accounts > 0 && (
                  <motion.div 
                    className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-lg"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </motion.div>
              
              <div className="min-w-0 flex-1 space-y-1">
                <motion.h3 
                  className="font-bold text-gray-900 truncate text-lg sm:text-xl leading-tight"
                  whileHover={{ color: "#2563eb" }}
                  transition={{ duration: 0.2 }}
                >
                  {report.name}
                </motion.h3>
                <p className="text-xs sm:text-sm text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded-lg inline-block">
                  {report.pan}
                </p>
                {report.mobile_phone && (
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    📱 {report.mobile_phone}
                  </p>
                )}
              </div>
            </div>
            
            {/* Score Badge */}
            <motion.div 
              className={`flex-shrink-0 px-4 py-3 rounded-2xl ${getScoreGradient(report.credit_score)} text-white shadow-2xl relative overflow-hidden`}
              whileHover={{ 
                scale: 1.15,
                rotate: [0, -2, 2, 0],
                transition: { type: "spring", stiffness: 400 }
              }}
            >
              {/* Sparkle effect for excellent scores */}
              {report.credit_score >= 750 && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-2 -right-2"
                >
                  <Sparkles className="h-4 w-4 text-yellow-300" />
                </motion.div>
              )}
              
              {/* Animated background shine */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              
              <div className="relative z-10 text-center">
                <span className="text-lg sm:text-xl font-black block leading-none">
                  {report.credit_score || 'N/A'}
                </span>
                <span className="text-[10px] sm:text-xs opacity-95 font-semibold tracking-wide block mt-1">
                  {getScoreLabel(report.credit_score)}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Stats Grid - Enhanced for mobile */}
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-7">
            {[
              { 
                icon: CreditCard, 
                value: report.total_accounts, 
                label: 'Total Accounts', 
                color: 'blue',
                gradient: 'from-blue-500 to-cyan-500'
              },
              { 
                icon: TrendingUp, 
                value: report.active_accounts, 
                label: 'Active', 
                color: 'green',
                gradient: 'from-emerald-500 to-green-500'
              },
              { 
                icon: Calendar, 
                value: report.last_7_days_enquiries, 
                label: 'Enquiries', 
                color: 'purple',
                gradient: 'from-purple-500 to-violet-500'
              },
              { 
                icon: Shield, 
                value: formatBalance(report.current_balance || 0), 
                label: 'Balance', 
                color: 'amber',
                gradient: 'from-amber-500 to-orange-500'
              }
            ].map((stat, index) => (
              <motion.div
                key={index}
                variants={statItemVariants}
                whileHover="hover"
                className="text-center p-3 sm:p-4 bg-gradient-to-br from-gray-50/80 to-white rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group/stat"
              >
                {/* Hover gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover/stat:opacity-5 transition-opacity duration-300`} />
                
                <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 text-${stat.color}-600 mx-auto mb-2 sm:mb-3 relative z-10`} />
                <div className="text-lg sm:text-2xl font-black text-gray-900 relative z-10 leading-tight">
                  {stat.value}
                </div>
                <div className="text-[10px] sm:text-xs text-gray-600 font-medium relative z-10 mt-1 leading-tight">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Enhanced Action Button */}
          <motion.div 
            className="mt-4 pt-4 border-t border-gray-200/50 group-hover:border-gray-300/50 transition-colors duration-300"
            whileHover={{ scale: 1.02 }}
          >
            <motion.button 
              whileHover={{ 
                scale: 1.05,
                background: "linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)",
                transition: { duration: 0.3 }
              }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center space-x-2 py-3.5 sm:py-4 rounded-2xl font-bold text-sm sm:text-base relative overflow-hidden group/btn"
            >
              {/* Button shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
              
              <span className="relative z-10">View Full Analysis</span>
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="relative z-10"
              >
                <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </motion.div>
            </motion.button>
          </motion.div>
        </div>

        {/* Floating particles for premium feel */}
        <motion.div 
          className="absolute top-2 right-2 w-2 h-2 bg-blue-400 rounded-full opacity-60"
          animate={floatAnimation}
        />
        <motion.div 
          className="absolute bottom-4 left-4 w-1 h-1 bg-purple-400 rounded-full opacity-40"
          animate={{
            ...floatAnimation,
            transition: { ...floatAnimation.transition, delay: 1 }
          }}
        />
      </div>

      {/* Performance indicator dot */}
      {report.credit_score >= 750 && (
        <motion.div
          className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full border-2 border-white shadow-lg z-20"
          animate={{ 
            scale: [1, 1.5, 1],
            opacity: [1, 0.7, 1]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
    </motion.div>
  );
}