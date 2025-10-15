'use client';

import { Users, CreditCard, TrendingUp, AlertCircle, ArrowUp, ArrowDown } from 'lucide-react';

export default function StatsGrid({ reports }) {
  const stats = {
    totalReports: reports.length,
    totalAccounts: reports.reduce((sum, report) => sum + (report.total_accounts || 0), 0),
    averageScore: reports.length > 0 
      ? Math.round(reports.reduce((sum, report) => sum + (report.credit_score || 0), 0) / reports.length)
      : 0,
    totalEnquiries: reports.reduce((sum, report) => sum + (report.last_7_days_enquiries || 0), 0),
    totalBalance: reports.reduce((sum, report) => sum + (report.current_balance || 0), 0),
    activeAccounts: reports.reduce((sum, report) => sum + (report.active_accounts || 0), 0),
  };

  const statCards = [
    {
      title: 'Total Reports',
      value: stats.totalReports,
      change: '+12%',
      trend: 'up',
      icon: Users,
      color: 'blue',
      gradient: 'from-blue-500 to-cyan-500',
      description: 'Credit reports processed'
    },
    {
      title: 'Total Accounts',
      value: stats.totalAccounts.toLocaleString(),
      change: '+8%',
      trend: 'up',
      icon: CreditCard,
      color: 'green',
      gradient: 'from-emerald-500 to-green-500',
      description: 'Across all reports'
    },
    {
      title: 'Avg Credit Score',
      value: stats.averageScore,
      change: '+5',
      trend: 'up',
      icon: TrendingUp,
      color: 'purple',
      gradient: 'from-violet-500 to-purple-500',
      description: 'Average score'
    },
    {
      title: 'Recent Enquiries',
      value: stats.totalEnquiries,
      change: '-3%',
      trend: 'down',
      icon: AlertCircle,
      color: 'orange',
      gradient: 'from-amber-500 to-orange-500',
      description: 'Last 7 days'
    },
    {
      title: 'Total Balance',
      value: `₹${(stats.totalBalance / 100000).toFixed(1)}L`,
      change: '+15%',
      trend: 'up',
      icon: CreditCard,
      color: 'indigo',
      gradient: 'from-indigo-500 to-blue-500',
      description: 'Current balances'
    },
    {
      title: 'Active Accounts',
      value: stats.activeAccounts.toLocaleString(),
      change: '+6%',
      trend: 'up',
      icon: TrendingUp,
      color: 'pink',
      gradient: 'from-pink-500 to-rose-500',
      description: 'Currently active'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {statCards.map((stat, index) => (
        <div 
          key={index} 
          className="group relative overflow-hidden"
        >
          {/* Background Gradient Effect */}
          <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
          
          <div className="card relative bg-white/80 backdrop-blur-sm border border-gray-100 hover:border-gray-200 transition-all duration-300 hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                    <stat.icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">{stat.title}</span>
                </div>
                
                <div className="flex items-baseline gap-2 mb-1">
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    stat.trend === 'up' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {stat.trend === 'up' ? (
                      <ArrowUp className="h-3 w-3" />
                    ) : (
                      <ArrowDown className="h-3 w-3" />
                    )}
                    {stat.change}
                  </div>
                </div>
                
                <p className="text-sm text-gray-500">{stat.description}</p>
              </div>
              
              {/* Animated background element */}
              <div className={`absolute -right-4 -top-4 w-20 h-20 bg-gradient-to-br ${stat.gradient} rounded-full opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
            </div>
            
            {/* Progress bar for some stats */}
            {(stat.title === 'Avg Credit Score' || stat.title === 'Active Accounts') && (
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full bg-gradient-to-r ${stat.gradient}`}
                    style={{ 
                      width: stat.title === 'Avg Credit Score' 
                        ? `${(stat.value / 900) * 100}%` 
                        : `${(stat.value / (stat.value + 50)) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}