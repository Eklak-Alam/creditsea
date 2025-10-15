'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  RefreshCw, 
  AlertCircle, 
  Upload, 
  Download,
  Plus,
  BarChart3,
  Shield,
  TrendingUp,
  X,
  ChevronDown
} from 'lucide-react';
import StatsGrid from './StatsGrid';
import ReportCard from './ReportCard';
import ReportModal from './ReportModal';
import FileUpload from './FileUpload';

const API_BASE_URL = 'http://localhost:5000/api';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100
    }
  }
};

const slideInVariants = {
  hidden: { x: -50, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100
    }
  }
};

export default function Dashboard() {
  const [selectedReport, setSelectedReport] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const { 
    data: reportsData, 
    isLoading, 
    error, 
    refetch,
    isFetching 
  } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/reports`);
      return res.data;
    },
    refetchOnWindowFocus: false,
    retry: 2,
  });

  const reports = reportsData?.reports || [];

  // Enhanced filtering with multiple criteria
  const filteredReports = useMemo(() => {
    let filtered = reports;

    // Search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (report) =>
          report.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.pan?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.mobile_phone?.includes(searchTerm)
      );
    }

    // Status filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(report => {
        const score = report.credit_score || 0;
        switch (activeFilter) {
          case 'excellent': return score >= 750;
          case 'good': return score >= 650 && score < 750;
          case 'fair': return score >= 550 && score < 650;
          case 'poor': return score < 550;
          default: return true;
        }
      });
    }

    return filtered;
  }, [searchTerm, reports, activeFilter]);

  const filterOptions = [
    { value: 'all', label: 'All Reports', count: reports.length, color: 'gray' },
    { value: 'excellent', label: 'Excellent (750+)', count: reports.filter(r => (r.credit_score || 0) >= 750).length, color: 'emerald' },
    { value: 'good', label: 'Good (650-749)', count: reports.filter(r => (r.credit_score || 0) >= 650 && (r.credit_score || 0) < 750).length, color: 'blue' },
    { value: 'fair', label: 'Fair (550-649)', count: reports.filter(r => (r.credit_score || 0) >= 550 && (r.credit_score || 0) < 650).length, color: 'amber' },
    { value: 'poor', label: 'Poor (<550)', count: reports.filter(r => (r.credit_score || 0) < 550).length, color: 'red' },
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Enhanced Header */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <motion.div 
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg"
                >
                  <BarChart3 className="h-7 w-7 text-white" />
                </motion.div>
                <div>
                  <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent"
                  >
                    Credit Analytics
                  </motion.h1>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-600 text-lg lg:text-xl"
                  >
                    Smart credit report management system
                  </motion.p>
                </div>
              </div>
            </div>
            
            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => refetch()}
                disabled={isLoading || isFetching}
                className="btn btn-secondary flex items-center justify-center space-x-2 disabled:opacity-50 transition-all duration-200 hover:shadow-md px-6 py-3"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading || isFetching ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowUpload(true)}
                className="btn btn-primary flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl px-6 py-3"
              >
                <Plus className="h-4 w-4" />
                <span>New Report</span>
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        {reports.length > 0 && (
          <motion.div variants={itemVariants} className="mb-8">
            <StatsGrid reports={reports} />
          </motion.div>
        )}

        {/* Enhanced Search and Filter Section */}
        {reports.length > 0 && (
          <motion.div variants={itemVariants} className="mb-8 space-y-6">
            {/* Quick Filter Chips */}
            <div className="flex flex-wrap gap-3">
              {filterOptions.map((filter) => (
                <motion.button
                  key={filter.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 border-2 ${
                    activeFilter === filter.value
                      ? `bg-${filter.color}-500 text-white shadow-lg shadow-${filter.color}-500/25 border-${filter.color}-500`
                      : 'bg-white/80 text-gray-700 hover:bg-gray-50 border-gray-200 hover:border-gray-300 backdrop-blur-sm'
                  }`}
                >
                  {filter.label}
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-bold ${
                    activeFilter === filter.value
                      ? 'bg-white/20 text-white'
                      : `bg-${filter.color}-100 text-${filter.color}-700`
                  }`}>
                    {filter.count}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* Search Bar */}
            <motion.div 
              layout
              className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-sm border border-gray-200/50"
            >
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="text"
                    placeholder="Search by name, PAN, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-lg"
                  />
                </div>
                
                <div className="flex gap-3 w-full lg:w-auto">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowFilters(!showFilters)}
                    className="btn btn-secondary flex items-center space-x-2 px-6 py-4"
                  >
                    <Filter className="h-4 w-4" />
                    <span>Filters</span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                  </motion.button>
                  
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn btn-outline flex items-center space-x-2 px-6 py-4"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export</span>
                  </motion.button>
                </div>
              </div>
              
              {/* Search results info */}
              <AnimatePresence>
                {searchTerm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200"
                  >
                    <p className="text-sm text-blue-800">
                      🔍 Found <strong>{filteredReports.length}</strong> report{filteredReports.length !== 1 ? 's' : ''} matching "<strong>{searchTerm}</strong>"
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}

        {/* Loading State */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card text-center py-20 bg-white/80 backdrop-blur-sm"
            >
              <div className="flex flex-col items-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full mb-6"
                />
                <motion.h3 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold text-gray-900 mb-3"
                >
                  Loading Reports
                </motion.h3>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-600 text-lg"
                >
                  Fetching your financial data...
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error State */}
        <AnimatePresence>
          {error && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card text-center py-12 bg-white/80 backdrop-blur-sm border border-red-200"
            >
              <div className="max-w-md mx-auto">
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, -5, 5, 0]
                  }}
                  transition={{ duration: 0.5 }}
                  className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <AlertCircle className="h-10 w-10 text-red-600" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Connection Issue</h3>
                <p className="text-gray-600 mb-8 text-lg">
                  {error.response?.data?.error || error.message || 'Unable to connect to server'}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => refetch()} 
                    className="btn btn-primary px-8 py-3"
                    disabled={isFetching}
                  >
                    {isFetching ? 'Retrying...' : 'Try Again'}
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn btn-outline px-8 py-3"
                  >
                    Check Connection
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        <AnimatePresence>
          {!isLoading && !error && reports.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="text-center py-20"
            >
              <div className="max-w-2xl mx-auto">
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="w-32 h-32 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-8"
                >
                  <Shield className="h-16 w-16 text-blue-600" />
                </motion.div>
                <motion.h2 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl font-bold text-gray-900 mb-4"
                >
                  No Reports Yet
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-gray-600 text-xl mb-12 max-w-md mx-auto leading-relaxed"
                >
                  Start your credit analytics journey by uploading your first report
                </motion.p>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="flex flex-col sm:flex-row gap-6 justify-center"
                >
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowUpload(true)}
                    className="btn btn-primary text-lg px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xl"
                  >
                    <Upload className="h-5 w-5 mr-3" />
                    Upload First Report
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn btn-outline text-lg px-10 py-4 border-2"
                  >
                    <Download className="h-5 w-5 mr-3" />
                    Download Template
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No Search Results */}
        <AnimatePresence>
          {!isLoading && !error && reports.length > 0 && filteredReports.length === 0 && searchTerm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card text-center py-16 bg-white/80 backdrop-blur-sm"
            >
              <div className="max-w-md mx-auto">
                <motion.div
                  animate={{ 
                    x: [-5, 5, -5],
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Search className="h-10 w-10 text-gray-400" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">No Results Found</h3>
                <p className="text-gray-600 text-lg mb-8">
                  No reports match "<strong className="text-blue-600">{searchTerm}</strong>"
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSearchTerm('')}
                  className="btn btn-primary px-8 py-3"
                >
                  Clear Search
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reports Grid */}
        <AnimatePresence>
          {!isLoading && !error && filteredReports.length > 0 && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              {/* Grid Header */}
              <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">
                    Credit Reports
                  </h2>
                  <p className="text-gray-600 text-lg mt-2">
                    {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''} • Sorted by latest
                    {activeFilter !== 'all' && ` • ${filterOptions.find(f => f.value === activeFilter)?.label}`}
                  </p>
                </div>
                
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-3 text-sm text-gray-500 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-2xl border"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Live Data</span>
                </motion.div>
              </motion.div>
              
              {/* Reports Grid */}
              <motion.div 
                layout
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 lg:gap-8"
              >
                <AnimatePresence mode="popLayout">
                  {filteredReports.map((report, index) => (
                    <motion.div
                      key={report.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ 
                        type: "spring",
                        stiffness: 100,
                        delay: index * 0.1
                      }}
                    >
                      <ReportCard
                        report={report}
                        onView={() => setSelectedReport(report)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              >
                <div className="p-8">
                  <FileUpload />
                  <div className="mt-8 text-center">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowUpload(false)}
                      className="btn btn-outline px-8 py-3"
                    >
                      Close Upload
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Report Detail Modal */}
        <AnimatePresence>
          {selectedReport && (
            <ReportModal
              report={selectedReport}
              onClose={() => setSelectedReport(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}