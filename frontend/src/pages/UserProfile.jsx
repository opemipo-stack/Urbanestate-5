import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaDollarSign,
  FaBuilding,
  FaCalendar,
  FaUserCircle,
  FaSpinner,
  FaHistory,
  FaChevronLeft,
  FaChevronRight,
  FaBars,
  FaTimes,
  FaExclamationCircle,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

const UserProfile = () => {
  const [userStats, setUserStats] = useState({
    totalBooked: 0,
    totalSpent: 0,
    transactionHistory: [],
    averageBookingCost: 0,
    lastBookingDate: null,
    activeBookings: 0,
    totalTransactions: 0,
    highestTransaction: 0,
  });

  const [userInfo, setUserInfo] = useState({
    username: "",
    email: "",
    createdAt: "",
    lastLogin: "",
    accountStatus: "Active",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [jumpToPage, setJumpToPage] = useState("");
  const [visibleTransactions] = useState(5);
  const [isTableExpanded, setIsTableExpanded] = useState(false);
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'card'
  const navigate = useNavigate();
  const prevTransactionLength = useRef(userStats.transactionHistory.length);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!import.meta.env.VITE_BACKEND_URL) {
          throw new Error("Backend URL is not configured");
        }

        const profileResponse = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/user/profile`,
          {
            credentials: "include",
          }
        );

        if (!profileResponse.ok) {
          const errorData = await profileResponse.json();
          throw new Error(errorData.message || "Failed to fetch user profile");
        }

        const profileData = await profileResponse.json();

        if (!profileData) {
          throw new Error("No profile data received");
        }

        const formattedDate = new Date(
          profileData.createdAt
        ).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        const lastLogin = new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        setUserInfo({
          ...profileData,
          createdAt: formattedDate,
          lastLogin,
          accountStatus: "Active",
        });

        const statsResponse = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/booking/user-bookings`,
          {
            credentials: "include",
          }
        );

        if (!statsResponse.ok) {
          const errorData = await statsResponse.json();
          throw new Error(errorData.message || "Failed to fetch user stats");
        }

        const statsData = await statsResponse.json();

        if (!statsData || !Array.isArray(statsData.bookings)) {
          throw new Error("Invalid booking data received");
        }

        const totalSpent = statsData.bookings.reduce(
          (sum, booking) => sum + (Number(booking.amount) || 0),
          0
        );
        const totalBooked = statsData.bookings.length;
        const averageBookingCost =
          totalBooked > 0 ? totalSpent / totalBooked : 0;
        const lastBookingDate =
          totalBooked > 0
            ? new Date(
                Math.max(
                  ...statsData.bookings.map(
                    (b) => new Date(b.date || b.createdAt)
                  )
                )
              )
            : null;
        const activeBookings = statsData.bookings.filter(
          (b) => b.paymentStatus === "success"
        ).length;
        const highestTransaction =
          totalBooked > 0
            ? Math.max(...statsData.bookings.map((b) => Number(b.amount) || 0))
            : 0;

        setUserStats({
          totalBooked,
          totalSpent,
          transactionHistory: statsData.bookings.map((booking) => ({
            date: new Date(
              booking.date || booking.createdAt
            ).toLocaleDateString(),
            amount: Number(booking.amount) || 0,
            description: `Booked ${booking.listing?.name || "Property"}`,
            status: booking.paymentStatus || "pending",
            listingName: booking.listing?.name || "Property",
            _id: booking._id,
            listing: booking.listing, // <-- include full listing object
          })),
          averageBookingCost,
          lastBookingDate: lastBookingDate
            ? lastBookingDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : null,
          activeBookings,
          totalTransactions: totalBooked,
          highestTransaction,
        });
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(err.message);
        toast.error(err.message, {
          style: {
            background: "rgba(10, 10, 10, 0.9)",
            color: "#F9FAFB",
            border: "1px solid #FBBF24",
            backdropFilter: "blur(8px)",
          },
        });
        if (
          err.message.includes("unauthorized") ||
          err.message.includes("Failed to fetch")
        ) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const totalPages = Math.ceil(
    userStats.transactionHistory.length / visibleTransactions
  );
  const indexOfLastItem = currentPage * visibleTransactions;
  const indexOfFirstItem = indexOfLastItem - visibleTransactions;
  const currentTransactions = userStats.transactionHistory.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleJumpToPage = (e) => {
    e.preventDefault();
    const page = parseInt(jumpToPage);
    if (page >= 1 && page <= totalPages && !isNaN(page)) {
      setCurrentPage(page);
      setJumpToPage("");
    } else {
      toast.error("Invalid page number", {
        style: {
          background: "rgba(10, 10, 10, 0.9)",
          color: "#F9FAFB",
          border: "1px solid #FBBF24",
        },
      });
    }
  };

  useEffect(() => {
    if (userStats.transactionHistory.length !== prevTransactionLength.current) {
      setCurrentPage(1);
      prevTransactionLength.current = userStats.transactionHistory.length;
    }
  }, [userStats.transactionHistory.length]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages || 1);
  }, [totalPages, currentPage]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="space-y-6 w-full max-w-7xl px-4 sm:px-6 lg:px-12">
          <div className="space-y-3 animate-pulse">
            <div className="h-12 w-1/3 bg-[#1A1A1A] rounded-xl"></div>
            <div className="h-6 w-1/2 bg-[#1A1A1A] rounded-xl"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-[#1A1A1A] rounded-3xl p-6 animate-pulse relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#FBBF24]/10 to-transparent" />
                <div className="relative flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 bg-[#121212] rounded-full"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-1/4 bg-[#FBBF24]/20 rounded-xl"></div>
                    <div className="h-7 w-3/4 bg-[#FBBF24]/20 rounded-xl"></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-5 w-full bg-[#FBBF24]/20 rounded-xl"></div>
                  <div className="h-5 w-full bg-[#FBBF24]/20 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-[#1A1A1A] rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#FBBF24]/10 to-transparent" />
            <div className="relative h-8 w-1/3 bg-[#FBBF24]/20 rounded-xl mb-6"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-14 w-full bg-[#FBBF24]/20 rounded-xl"
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen flex items-center justify-center bg-black p-4"
      >
        <div className="bg-[#1A1A1A]/90 backdrop-blur-lg rounded-3xl border border-[#FBBF24]/30 p-8 text-center max-w-md shadow-lg shadow-[#FBBF24]/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24]/10 to-transparent" />
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="relative mb-4"
          >
            <FaExclamationCircle className="text-[#FBBF24] w-12 h-12 mx-auto" />
          </motion.div>
          <p className="text-[#FBBF24] text-xl font-semibold relative">
            {error}
          </p>
          <motion.button
            whileHover={{ scale: 1.05, backgroundColor: "#FBBF24" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/login")}
            className="mt-6 bg-[#FBBF24] text-[#000000] px-8 py-3 rounded-xl font-semibold transition-all duration-300 relative"
          >
            Sign In
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 bg-[#0A0A0A] relative overflow-hidden font-sans"
    >
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative">
        {/* Header Section - Made smaller */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h3 className="text-2xl sm:text-3xl font-black text-[#F9FAFB] tracking-tight">
            User Profile
          </h3>
          <p className="text-[#FBBF24] text-sm sm:text-base mt-2 font-medium">
            Manage your account and review your booking activities
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* Profile Info and Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* User Info Card */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              whileHover={{ scale: 1.02 }}
              className="bg-[#1A1A1A] rounded-2xl border border-[#333333] p-4 shadow-lg hover:border-[#FBBF24]/30 transition-all duration-300 relative overflow-hidden"
              role="region"
              aria-label="User information card"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24]/5 to-transparent" />
              <div className="relative flex items-center gap-3 mb-4">
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24] to-[#C084FC] rounded-full opacity-50 group-hover:opacity-70 transition-all duration-300" />
                  <div className="relative w-16 h-16 rounded-full bg-[#121212] border border-[#333333] flex items-center justify-center">
                    <FaUserCircle className="text-[#FBBF24] w-10 h-10" />
                  </div>
                </motion.div>
                <div className="flex-1">
                  <p className="text-xs text-[#FBBF24] font-semibold">Email</p>
                  <h4 className="text-lg font-bold text-[#F9FAFB] break-all">
                    {userInfo.email}
                  </h4>
                </div>
              </div>
              <div className="pt-4 border-t border-[#333333] space-y-3">
                {userInfo.username && (
                  <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                    <span className="text-[#FBBF24] font-semibold">
                      Username
                    </span>
                    <span>{userInfo.username}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Account Status
                  </span>
                  <span>{userInfo.accountStatus}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Last Login
                  </span>
                  <span>{userInfo.lastLogin}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#F9FAFB]">
                  <FaCalendar className="text-[#FBBF24] w-3 h-3" />
                  <span>Member since {userInfo.createdAt}</span>
                </div>
              </div>
            </motion.div>

            {/* Total Bookings Card */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              className="bg-[#1A1A1A] rounded-2xl border border-[#333333] p-4 shadow-lg hover:border-[#FBBF24]/30 transition-all duration-300 relative overflow-hidden"
              role="region"
              aria-label="Total bookings card"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24]/5 to-transparent" />
              <div className="relative flex items-center gap-3 mb-4">
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24] to-[#C084FC] rounded-full opacity-50 group-hover:opacity-70 transition-all duration-300" />
                  <div className="relative w-16 h-16 rounded-full bg-[#121212] border border-[#333333] flex items-center justify-center">
                    <FaBuilding className="text-[#FBBF24] w-8 h-8" />
                  </div>
                </motion.div>
                <div className="flex-1">
                  <p className="text-xs text-[#FBBF24] font-semibold">
                    Total Bookings
                  </p>
                  <h4 className="text-xl font-bold text-[#F9FAFB]">
                    {userStats.totalBooked}
                  </h4>
                </div>
              </div>
              <div className="pt-4 border-t border-[#333333] space-y-3">
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Active Bookings
                  </span>
                  <span>{userStats.activeBookings}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Average Cost
                  </span>
                  <span>₦{userStats.averageBookingCost.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Last Booking
                  </span>
                  <span>{userStats.lastBookingDate || "N/A"}</span>
                </div>
              </div>
            </motion.div>

            {/* Total Spent Card */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.02 }}
              className="bg-[#1A1A1A] rounded-2xl border border-[#333333] p-4 shadow-lg hover:border-[#FBBF24]/30 transition-all duration-300 relative overflow-hidden"
              role="region"
              aria-label="Total spent card"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24]/5 to-transparent" />
              <div className="relative flex items-center gap-3 mb-4">
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24] to-[#C084FC] rounded-full opacity-50 group-hover:opacity-70 transition-all duration-300" />
                  <div className="relative w-16 h-16 rounded-full bg-[#121212] border border-[#333333] flex items-center justify-center">
                    <FaDollarSign className="text-[#FBBF24] w-8 h-8" />
                  </div>
                </motion.div>
                <div className="flex-1">
                  <p className="text-xs text-[#FBBF24] font-semibold">
                    Total Spent
                  </p>
                  <h4 className="text-xl font-bold text-[#F9FAFB]">
                    ₦{userStats.totalSpent.toLocaleString()}
                  </h4>
                </div>
              </div>
              <div className="pt-4 border-t border-[#333333] space-y-3">
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Total Transactions
                  </span>
                  <span>{userStats.totalTransactions}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Average Spend
                  </span>
                  <span>₦{userStats.averageBookingCost.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-[#F9FAFB]">
                  <span className="text-[#FBBF24] font-semibold">
                    Highest Transaction
                  </span>
                  <span>₦{userStats.highestTransaction.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Booking History Section */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-[#1A1A1A] rounded-2xl border border-[#333333] p-4 shadow-lg relative overflow-hidden"
            role="region"
            aria-label="Booking history section"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#FBBF24]/5 to-transparent" />
            <div className="relative flex items-center gap-3 mb-4">
              <FaHistory className="text-[#FBBF24] w-5 h-5" />
              <h3 className="text-xl font-bold text-[#F9FAFB]">
                Booking History
              </h3>
            </div>

            {/* Booking History Switch Button */}
            <div className="flex justify-end mb-2 z-10 relative">
              <button
                type="button"
                className={`px-4 py-2 rounded-l-lg font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-300/60 ${
                  viewMode === "table"
                    ? "bg-yellow-300 text-black"
                    : "bg-[#232323] text-yellow-700"
                }`}
                onClick={() => setViewMode("table")}
                tabIndex={0}
              >
                Table View
              </button>
              <button
                type="button"
                className={`px-4 py-2 rounded-r-lg font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-300/60 ${
                  viewMode === "card"
                    ? "bg-yellow-300 text-black"
                    : "bg-[#232323] text-yellow-700"
                }`}
                onClick={() => setViewMode("card")}
                tabIndex={0}
              >
                Card View
              </button>
            </div>

            {/* Booking History Table/Card View */}
            {viewMode === "table" ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65 }}
                className="relative w-full"
              >
                <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-yellow-300/40 scrollbar-track-[#232323]">
                  <div className="inline-block min-w-full align-middle">
                    <div className="overflow-hidden">
                      <AnimatePresence>
                        <motion.table
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="min-w-full divide-y divide-yellow-300/20"
                          role="table"
                        >
                          <thead className="sticky top-0 bg-[#181818]/95 backdrop-blur-sm">
                            <tr className="border-b border-yellow-300/20">
                              <th
                                scope="col"
                                className="text-left py-4 px-6 text-yellow-700 font-semibold text-sm uppercase tracking-wider"
                              >
                                Date
                              </th>
                              <th
                                scope="col"
                                className="text-left py-4 px-6 text-yellow-700 font-semibold text-sm uppercase tracking-wider"
                              >
                                Property
                              </th>
                              <th
                                scope="col"
                                className="text-right py-4 px-6 text-yellow-700 font-semibold text-sm uppercase tracking-wider"
                              >
                                Amount
                              </th>
                              <th
                                scope="col"
                                className="text-right py-4 px-6 text-yellow-700 font-semibold text-sm uppercase tracking-wider"
                              >
                                Status
                              </th>
                              <th
                                scope="col"
                                className="text-left py-4 px-6 text-yellow-700 font-semibold text-sm uppercase tracking-wider"
                              >
                                Booking ID
                              </th>
                              <th
                                scope="col"
                                className="text-left py-4 px-6 text-yellow-700 font-semibold text-sm uppercase tracking-wider"
                              >
                                Address
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-yellow-300/20">
                            {currentTransactions.map((booking, index) => (
                              <motion.tr
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                whileHover={{ scale: 1.01 }}
                                transition={{ delay: index * 0.05 }}
                                className={`transition-all duration-200 ${
                                  index % 2 === 0
                                    ? "bg-[#181818]/50"
                                    : "bg-[#232323]/70"
                                }`}
                                role="row"
                              >
                                <td className="py-4 px-6 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <FaCalendar className="text-yellow-400 w-4 h-4" />
                                    <span className="text-[#F9FAFB] text-sm">
                                      {booking.date}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <FaBuilding className="text-yellow-400 w-4 h-4 flex-shrink-0" />
                                    <span className="text-[#F9FAFB] text-sm truncate max-w-[150px] sm:max-w-[300px]">
                                      {booking.listingName}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-right whitespace-nowrap">
                                  <span className="text-[#F9FAFB] text-sm">
                                    ₦{booking.amount.toLocaleString()}
                                  </span>
                                  <div className="mt-1 flex items-center justify-end gap-2 text-xs text-[#B0B0B0]">
                                    <FaCalendar className="w-3 h-3 text-yellow-400" />
                                    <span>30-day rental</span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-right whitespace-nowrap">
                                  <motion.span
                                    whileHover={{ scale: 1.1 }}
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                      booking.status === "success"
                                        ? "bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/40"
                                        : "bg-[#C084FC]/20 text-[#C084FC] border border-[#C084FC]/30"
                                    }`}
                                  >
                                    {booking.status === "success"
                                      ? "Paid"
                                      : "Pending"}
                                  </motion.span>
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap text-[#F9FAFB] text-xs">
                                  {booking._id
                                    ? booking._id.slice(0, 8) + "..."
                                    : "N/A"}
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap text-[#F9FAFB] text-xs">
                                  {booking.listing && booking.listing.address
                                    ? booking.listing.address
                                    : "N/A"}
                                </td>
                              </motion.tr>
                            ))}
                            {userStats.transactionHistory.length === 0 && (
                              <tr>
                                <td colSpan="6" className="text-center py-12">
                                  <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex flex-col items-center gap-4"
                                  >
                                    <div className="w-16 h-16 rounded-xl bg-yellow-300/20 border border-yellow-300/30 flex items-center justify-center">
                                      <FaHistory className="text-yellow-400 w-8 h-8" />
                                    </div>
                                    <p className="text-yellow-700 text-lg font-semibold">
                                      No booking history available
                                    </p>
                                  </motion.div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </motion.table>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {currentTransactions.map((booking, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-[#232323] rounded-xl p-4 border border-yellow-300/20 hover:border-yellow-300/40 shadow-md shadow-yellow-300/10 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-300/10 to-transparent" />
                    <div className="relative flex flex-col gap-2 mb-3">
                      <span className="text-[#F9FAFB] text-sm font-semibold">
                        {booking.listingName}
                      </span>
                      <span className="text-xs text-[#B0B0B0]">
                        Booking ID:{" "}
                        {booking._id ? booking._id.slice(0, 8) + "..." : "N/A"}
                      </span>
                      <span className="text-xs text-[#B0B0B0]">
                        Address:{" "}
                        {booking.listing && booking.listing.address
                          ? booking.listing.address
                          : "N/A"}
                      </span>
                      <span className="text-xs text-[#B0B0B0]">
                        Date: {booking.date}
                      </span>
                      <span className="text-xs text-[#B0B0B0]">
                        Amount: ₦{booking.amount.toLocaleString()}
                      </span>
                      <span className="text-xs text-[#B0B0B0]">
                        Status:{" "}
                        {booking.status === "success" ? "Paid" : "Pending"}
                      </span>
                    </div>
                  </motion.div>
                ))}
                {userStats.transactionHistory.length === 0 && (
                  <div className="text-center py-8">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-yellow-300/20 border border-yellow-300/30 flex items-center justify-center">
                        <FaHistory className="text-yellow-400 w-6 h-6" />
                      </div>
                      <p className="text-yellow-700 text-sm font-semibold">
                        No bookings yet
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Pagination Controls - Only Prev/Next */}
            {totalPages > 0 && (
              <div className="mt-6 flex justify-center items-center gap-4 z-10 relative">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#FBBF24] ${
                    currentPage === 1
                      ? "bg-[#1A1A1A]/50 text-[#666] cursor-not-allowed"
                      : "bg-[#1A1A1A]/90 text-[#FBBF24] hover:bg-[#FBBF24]/20 shadow-md"
                  }`}
                  aria-label="Previous page"
                  tabIndex={0}
                >
                  Previous
                </motion.button>
                <span className="text-[#B0B0B0] text-sm font-medium">
                  Page {currentPage} of {totalPages}
                </span>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#FBBF24] ${
                    currentPage === totalPages
                      ? "bg-[#1A1A1A]/50 text-[#666] cursor-not-allowed"
                      : "bg-[#1A1A1A]/90 text-[#FBBF24] hover:bg-[#FBBF24]/20 shadow-md"
                  }`}
                  aria-label="Next page"
                  tabIndex={0}
                >
                  Next
                </motion.button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default UserProfile;
