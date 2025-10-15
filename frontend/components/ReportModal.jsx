'use client';

import { 
  X, 
  User, 
  Phone, 
  CreditCard, 
  MapPin, 
  Building, 
  Calendar,
  Download,
  Share2,
  Printer,
  Shield,
  TrendingUp,
  AlertTriangle,
  Plus
} from 'lucide-react';

export default function ReportModal({ report, onClose }) {
  const creditAccounts = Array.isArray(report.credit_accounts) ? report.credit_accounts : [];

  const getScoreColor = (score) => {
    if (score >= 750) return 'from-emerald-500 to-green-600';
    if (score >= 650) return 'from-amber-500 to-orange-500';
    return 'from-red-500 to-rose-600';
  };

  const getScoreLabel = (score) => {
    if (score >= 750) return 'Excellent';
    if (score >= 650) return 'Good';
    if (score >= 550) return 'Fair';
    return 'Poor';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-6xl w-full max-h-[95vh] overflow-y-auto shadow-2xl">
        {/* Enhanced Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 rounded-t-3xl z-10">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Credit Report Analysis</h2>
                <p className="text-gray-600">Comprehensive financial overview</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600">
                <Printer className="h-5 w-5" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600">
                <Share2 className="h-5 w-5" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600">
                <Download className="h-5 w-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Hero Section with Score */}
          <section className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl p-8 border border-blue-100">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className={`p-6 rounded-2xl bg-gradient-to-r ${getScoreColor(report.credit_score)} shadow-lg`}>
                  <div className="text-center text-white">
                    <div className="text-4xl font-bold">{report.credit_score || 'N/A'}</div>
                    <div className="text-sm opacity-90">{getScoreLabel(report.credit_score)}</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{report.name}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <span className="font-mono">{report.pan}</span>
                    </div>
                    {report.mobile_phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>{report.mobile_phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button className="btn btn-primary bg-gradient-to-r from-blue-600 to-indigo-600">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Generate Insights
                </button>
                <button className="btn btn-outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export PDF
                </button>
              </div>
            </div>
          </section>

          {/* Key Metrics Grid */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Financial Overview
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-blue-900">Total Accounts</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">{report.total_accounts}</div>
                <div className="flex gap-4 mt-2 text-sm">
                  <span className="text-green-600">{report.active_accounts} active</span>
                  <span className="text-gray-500">{report.closed_accounts} closed</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Calendar className="h-5 w-5 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-green-900">Recent Activity</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">{report.last_7_days_enquiries}</div>
                <div className="text-sm text-gray-600 mt-2">7-day enquiries</div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-6 border border-purple-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Building className="h-5 w-5 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-purple-900">Credit Utilization</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(report.current_balance)}
                </div>
                <div className="text-sm text-gray-600 mt-2">Current balance</div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                  </div>
                  <span className="text-sm font-medium text-amber-900">Risk Assessment</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {report.credit_score >= 750 ? 'Low' : report.credit_score >= 650 ? 'Medium' : 'High'}
                </div>
                <div className="text-sm text-gray-600 mt-2">Credit risk</div>
              </div>
            </div>
          </section>

          {/* Balance Breakdown */}
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Balance Distribution</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card text-center p-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="h-8 w-8 text-blue-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Current Balance</h4>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(report.current_balance)}</p>
              </div>
              
              <div className="card text-center p-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-green-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Secured Amount</h4>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(report.secured_amount)}</p>
              </div>
              
              <div className="card text-center p-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Unsecured Amount</h4>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(report.unsecured_amount)}</p>
              </div>
            </div>
          </section>

          {/* Credit Accounts */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-600" />
                Credit Accounts ({creditAccounts.length})
              </h3>
              <button className="btn btn-outline text-sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Account
              </button>
            </div>
            
            {creditAccounts.length === 0 ? (
              <div className="card text-center py-12">
                <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-gray-900 mb-2">No Credit Accounts</h4>
                <p className="text-gray-600">No credit accounts found in this report</p>
              </div>
            ) : (
              <div className="space-y-4">
                {creditAccounts.map((account, index) => (
                  <div key={index} className="card hover:shadow-md transition-shadow p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                          <Building className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 text-lg">{account.bank || 'Unknown Bank'}</h4>
                          <p className="text-gray-600">{account.type || 'Credit Account'}</p>
                          {account.accountNumber && (
                            <p className="text-sm text-gray-500 font-mono mt-1">{account.accountNumber}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatCurrency(account.currentBalance)}
                        </p>
                        {account.amountOverdue > 0 && (
                          <p className="text-sm text-red-600 mt-1">
                            ₹{account.amountOverdue.toLocaleString()} overdue
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {account.address && (
                      <div className="flex items-start gap-2 text-sm text-gray-600 pt-4 border-t border-gray-200">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span>{account.address}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}