import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaHome, FaUsers, FaBuilding, FaHistory, FaSignOutAlt, FaEnvelope, FaChartBar, FaExclamationTriangle, FaWallet, FaMoneyBillWave, FaArrowUp, FaArrowDown, FaMapMarkerAlt, FaCalendarAlt, FaChartLine, FaShieldAlt, FaSpinner, FaSearch, FaFilter, FaSort, FaEllipsisV, FaTimes, FaChevronLeft, FaChevronRight, FaCheckCircle } from 'react-icons/fa';
import DashboardHome from './DashboardHome';
import ManageAgents from '../components/ManageAgents';
import ViewApartments from '../components/ViewApartments';
import BookingHistory from '../components/BookingHistory';
import Messages from '../components/Messages';
import Reports from '../components/Reports';

export default function AdminDashboard() {
  console.log("AdminDashboard rendering");
  const [adminData, setAdminData] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    totalAgents: 0,
    totalApartments: 0,
    availableApartments: 0,
    unavailableApartments: 0,
    totalBookings: 0,
    totalMessages: 0,
    totalReports: 0,
    currentBalance: 0,
    totalCommission: 0,
    recentMessages: [],
    recentReports: [],
    recentTransactions: []
  });
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [banks, setBanks] = useState([]);
  const [accountVerified, setAccountVerified] = useState(false);
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [processingWithdrawal, setProcessingWithdrawal] = useState(false);
  const verificationTimeout = useRef(null);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    console.log("AdminDashboard useEffect running");
    const adminToken = localStorage.getItem("adminToken");
    const userRole = localStorage.getItem("userRole");
    console.log("Token check:", !!adminToken, "Role check:", userRole);

    if (!adminToken || userRole !== "admin") {
      console.log("No admin token or wrong role, redirecting to signin");
      toast.error("Admin authentication required");
      navigate("/admin-signin");
      return;
    }

    const handleWithdrawModalOpen = () => {
      console.log("AdminDashboard: Received openWithdrawModal event");
      setShowWithdrawModal(true);
    };

    window.addEventListener('openWithdrawModal', handleWithdrawModalOpen);

    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('openWithdrawModal', handleWithdrawModalOpen);
    };
  }, [navigate]);

  useEffect(() => {
    console.log("activeTab updated to:", activeTab);
  }, [activeTab]);

  useEffect(() => {
    console.log("isCollapsed updated to:", isCollapsed);
  }, [isCollapsed]);

  useEffect(() => {
    if (showWithdrawModal) {
      console.log("Modal opened, fetching banks...");
      const fetchBanks = async () => {
        try {
          const adminToken = localStorage.getItem('adminToken');
          console.log("Admin token exists:", !!adminToken);

          if (!adminToken) {
            console.error("No admin token found");
            toast.error("Please sign in again");
            navigate("/admin-signin");
            return;
          }

          const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/banks`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${adminToken}`,
              'Content-Type': 'application/json'
            },
            credentials: 'include'
          });

          console.log("Banks API response status:", response.status);
          const data = await response.json();
          console.log("Banks response data:", data);

          if (data.success && Array.isArray(data.banks)) {
            console.log("Setting banks:", data.banks.length, "banks found");
            setBanks(data.banks);
          } else {
            console.error("Failed to fetch banks:", data.message);
            toast.error(data.message || "Failed to load banks");
          }
        } catch (error) {
          console.error("Error in fetchBanks:", error);
          toast.error("Failed to load banks. Please try again.");
        }
      };

      fetchBanks();
    }
  }, [showWithdrawModal, navigate]);

  useEffect(() => {
    if (showWithdrawModal) {
      const script = document.querySelector('script[src="https://js.paystack.co/v1/inline.js"]');
      if (!script) {
        const paystackScript = document.createElement('script');
        paystackScript.src = 'https://js.paystack.co/v1/inline.js';
        paystackScript.async = true;
        paystackScript.onload = () => console.log('Paystack script loaded');
        paystackScript.onerror = (error) => console.error('Paystack script error:', error);
        document.body.appendChild(paystackScript);
      }
    }
  }, [showWithdrawModal]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("userRole");
    navigate("/admin-signin");
    toast.success("Logged out successfully");
  };

  const fetchDashboardData = async () => {
    console.log("Fetching dashboard data");
    try {
      const adminToken = localStorage.getItem("adminToken");
      if (!adminToken) {
        console.log("No admin token found in fetchDashboardData");
        toast.error("Please sign in as admin");
        navigate("/admin-signin");
        setLoading(false);
        return;
      }

      console.log("Token exists:", !!adminToken);

      const headers = { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${adminToken}`
      };

      const testResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/profile`, { 
        headers,
        credentials: 'include'
      });

      if (!testResponse.ok) {
        if (testResponse.status === 403 || testResponse.status === 401) {
          console.log("Initial auth test failed, token might be invalid");
          toast.error("Session expired. Please sign in again.");
          localStorage.removeItem("adminToken");
          localStorage.removeItem("userRole");
          navigate("/admin-signin");
          return;
        }
        throw new Error(`Profile request failed with status ${testResponse.status}`);
      }

      const [
        profileRes,
        agentsRes,
        apartmentsRes,
        bookingsRes,
        messagesRes,
        reportsRes,
        balanceRes,
        banksRes
      ] = await Promise.all([
        testResponse,
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/agents`, { headers, credentials: 'include' }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/apartments`, { headers, credentials: 'include' }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/booked-users`, { headers, credentials: 'include' }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/messages`, { headers, credentials: 'include' }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/reports`, { headers, credentials: 'include' }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/balance`, { headers, credentials: 'include' }),
        fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/banks`, { headers, credentials: 'include' })
      ]);

      const responses = [profileRes, agentsRes, apartmentsRes, bookingsRes, messagesRes, reportsRes, balanceRes, banksRes];
      for (const response of responses) {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
      }

      const [
        profileData,
        agentsData,
        apartmentsData,
        bookingsData,
        messagesData,
        reportsData,
        balanceData,
        banksData
      ] = await Promise.all([
        profileRes.json(),
        agentsRes.json(),
        apartmentsRes.json(),
        bookingsRes.json(),
        messagesRes.json(),
        reportsRes.json(),
        balanceRes.json(),
        banksRes.json()
      ]);

      console.log("All data fetched successfully");
      console.log("Balance data:", balanceData);
      console.log("Profile data:", profileData);
      console.log("Banks data:", banksData);

      if (profileData.success) {
        setAdminData(profileData.admin);
        localStorage.setItem('currentUser', JSON.stringify(profileData.admin));
      }

      if (banksData.success && Array.isArray(banksData.banks)) {
        console.log("Setting banks:", banksData.banks.length, "banks found");
        setBanks(banksData.banks);
      }

      const availableApartments = Array.isArray(apartmentsData) ? 
        apartmentsData.filter(apt => apt.availabilityStatus === "Available") : [];
      const unavailableApartments = Array.isArray(apartmentsData) ? 
        apartmentsData.filter(apt => apt.availabilityStatus === "Unavailable") : [];

      setDashboardStats({
        totalAgents: agentsData.data?.length || 0,
        totalApartments: Array.isArray(apartmentsData) ? apartmentsData.length : 0,
        availableApartments: availableApartments.length,
        unavailableApartments: unavailableApartments.length,
        totalBookings: bookingsData.data?.length || 0,
        totalMessages: messagesData.data?.length || 0,
        totalReports: reportsData.data?.length || 0,
        currentBalance: balanceData.data?.currentBalance || 0,
        totalCommission: balanceData.data?.totalCommission || 0,
        recentMessages: messagesData.data?.slice(0, 5) || [],
        recentReports: reportsData.data?.slice(0, 5) || [],
        recentTransactions: balanceData.data?.recentTransactions || []
      });

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      if (error.message.includes("403") || error.message.includes("401")) {
        toast.error("Access denied. Please sign in again.");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("userRole");
        navigate("/admin-signin");
      } else {
        toast.error("Failed to fetch dashboard data");
      }
    } finally {
      setLoading(false);
    }
  };

  const verifyAccount = async () => {
    if (!bankCode || !accountNumber || accountNumber.length !== 10) {
      toast.error('Please enter a valid 10-digit account number');
      return;
    }

    setVerifyingAccount(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/verify-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          account_number: accountNumber,
          bank_code: bankCode
        })
      });

      const data = await response.json();
      if (data.success) {
        setAccountName(data.account_name);
        setAccountVerified(true);
        toast.success('Account verified successfully');
      } else {
        setAccountVerified(false);
        toast.error(data.message || 'Account verification failed');
      }
    } catch (error) {
      console.error('Error verifying account:', error);
      toast.error('Failed to verify account');
      setAccountVerified(false);
    } finally {
      setVerifyingAccount(false);
    }
  };

  const handleWithdraw = async () => {
    try {
      if (!accountVerified) {
        toast.error('Please verify your bank account first');
        return;
      }

      const amount = parseFloat(withdrawAmount);
      if (isNaN(amount) || amount <= 0) {
        toast.error('Please enter a valid amount');
        return;
      }

      if (amount > dashboardStats.currentBalance) {
        toast.error('Insufficient balance');
        return;
      }

      const adminToken = localStorage.getItem('adminToken');
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      
      if (!adminToken || !currentUser) {
        toast.error("Session expired. Please login again.");
        navigate("/admin-signin");
        return;
      }

      const paystackPublicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

      console.log('Initializing Paystack with:', {
        email: currentUser.email,
        amount,
        publicKey: 'pk_test_****'
      });

      if (typeof window.PaystackPop === 'undefined') {
        console.error('PaystackPop not found:', window.PaystackPop);
        toast.error("Payment system not initialized. Please refresh the page.");
        return;
      }

      const handler = window.PaystackPop.setup({
        key: paystackPublicKey,
        email: currentUser?.email || 'admin@example.com',
        amount: amount * 100,
        currency: 'NGN',
        ref: `admin_withdraw_${Date.now()}`,
        metadata: {
          custom_fields: [
            { display_name: "Account Number", variable_name: "account_number", value: accountNumber },
            { display_name: "Bank", variable_name: "bank_code", value: bankCode },
            { display_name: "Account Name", variable_name: "account_name", value: accountName }
          ]
        },
        onSuccess: async (response) => {
          try {
            console.log('Paystack success response:', response);
            const withdrawResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/withdraw`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`,
              },
              credentials: 'include',
              body: JSON.stringify({
                amount,
                account_number: accountNumber,
                bank_code: bankCode,
                account_name: accountName,
                reference: response.reference
              })
            });

            const data = await withdrawResponse.json();
      if (data.success) {
              setDashboardStats(prev => ({
                ...prev,
                currentBalance: prev.currentBalance - amount,
                recentTransactions: [{
              date: new Date(),
                  description: 'Withdrawal to bank account',
              amount: -amount,
                  status: 'pending'
                }, ...prev.recentTransactions]
              }));
              toast.success('Withdrawal initiated successfully');
              setShowWithdrawModal(false);
              setWithdrawAmount('');
              setAccountNumber('');
              setBankCode('');
              setAccountName('');
              setAccountVerified(false);
            } else {
              toast.error(data.message || 'Withdrawal failed');
            }
          } catch (error) {
            console.error('Error processing withdrawal:', error);
            toast.error('Failed to process withdrawal');
          }
        },
        onClose: () => {
          toast.info("Withdrawal cancelled");
        }
      });

      handler.openIframe();
    } catch (error) {
      console.error('Withdrawal error:', error);
      toast.error('Withdrawal failed: ' + error.message);
    }
  };

  const setCurrentBalance = (newBalanceOrFn) => {
    setDashboardStats(prev => ({
      ...prev,
      currentBalance: typeof newBalanceOrFn === 'function' 
        ? newBalanceOrFn(prev.currentBalance)
        : newBalanceOrFn
    }));
  };

  const dashboardStatsWithSetters = {
    ...dashboardStats,
    setCurrentBalance
  };

  const renderTabContent = () => {
    console.log("Rendering tab content for:", activeTab);
    try {
      switch (activeTab) {
        case "overview":
          return <DashboardHome 
            adminData={adminData} 
            dashboardStats={{
              ...dashboardStats,
              setShowWithdrawModal: setShowWithdrawModal
            }} 
          />;
        case "agents":
          try {
            return <ManageAgents adminData={adminData} />;
          } catch (error) {
            console.error("Error rendering ManageAgents:", error);
            return <div>Manage Agents Failed to Load</div>;
          }
        case "apartments":
          try {
            return <ViewApartments adminData={adminData} />;
          } catch (error) {
            console.error("Error rendering ViewApartments:", error);
            return <div>View Apartments Failed to Load</div>;
          }
        case "bookings":
          try {
            return <BookingHistory adminData={adminData} />;
          } catch (error) {
            console.error("Error rendering BookingHistory:", error);
            return <div>Booking History Failed to Load</div>;
          }
        case "messages":
          try {
            return <Messages adminData={adminData} />;
          } catch (error) {
            console.error("Error rendering Messages:", error);
            return <div>Messages Failed to Load</div>;
          }
        case "reports":
          try {
            return <Reports adminData={adminData} />;
          } catch (error) {
            console.error("Error rendering Reports:", error);
            return <div>Reports Failed to Load</div>;
          }
        default:
          return <DashboardHome adminData={adminData} dashboardStats={dashboardStatsWithSetters} />;
      }
    } catch (error) {
      console.error("Error rendering tab content:", error);
      return <div>Error loading tab content. Please try again.</div>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-black">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-black">
      {/* Enhanced Sidebar */}
      <div className={`${isCollapsed ? 'w-20' : 'w-72'} transition-all duration-300 ease-in-out bg-black border-r border-yellow-900/30 shadow-lg relative group z-10`}>
        {/* Collapse Toggle Button */}
        <button
          onClick={() => {
            console.log("Toggling sidebar collapse to:", !isCollapsed);
            setIsCollapsed(!isCollapsed);
          }}
          className="absolute -right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg border-2 border-black hover:bg-yellow-500 transition-colors duration-300 z-50"
        >
          <FaChevronLeft 
            className={`w-3 h-3 text-black transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Header Section */}
        <div className="p-6 border-b border-yellow-900/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center transform hover:rotate-12 transition-transform duration-300">
              <FaShieldAlt className="w-5 h-5 text-black" />
            </div>
            <div className={`${isCollapsed ? 'opacity-0 invisible' : 'opacity-100 visible'} transition-all duration-300`}>
              <h2 className="text-xl font-semibold text-white">
                Admin Portal
              </h2>
              <p className="text-sm text-yellow-200 mt-0.5">Welcome, {adminData?.username || "Admin"}</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="mt-6" onClick={() => console.log("Nav clicked")}>
          <div className="px-4 space-y-3">
            {[
              { id: "overview", icon: FaChartBar, label: "Overview" },
              { id: "agents", icon: FaUsers, label: "Manage Agents" },
              { id: "apartments", icon: FaBuilding, label: "View Apartments" },
              { id: "bookings", icon: FaHistory, label: "Booking History" },
              { id: "reports", icon: FaExclamationTriangle, label: "Reports", badge: dashboardStats.totalReports }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  console.log(`${item.label} button clicked`);
                  setActiveTab(item.id);
                }}
                className={`group/btn flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 w-full text-left relative overflow-hidden pointer-events-auto ${
                  activeTab === item.id
                    ? "bg-yellow-900/20 text-white shadow-lg"
                    : "text-white hover:text-yellow-400 hover:bg-yellow-900/10"
                }`}
              >
                {activeTab === item.id && (
                  <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-yellow-400 rounded-r-full" />
                )}
                
                <div className={`flex items-center justify-center ${isCollapsed ? 'w-full' : 'w-auto'}`}>
                  <item.icon className={`w-5 h-5 transition-transform duration-300 ${
                    activeTab === item.id ? 'scale-110 text-yellow-400' : 'group-hover/btn:scale-110 group-hover/btn:text-yellow-400'
                  }`} />
                </div>

                <span className={`${isCollapsed ? 'opacity-0 invisible w-0' : 'opacity-100 visible w-auto'} transition-all duration-300 whitespace-nowrap`}>
                  {item.label}
                </span>

                {item.badge > 0 && (
                  <span className={`ml-auto ${isCollapsed ? 'opacity-0 invisible w-0' : 'opacity-100 visible'} transition-all duration-300 ${
                    item.id === 'reports' 
                      ? 'bg-red-500 text-white' 
                      : 'bg-yellow-400 text-black'
                  } text-xs px-2 py-1 rounded-full`}>
                    {item.badge}
                </span>
              )}

                <div className={`absolute inset-0 bg-yellow-900/0 opacity-0 group-hover/btn:opacity-100 ${
                  activeTab === item.id ? 'bg-yellow-900/20' : 'bg-yellow-900/10'
                } transition-opacity duration-300 pointer-events-none`} />
              </button>
            ))}

            <button
              onClick={() => {
                console.log("Logout button clicked");
                handleLogout();
              }}
              className="group/logout flex items-center gap-3 w-full px-4 py-3 rounded-xl text-yellow-200 hover:bg-red-900/20 transition-all duration-300 relative overflow-hidden pointer-events-auto mt-8"
            >
              <div className={`flex items-center justify-center ${isCollapsed ? 'w-full' : 'w-auto'}`}>
                <FaSignOutAlt className="w-5 h-5 text-yellow-200 group-hover/logout:scale-110 transition-transform duration-300" />
              </div>
              <span className={`${isCollapsed ? 'opacity-0 invisible w-0' : 'opacity-100 visible w-auto'} transition-all duration-300 whitespace-nowrap`}>
                Logout
              </span>
              <div className="absolute inset-0 bg-red-900/0 opacity-0 group-hover/logout:opacity-20 transition-opacity duration-300 pointer-events-none" />
            </button>
          </div>
        </nav>

        <div className={`absolute bottom-0 left-0 right-0 p-4 border-t border-yellow-900/30 ${
          isCollapsed ? 'opacity-0' : 'opacity-100'
        } transition-opacity duration-300`}>
          <p className="text-yellow-200 text-xs text-center">
            Version 1.0.0
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-black">
        <div className="p-8">
          {renderTabContent()}
        </div>
      </div>

      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-black rounded-xl border border-yellow-900/30 p-6 w-full max-w-md shadow-lg shadow-yellow-900/20 animate-fade-in">
            <h3 className="text-xl font-semibold text-white mb-6">Withdraw Funds</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-yellow-200 mb-2">Bank</label>
                <select
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                  className="w-full px-4 py-2.5 bg-black border border-yellow-900/50 rounded-lg text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all duration-300"
                  disabled={processingWithdrawal}
                >
                  <option value="" className="text-yellow-200">Select Bank</option>
                  {banks.map((bank) => (
                    <option key={bank.code} value={bank.code} className="text-yellow-200">{bank.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-200 mb-2">Account Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-4 py-2.5 bg-black border border-yellow-900/50 rounded-lg text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all duration-300"
                  placeholder="Enter account number"
                  maxLength={10}
                  disabled={processingWithdrawal}
                />
              </div>
              {accountName && (
                <div className="p-4 bg-black rounded-lg border border-yellow-900/50">
                  <p className="text-sm text-yellow-200">Account Name:</p>
                  <p className="text-white font-medium">{accountName}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-yellow-200 mb-2">Amount (₦)</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-4 py-2.5 bg-black border border-yellow-900/50 rounded-lg text-white focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50 transition-all duration-300"
                  placeholder="Enter amount"
                  min="100"
                  max={dashboardStats.currentBalance}
                  disabled={processingWithdrawal}
                />
                <p className="mt-1 text-sm text-yellow-200">Available balance: ₦{dashboardStats.currentBalance.toLocaleString()}</p>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowWithdrawModal(false)}
                  className="px-4 py-2 text-yellow-200 hover:text-white transition-colors"
                  disabled={processingWithdrawal}
                >
                  Cancel
                </button>
                {!accountVerified && bankCode && accountNumber && (
                  <button
                    onClick={verifyAccount}
                    className="px-4 py-2 bg-yellow-400 text-black rounded-lg transition-all duration-300 flex items-center gap-2 hover:bg-yellow-500 hover:shadow-lg hover:shadow-yellow-400/30"
                    disabled={processingWithdrawal}
                  >
                    {processingWithdrawal ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-black rounded-full animate-spin"></div>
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
                    className="px-6 py-2.5 bg-yellow-400 text-black rounded-lg transition-all duration-300 flex items-center gap-2 shadow-lg shadow-yellow-400/20 hover:shadow-yellow-400/30 hover:bg-yellow-500"
                    disabled={processingWithdrawal || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > dashboardStats.currentBalance}
                  >
                    {processingWithdrawal ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-black rounded-full animate-spin"></div>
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
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black border border-yellow-900/50">
                  <FaCheckCircle className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-yellow-200">Secured by Paystack</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}