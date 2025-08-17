import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "react-toastify";
import { PaystackButton } from "react-paystack";
import { FaWallet, FaMoneyBillWave, FaBuilding, FaChartLine, FaArrowUp, FaArrowDown, FaCalendar, FaUser, FaCheckCircle, FaTimesCircle, FaHistory } from "react-icons/fa";

export default function AgentOverview() {
  const [agentOverview, setAgentOverview] = useState({
    balance: 0,
    totalEarnings: 0,
    currentBalance: 0,
    totalListedApartments: 0,
    apartmentsBooked: 0,
    agentId: "",
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [processingWithdrawal, setProcessingWithdrawal] = useState(false);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [banks, setBanks] = useState([]);
  const [accountVerified, setAccountVerified] = useState(false);
  const verificationTimeout = useRef(null);

  // Paystack script initialization
  useEffect(() => {
    const script = document.querySelector('script[src="https://js.paystack.co/v1/inline.js"]');
    if (!script) {
      const paystackScript = document.createElement('script');
      paystackScript.src = 'https://js.paystack.co/v1/inline.js';
      paystackScript.async = true;
      paystackScript.onload = () => console.log('Paystack script loaded');
      paystackScript.onerror = (error) => console.error('Paystack script error:', error);
      document.body.appendChild(paystackScript);
    }
  }, []);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const agentToken = localStorage.getItem('agentToken');
        const agentId = localStorage.getItem('agentId');
        
        if (!agentId || !agentToken) {
          toast.error("Agent not logged in.");
          return;
        }

        console.log('Fetching data for agent:', agentId);

        const headers = {
          'Authorization': `Bearer ${agentToken}`,
          'Content-Type': 'application/json'
        };

        const [banksResponse, overviewResponse, transactionsResponse] = await Promise.all([
          fetch(`${import.meta.env.VITE_BACKEND_URL}/api/agent/banks`, { headers }),
          fetch(`${import.meta.env.VITE_BACKEND_URL}/api/agent/${agentId}`, { headers }),
          fetch(`${import.meta.env.VITE_BACKEND_URL}/api/agent/${agentId}/transactions`, { headers })
        ]);

        if (!banksResponse.ok || !overviewResponse.ok || !transactionsResponse.ok) {
          console.error('Response status:', {
            banks: banksResponse.status,
            overview: overviewResponse.status,
            transactions: transactionsResponse.status
          });
          throw new Error('One or more requests failed');
        }

        const [banksData, overviewData, transactionsData] = await Promise.all([
          banksResponse.json(),
          overviewResponse.json(),
          transactionsResponse.json()
        ]);

        console.log('Fetched data:', { banksData, overviewData, transactionsData });

        if (banksData.success) {
          setBanks(banksData.banks);
        }

        if (overviewData.success) {
        setAgentOverview({
            balance: overviewData.balance || 0,
            totalEarnings: overviewData.totalEarnings || 0,
            currentBalance: overviewData.currentBalance || 0,
            totalListedApartments: overviewData.totalListedApartments || 0,
            apartmentsBooked: overviewData.apartmentsBooked || 0,
            agentId: overviewData.agentId || '',
          });
        }

        if (transactionsData.success) {
          const validTransactions = transactionsData.transactions
            .filter(t => t.createdAt && !isNaN(new Date(t.createdAt).getTime()))
            .map(t => ({
              ...t,
              createdAt: new Date(t.createdAt).toISOString()
            }))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setTransactions(validTransactions);
        }
      } catch (error) {
        console.error("Fetch error:", error);
        toast.error("Failed to fetch data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const verifyAccount = async () => {
    if (!bankCode || !accountNumber || accountNumber.length !== 10) {
      toast.error("Enter a valid 10-digit account number.");
      return;
    }

    try {
      setProcessingWithdrawal(true);
      const agentToken = localStorage.getItem('agentToken');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/agent/verify-account`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${agentToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_number: accountNumber, bank_code: bankCode })
      });

      const data = await response.json();
      if (data.success && data.account_name) {
        setAccountName(data.account_name);
        setAccountVerified(true);
        toast.success('Account verified!');
      } else {
        setAccountVerified(false);
        toast.error(data.message || 'Verification failed.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Verification failed.');
    } finally {
      setProcessingWithdrawal(false);
    }
  };

  const handleWithdraw = async () => {
    try {
      setProcessingWithdrawal(true);
      const agentId = localStorage.getItem('agentId');
      const agentToken = localStorage.getItem('agentToken');
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      
      if (!agentId || !agentToken) {
        toast.error("Session expired. Please login again.");
        return;
      }

      if (!accountVerified) {
        toast.error("Verify your bank account first.");
        return;
      }

      const amount = parseFloat(withdrawAmount);
      if (isNaN(amount) || amount <= 0 || amount > agentOverview.currentBalance) {
        toast.error(`Enter a valid amount up to ₦${agentOverview.currentBalance.toLocaleString()}.`);
        return;
      }

      const paystackPublicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
      if (!paystackPublicKey) {
        toast.error("Paystack configuration missing.");
        return;
      }

      if (typeof PaystackPop === 'undefined') {
        toast.error("Payment system not initialized. Refresh the page.");
        return;
      }

      const handler = PaystackPop.setup({
        key: paystackPublicKey,
        email: currentUser?.email || 'agent@example.com',
        amount: amount * 100,
        currency: 'NGN',
        ref: `withdraw_${Date.now()}_${agentId}`,
        metadata: {
          custom_fields: [
            { display_name: "Account Number", variable_name: "account_number", value: accountNumber },
            { display_name: "Bank", variable_name: "bank_code", value: bankCode },
            { display_name: "Account Name", variable_name: "account_name", value: accountName }
          ]
        },
        onSuccess: (response) => {
        setAgentOverview(prev => ({
          ...prev,
          currentBalance: prev.currentBalance - amount
        }));
          setTransactions(prev => [{
            type: 'withdrawal',
            amount: -amount,
            status: 'completed',
            createdAt: new Date().toISOString(),
            description: 'Withdrawal to bank account',
            reference: response.reference
          }, ...prev]);
          toast.success("Withdrawal initiated!");
        setShowWithdrawModal(false);
        setWithdrawAmount("");
          setAccountVerified(false);
          setAccountName("");
          setBankCode("");
          setAccountNumber("");
          setProcessingWithdrawal(false);
        },
        onClose: () => {
          toast.info("Withdrawal cancelled.");
          setProcessingWithdrawal(false);
        }
      });

      handler.openIframe();
    } catch (error) {
      console.error("Withdrawal error:", error);
      toast.error("Withdrawal failed. Try again.");
    } finally {
      setProcessingWithdrawal(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400 animate-pulse"></div></div>;
  }

  return (
    <div className="min-h-screen py-4 sm:py-6 px-3 sm:px-4 lg:px-6 bg-black">
      <div className="max-w-[85rem] mx-auto">
        <div className="p-4 sm:p-6">
          <h3 className="text-3xl lg:text-4xl font-bold text-white mb-2 animate-fade-in">Agent Overview</h3>
          <p className="text-gray-200 text-sm lg:text-base animate-fade-in-delay">Monitor your performance and earnings</p>
      </div>
        <div className="grid grid-cols-1 gap-4 p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                  <FaWallet className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
            </div>
            <div>
                  <p className="text-sm text-gray-200">Current Balance</p>
                  <h4 className="text-lg lg:text-xl font-semibold text-white">
                ₦{agentOverview.currentBalance.toLocaleString()}
              </h4>
            </div>
          </div>
          <button
                onClick={() => {
                  console.log("Withdraw button clicked");
                  setShowWithdrawModal(true);
                }}
                className="w-full px-3 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black rounded-lg transition-all duration-300 flex items-center justify-center gap-2 border border-yellow-400/20 hover:shadow-lg hover:shadow-yellow-400/20 z-10 relative"
          >
            <FaMoneyBillWave className="w-4 h-4" />
                <span className="text-sm uppercase">Withdraw</span>
          </button>
        </div>
            <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up-delay">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                  <FaChartLine className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
            </div>
            <div>
                  <p className="text-sm text-gray-200">Total Earnings</p>
                  <h4 className="text-lg lg:text-xl font-semibold text-white">
                ₦{agentOverview.totalEarnings.toLocaleString()}
              </h4>
            </div>
          </div>
              <div className="pt-2 border-t border-yellow-400/20">
                <div className="flex items-center gap-2 text-sm text-gray-200">
                  <FaArrowUp className="text-yellow-400 w-4 h-4" />
              <span>This Month: ₦{(agentOverview.totalEarnings * 0.3).toLocaleString()}</span>
            </div>
          </div>
        </div>
            <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up-delay-2">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                  <FaBuilding className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
            </div>
            <div>
                  <p className="text-sm text-gray-200">Listed Apartments</p>
                  <h4 className="text-lg lg:text-xl font-semibold text-white">
                {agentOverview.totalListedApartments}
              </h4>
            </div>
          </div>
              <div className="pt-2 border-t border-yellow-400/20">
                <div className="flex justify-between text-sm text-gray-200">
              <span className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                Active: {agentOverview.totalListedApartments - agentOverview.apartmentsBooked}
              </span>
              <span className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-200"></div>
                Booked: {agentOverview.apartmentsBooked}
              </span>
            </div>
          </div>
        </div>
            <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-5 hover:border-yellow-400/40 transition-all duration-300 shadow-lg shadow-yellow-400/10 animate-slide-up-delay-3">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                  <FaChartLine className="text-yellow-400 w-5 h-5 lg:w-6 lg:h-6" />
            </div>
            <div>
                  <p className="text-sm text-gray-200">Success Rate</p>
                  <h4 className="text-lg lg:text-xl font-semibold text-white">
                {((agentOverview.apartmentsBooked / agentOverview.totalListedApartments) * 100 || 0).toFixed(1)}%
              </h4>
            </div>
          </div>
              <div className="pt-2 border-t border-yellow-400/20">
                <div className="flex items-center gap-2 text-sm text-gray-200">
                  <FaArrowUp className="text-yellow-400 w-4 h-4" />
              <span>Trend: +5% this month</span>
            </div>
          </div>
        </div>
      </div>
          <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-6 mt-4 shadow-lg shadow-yellow-400/10 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <FaHistory className="text-yellow-400 w-5 h-5" />
              <h3 className="text-xl lg:text-2xl font-semibold text-white">Transaction History</h3>
            </div>
            <div className="relative overflow-x-auto overflow-y-auto max-h-[400px] scrollbar-thin scrollbar-thumb-yellow-400 scrollbar-track-black/50">
              <table className="w-full min-w-[700px]">
            <thead>
                  <tr className="border-b border-yellow-400/20 bg-black/90 sticky top-0 z-10">
                    <th className="text-left py-3 px-4 text-gray-200 font-medium text-xs sm:text-sm min-w-[120px]">Date</th>
                    <th className="text-left py-3 px-4 text-gray-200 font-medium text-xs sm:text-sm min-w-[100px]">Type</th>
                    <th className="text-left py-3 px-4 text-gray-200 font-medium text-xs sm:text-sm min-w-[150px]">Description</th>
                    <th className="text-right py-3 px-4 text-gray-200 font-medium text-xs sm:text-sm min-w-[120px]">Amount</th>
                    <th className="text-right py-3 px-4 text-gray-200 font-medium text-xs sm:text-sm min-w-[100px]">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction, index) => {
                let formattedDate = 'N/A';
                try {
                const createdAt = new Date(transaction.createdAt);
                  if (createdAt instanceof Date && !isNaN(createdAt)) {
                    formattedDate = format(createdAt, 'MMM dd, yyyy');
                  }
                } catch (error) {
                  console.error('Date formatting error:', error);
                }

                    const isCredit = transaction.type === 'booking_payment';
                    const typeStyle = isCredit
                      ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'
                      : 'bg-gray-200/10 text-gray-200 border border-gray-200/20';

                    const amountDisplay = `${isCredit ? '+' : '-'}₦${Math.abs(transaction.amount || 0).toLocaleString()}`;

                return (
                  <tr
                    key={transaction._id || index}
                        className={`border-b border-yellow-400/20 hover:bg-yellow-400/5 transition-colors duration-200 ${index % 2 === 0 ? 'bg-black/90' : 'bg-black/70'}`}
                  >
                        <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                            <FaCalendar className="text-yellow-400 w-4 h-4" />
                            <span className="text-gray-200 text-xs sm:text-sm">{formattedDate}</span>
                      </div>
                    </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-2 px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm ${typeStyle}`}>
                            {isCredit ? <FaArrowUp className="w-4 h-4" /> : <FaArrowDown className="w-4 h-4" />}
                            {transaction.type === 'booking_payment' ? 'Payment' : 'Withdrawal'}
                      </span>
                    </td>
                        <td className="py-3 px-4 text-gray-200 text-xs sm:text-sm">{transaction.description || 'Transaction'}</td>
                        <td className={`py-3 px-4 text-right font-medium ${isCredit ? 'text-yellow-400' : 'text-gray-200'} text-xs sm:text-sm`}>
                          {amountDisplay}
                    </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`inline-flex items-center gap-2 px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm ${
                        transaction.status === 'completed'
                              ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'
                              : 'bg-gray-200/10 text-gray-200 border border-gray-200/20'
                          }`}>
                            {transaction.status === 'completed' ? <FaCheckCircle className="w-4 h-4" /> : <FaTimesCircle className="w-4 h-4" />}
                        {transaction.status || 'pending'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {transactions.length === 0 && (
                <tr>
                      <td colSpan="5" className="text-center py-8 text-gray-200 text-sm">No transactions found</td>
                </tr>
              )}
            </tbody>
          </table>
            </div>
          </div>
        </div>
      </div>

      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 sm:p-6 w-full max-w-md shadow-lg shadow-yellow-400/10 animate-fade-in">
            <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-6">Withdraw Funds</h3>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1 sm:mb-2">Bank</label>
                <select
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-black/50 border border-yellow-400/20 rounded-lg text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all duration-300 text-sm sm:text-base"
                  disabled={processingWithdrawal}
                >
                  <option value="" className="text-gray-200">Select Bank</option>
                  {banks.map((bank) => (
                    <option key={bank.code} value={bank.code} className="text-gray-200">{bank.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1 sm:mb-2">Account Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-black/50 border border-yellow-400/20 rounded-lg text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Enter account number"
                  maxLength={10}
                  disabled={processingWithdrawal}
                />
              </div>
              {accountName && (
                <div className="p-3 sm:p-4 bg-black/50 rounded-lg border border-yellow-400/20">
                  <p className="text-xs sm:text-sm text-gray-200">Account Name:</p>
                  <p className="text-white font-medium text-sm sm:text-base">{accountName}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-1 sm:mb-2">Amount (₦)</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-black/50 border border-yellow-400/20 rounded-lg text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all duration-300 text-sm sm:text-base"
                  placeholder="Enter amount"
                  min="100"
                  max={agentOverview.currentBalance}
                  disabled={processingWithdrawal}
                />
                <p className="mt-1 text-xs sm:text-sm text-gray-200">Available balance: ₦{agentOverview.currentBalance.toLocaleString()}</p>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mt-4 sm:mt-6">
                <button
                  onClick={() => setShowWithdrawModal(false)}
                  className="w-full sm:w-auto px-4 py-2 text-gray-200 hover:text-white transition-colors text-sm sm:text-base"
                  disabled={processingWithdrawal}
                >
                  Cancel
                </button>
                {!accountVerified && bankCode && accountNumber && (
                  <button
                    onClick={verifyAccount}
                    className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base hover:shadow-lg hover:shadow-yellow-400/20"
                    disabled={processingWithdrawal}
                  >
                    {processingWithdrawal ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Verifying...
                      </>
                    ) : (
                      'Verify Account'
                    )}
                  </button>
                )}
                {accountVerified && (
                  <button
                    onClick={handleWithdraw}
                    className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/20 hover:shadow-yellow-400/30 text-sm sm:text-base"
                    disabled={processingWithdrawal || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > agentOverview.currentBalance}
                  >
                    {processingWithdrawal ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <FaMoneyBillWave className="w-4 h-4" />
                        Withdraw ₦{parseFloat(withdrawAmount || 0).toLocaleString()}
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="mt-4 sm:mt-6 text-center">
                <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-black/50 border border-yellow-400/20">
                  <FaCheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                  <span className="text-xs sm:text-sm text-gray-200">Secured by Paystack</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}