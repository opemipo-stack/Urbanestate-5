import React, { useEffect } from "react";
import { FaWallet, FaUsers, FaBuilding, FaCalendar, FaArrowUp, FaHistory, FaChartLine, FaMoneyBillWave, FaSpinner, FaExclamationTriangle, FaCheckCircle} from "react-icons/fa";
import { toast } from "react-toastify";

export default function DashboardHome({ adminData, dashboardStats }) {
  useEffect(() => {
    console.log('DashboardHome mounted with props:', {
      adminData,
      dashboardStats
    });
  }, [adminData, dashboardStats]);

  const handleWithdraw = () => {
    console.log('DashboardHome: Withdraw button clicked');
    if (!dashboardStats.currentBalance) {
      console.log('DashboardHome: No balance available');
      toast.error('No balance available for withdrawal');
      return;
    }
    
    console.log('DashboardHome: Attempting to show withdraw modal');
    if (typeof window !== 'undefined') {
      console.log('DashboardHome: Dispatching openWithdrawModal event');
      window.dispatchEvent(new CustomEvent('openWithdrawModal'));
    }
    
    if (typeof dashboardStats.setShowWithdrawModal === 'function') {
      console.log('DashboardHome: Calling setShowWithdrawModal directly');
      dashboardStats.setShowWithdrawModal(true);
    }
  };

  if (!dashboardStats) {
  return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="flex items-center gap-4 p-6 bg-black/80 rounded-xl shadow-lg shadow-yellow-400/10 border border-yellow-400/20 animate-pulse">
          <FaSpinner className="animate-spin text-yellow-400 w-6 h-6" />
          <span className="text-gray-200 font-medium">Loading dashboard stats...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 sm:py-6 px-3 sm:px-4 lg:px-6 bg-black">
      <div className="max-w-[85rem] mx-auto">
        <div className="p-4 sm:p-6">
          <h3 className="text-3xl lg:text-4xl font-bold text-white mb-2 animate-fade-in">Dashboard Overview</h3>
          <p className="text-gray-200 text-sm lg:text-base animate-fade-in-delay">Monitor your platform's performance and key metrics in real-time</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
          {/* Total Agents Card */}
          <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                <FaUsers className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-200">Total Agents</p>
                <h4 className="text-lg lg:text-xl font-semibold text-white">
                  {dashboardStats.totalAgents}
                </h4>
              </div>
            </div>
            <div className="pt-2 border-t border-yellow-400/20">
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <FaArrowUp className="text-yellow-400 w-4 h-4" />
                <span>Active platform partners</span>
              </div>
            </div>
          </div>

          {/* Total Properties Card */}
          <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up-delay">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                <FaBuilding className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-200">Total Properties</p>
                <h4 className="text-lg lg:text-xl font-semibold text-white">
                  {dashboardStats.totalApartments}
                </h4>
              </div>
            </div>
            <div className="pt-2 border-t border-yellow-400/20">
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <FaChartLine className="text-yellow-400 w-4 h-4" />
                <span>Listed properties</span>
              </div>
            </div>
          </div>

          {/* Available Properties Card */}
          <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up-delay-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                <FaCalendar className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-200">Available Properties</p>
                <h4 className="text-lg lg:text-xl font-semibold text-white">
                  {dashboardStats.availableApartments}
                </h4>
              </div>
            </div>
            <div className="pt-2 border-t border-yellow-400/20">
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <FaArrowUp className="text-yellow-400 w-4 h-4" />
                <span>Ready for booking</span>
              </div>
            </div>
          </div>

          {/* Current Balance Card */}
          <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up-delay-3">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                <FaWallet className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-200">Current Balance</p>
                <h4 className="text-lg lg:text-xl font-semibold text-white">
                  ₦{dashboardStats.currentBalance?.toLocaleString() || 0}
                </h4>
              </div>
            </div>
            <button
              onClick={handleWithdraw}
              disabled={!dashboardStats.currentBalance}
              className={`w-full px-3 py-2 rounded-lg text-sm uppercase transition-all duration-300 flex items-center justify-center gap-2 border border-yellow-400/20 shadow-lg shadow-yellow-400/10 z-10 relative ${
                dashboardStats.currentBalance
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black hover:shadow-lg hover:shadow-yellow-400/20'
                  : 'bg-gray-800/50 text-gray-500 cursor-not-allowed'
              }`}
            >
              <FaMoneyBillWave className="w-4 h-4" />
              <span>Withdraw Funds</span>
            </button>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-6 mt-4 mx-4 lg:mx-0 shadow-lg shadow-yellow-400/10 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <FaHistory className="text-yellow-400 w-5 h-5" />
            <h3 className="text-xl lg:text-2xl font-semibold text-white">Recent Transactions</h3>
          </div>
          <div className="relative w-full overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-yellow-400/20">
                    <th className="text-left py-3 px-3 text-gray-200 font-medium text-sm">Date</th>
                    <th className="text-left py-3 px-3 text-gray-200 font-medium text-sm">Description</th>
                    <th className="text-right py-3 px-3 text-gray-200 font-medium text-sm">Amount</th>
                    <th className="text-right py-3 px-3 text-gray-200 font-medium text-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardStats.recentTransactions?.length > 0 ? (
                    dashboardStats.recentTransactions.map((transaction, index) => (
                      <tr
                        key={index}
                        className={`border-b border-yellow-400/20 hover:bg-yellow-400/5 transition-colors duration-200 ${
                          index % 2 === 0 ? 'bg-black/90' : 'bg-black/70'
                        }`}
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <FaCalendar className="text-yellow-400 w-4 h-4" />
                            <span className="text-gray-200">{new Date(transaction.date).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <FaMoneyBillWave className="text-yellow-400 w-4 h-4" />
                            <span className="text-gray-200">{transaction.description}</span>
                          </div>
                        </td>
                        <td className={`py-4 px-4 text-right font-medium ${
                          transaction.amount > 0 ? 'text-yellow-400' : 'text-gray-200'
                        }`}>
                          {transaction.amount > 0 ? '+' : ''}₦{Math.abs(transaction.amount).toLocaleString()}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm ${
                            transaction.status === 'completed'
                              ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'
                              : 'bg-gray-200/10 text-gray-200 border border-gray-200/20'
                          }`}>
                            {transaction.status === 'completed' ? <FaCheckCircle className="w-4 h-4" /> : <FaTimesCircle className="w-4 h-4" />}
                            {transaction.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-8 text-gray-200">
                        <div className="flex flex-col items-center gap-4">
                          <FaExclamationTriangle className="text-yellow-400 w-6 h-6" />
                          <p className="text-gray-200">No transactions available</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}