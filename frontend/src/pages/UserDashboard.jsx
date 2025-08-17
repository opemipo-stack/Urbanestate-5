import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaUser, FaBookmark, FaSignOutAlt, FaChevronRight, FaChevronLeft, FaUserCircle, FaTimes, FaBuilding } from "react-icons/fa";
import UserProfile from "./UserProfile";
import ListingItem from "./Apartment";

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [bookedApartments, setBookedApartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Calculate pagination values
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = bookedApartments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(bookedApartments.length / itemsPerPage);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Previous page
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Next page
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Handle navigation state
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  // Add navigation event listener
  useEffect(() => {
    const handleNavigation = (event) => {
      setActiveTab(event.detail);
    };

    window.addEventListener("userNavigation", handleNavigation);
    return () => window.removeEventListener("userNavigation", handleNavigation);
  }, []);

  // Fetch booked apartments when activeTab changes to "booked"
  useEffect(() => {
    if (activeTab === "booked") {
      setLoading(true);
      fetch(`${import.meta.env.VITE_BACKEND_URL}/api/booking/user-bookings`, {
        credentials: "include",
      })
        .then(async (res) => {
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.message || "Failed to fetch booked apartments");
          }
          return res.json();
        })
        .then((data) => {
          if (data.success && data.bookings) {
            const formattedBookings = data.bookings.map((booking) => ({
              _id: booking._id,
              date: booking.date,
              checkInDate: booking.checkInDate,
              checkOutDate: booking.checkOutDate,
              paymentStatus: booking.paymentStatus,
              listing: {
                _id: booking.listing?._id,
                name: booking.listing?.name,
                address: booking.listing?.address,
                regularPrice: booking.amount,
                images: booking.listing?.images || [],
                type: "booking",
                bedrooms: booking.listing?.bedrooms,
                bathrooms: booking.listing?.bathrooms,
                furnished: booking.listing?.furnished,
                parking: booking.listing?.parking,
                description: booking.listing?.description,
                userRef: booking.listing?.userRef,
                availabilityStatus: booking.listing?.availabilityStatus,
              },
            }));
            setBookedApartments(formattedBookings);

            if (location.state?.bookingId) {
              const bookingElement = document.getElementById(`booking-${location.state.bookingId}`);
              if (bookingElement) {
                bookingElement.scrollIntoView({ behavior: "smooth" });
                bookingElement.classList.add("highlight-booking");
              }
            }
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching booked apartments:", err);
          toast.error("Failed to load booked apartments");
          setBookedApartments([]);
          setLoading(false);
        });
    }
  }, [activeTab, location.state?.bookingId]);

  const handleLogout = () => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    })
      .then(() => {
        toast.success("Logged out successfully!");
        navigate("/");
      })
      .catch(() => {
        toast.error("Logout failed");
      });
  };

  const handleCheckoutClick = (bookingId) => {
    setSelectedBookingId(bookingId);
    setShowCancelModal(true);
  };

  const handleConfirmCheckout = async () => {
    if (!selectedBookingId) return;

    try {
      const checkResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/booking/user-bookings`, {
        credentials: "include",
      });

      if (!checkResponse.ok) {
        throw new Error("Failed to verify booking status");
      }

      const checkData = await checkResponse.json();
      const currentBooking = checkData.bookings.find((b) => b._id === selectedBookingId);

      if (!currentBooking) {
        throw new Error("Booking not found");
      }

      if (currentBooking.status === "Checked Out") {
        throw new Error("This booking has already been checked out");
      }

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/booking/checkout/${selectedBookingId}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to checkout");
      }

      setBookedApartments((prev) => prev.filter((booking) => booking._id !== selectedBookingId));

      const refreshResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/booking/user-bookings`, {
        credentials: "include",
      });

      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        if (refreshData.success && refreshData.bookings) {
          const formattedBookings = refreshData.bookings.map((booking) => ({
            _id: booking._id,
              date: booking.date,
              checkInDate: booking.checkInDate,
              checkOutDate: booking.checkOutDate,
              paymentStatus: booking.paymentStatus,
              listing: {
                _id: booking.listing?._id,
                name: booking.listing?.name,
                address: booking.listing?.address,
                regularPrice: booking.amount,
                images: booking?.listing?.images || [],
                type: "booking",
                bedrooms: booking?.listing?.bedrooms,
                bathrooms: booking?.listing?.bathrooms,
                furnished: booking?.listing?.furnished,
                parking: booking?.listing?.parking,
                description: booking?.listing?.description,
                userRef: booking?.listing?.userRef,
                availabilityStatus: booking?.listing?.availabilityStatus,
              }
          }));
          setBookedApartments(formattedBookings);
        }
      }

      toast.success("Checkout successful!");
      setShowCancelModal(false);
      setSelectedBookingId(null);
    } catch (error) {
      console.error("Error during checkout:", error);
      toast.error(error.message || "Checkout failed");
      setShowCancelModal(false);
      setSelectedBookingId(null);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return <UserProfile />;
      case "booked":
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-listing">
            <div className="mb-6">
              <div className="flex items-center gap-2">
                <FaBookmark className="w-8 h-8 text-[#FBBF24]" />
                <div>
                  <h2 className="text-3xl font-bold text-[#F9FAFB] letter-spacing-tight">Booked Apartments</h2>
                  <p className="text-[#B0B0B0] text-sm letter-spacing-wide">
                    Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, bookedApartments.length)} of {bookedApartments.length} bookings
                  </p>
                </div>
              </div>
            </div>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div>
              </div>
            ) : bookedApartments.length === 0 ? (
              <div className="bg-[#1A1A1A]/90 backdrop-blur-sm p-6 rounded-3xl border border-[#FBBF24]/20 shadow-lg shadow-[#FBBF24]/10 relative overflow-hidden animate-listing">
                <div className="relative flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-[#FBBF24]/20 border border-[#FBBF24]/30 flex items-center justify-center">
                    <FaBookmark className="text-[#FBBF24] w-7 h-7" />
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-lg font-semibold text-[#F9FAFB] letter-spacing-tight">No Bookings Yet</h3>
                    <p className="text-sm text-[#B0B0B0] mt-2 letter-spacing-wide">You haven't booked any apartments yet.</p>
                    <p className="text-sm text-[#B0B0B0] letter-spacing-wide">Check out our available apartments to make a booking.</p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentItems.map((booking, index) => (
                    <div
                      key={`booking-${booking._id}-${index}`}
                      id={`booking-${booking._id}`}
                      className="bg-[#1A1A1A]/90 backdrop-blur-sm rounded-3xl border border-[#FBBF24]/20 shadow-lg hover:shadow-xl hover:border-[#FBBF24]/50 transition-all duration-300 relative overflow-hidden"
                    >
                      <div className="relative">
                        <ListingItem 
                          key={`listing-${booking._id}-${index}`} 
                          listing={booking.listing} 
                          from="user-dashboard"
                        />
                        <div key={`details-${booking._id}-${index}`} className="p-4 border-t border-[#FBBF24]/20">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-[#B0B0B0] letter-spacing-wide">Booked on:</span>
                            <span className="text-[#F9FAFB]">{new Date(booking.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm mt-2">
                            <span className="text-[#B0B0B0] letter-spacing-wide">Check-out:</span>
                            <span className="text-[#F9FAFB]">
                              {booking.checkOutDate ? new Date(booking.checkOutDate).toLocaleDateString() : "Not specified"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm mt-2">
                            <span className="text-[#B0B0B0] letter-spacing-wide">Status:</span>
                            <span className={`${booking.paymentStatus === "success" ? "text-[#34D399]" : "text-[#C084FC]"} letter-spacing-wide`}>
                              {booking.paymentStatus === "success" ? "Paid" : "Pending"}
                            </span>
                          </div>
                          <div className="mt-4">
                            <button
                              onClick={() => handleCheckoutClick(booking._id)}
                              className="w-full py-2.5 px-4 bg-[#34D399]/10 hover:bg-[#34D399]/20 text-[#34D399] rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group border border-[#34D399]/20 hover:border-[#34D399]/30 hover:ring-2 hover:ring-[#34D399]/30"
                            >
                              <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                              </svg>
                              Checkout
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center items-center gap-4">
                    <button
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        currentPage === 1
                          ? "bg-[#1A1A1A]/50 text-[#666] cursor-not-allowed"
                          : "bg-[#1A1A1A]/90 text-[#FBBF24] hover:bg-[#FBBF24]/20 shadow-md"
                      }`}
                    >
                      <FaChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                      {[...Array(totalPages)].map((_, index) => (
                        <button
                          key={index}
                          onClick={() => paginate(index + 1)}
                          className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all duration-300 ${
                            currentPage === index + 1
                              ? "bg-[#FBBF24] text-[#000000] shadow-lg"
                              : "bg-[#1A1A1A]/50 text-[#FBBF24] hover:bg-[#FBBF24]/20"
                          }`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        currentPage === totalPages
                          ? "bg-[#1A1A1A]/50 text-[#666] cursor-not-allowed"
                          : "bg-[#1A1A1A]/90 text-[#FBBF24] hover:bg-[#FBBF24]/20 shadow-md"
                      }`}
                    >
                      <FaChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Navigation items for sidebar
  const navigationItems = [
    { id: "profile", icon: FaUserCircle, label: "Profile" },
    { id: "booked", icon: FaBookmark, label: "Booked Apartments" },
    { id: "available", icon: FaBuilding, label: "Available Apartments", path: "/public-available-apartments", external: true },
  ];

  return (
    <div className="min-h-screen bg-black text-[#F9FAFB] relative">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div
          className={`fixed top-0 left-0 h-full w-64 bg-black border-r border-[#FBBF24]/20 z-40 transform transition-transform duration-300 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0 md:mt-16 md:shadow-lg shadow-[#FBBF24]/10`}
        >
          <div className="p-6 border-b border-[#FBBF24]/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FBBF24]/20 border border-[#FBBF24]/30 flex items-center justify-center">
                <FaUserCircle className="w-6 h-6 text-[#FBBF24]" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[#F9FAFB] letter-spacing-tight">User Dashboard</h2>
                <p className="text-sm text-[#B0B0B0] mt-1 letter-spacing-wide">Welcome back!</p>
              </div>
            </div>
          </div>

          <nav className="mt-6">
            <div className="px-2 space-y-1">
              {navigationItems.map((item) => {
                console.log(`Rendering nav item: ${item.label}`); // Debug log
                return item.external ? (
                  <Link
                    key={item.id}
                    to={item.path}
                    className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg transition-all duration-300 text-[#B0B0B0] hover:bg-[#FBBF24]/10 hover:text-[#F9FAFB]"
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm truncate">{item.label}</span>
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg transition-all duration-300 ${
                      activeTab === item.id
                        ? "bg-[#FBBF24]/20 border border-[#FBBF24]/30 text-[#FBBF24]"
                        : "text-[#B0B0B0] hover:bg-[#FBBF24]/10 hover:text-[#F9FAFB]"
                    }`}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                onClick={() => {
                  handleLogout();
                  setIsSidebarOpen(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300 mt-6"
              >
                <FaSignOutAlt className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm truncate">Logout</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 pt-16 overflow-y-auto max-h-screen md:ml-64">
          <div className="max-w-full mx-auto">
            <div className="bg-[#1A1A1A]/90 backdrop-blur-sm rounded-3xl border border-[#FBBF24]/20 shadow-lg shadow-[#FBBF24]/10 animate-fade-in relative overflow-hidden">
              <div className="relative p-4 sm:p-6">{renderContent()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-[#1A1A1A]/90 backdrop-blur-sm rounded-3xl p-4 sm:p-8 w-full max-w-[95%] sm:max-w-md border border-[#FBBF24]/20 shadow-xl shadow-[#FBBF24]/10 relative overflow-hidden">
            <div className="relative text-center mb-4 sm:mb-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-[#FBBF24]/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <svg className="w-6 h-6 sm:w-10 sm:h-10 text-[#FBBF24]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#F9FAFB] letter-spacing-tight mb-2">Confirm Checkout</h3>
              <p className="text-[#B0B0B0] text-xs sm:text-sm letter-spacing-wide">Are you sure you want to checkout from this apartment?</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedBookingId(null);
                }}
                className="flex-1 py-2.5 sm:py-3 px-4 bg-[#1A1A1A]/50 hover:bg-[#1A1A1A]/70 text-[#F9FAFB] rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group border border-[#FBBF24]/20 hover:ring-2 hover:ring-[#FBBF24]/30"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="text-sm sm:text-base">Stay Longer</span>
              </button>
              <button
                onClick={handleConfirmCheckout}
                className="flex-1 py-2.5 sm:py-3 px-4 bg-gradient-to-r from-[#FBBF24] to-[#FBBF24]/80 hover:from-[#FBBF24]/80 hover:to-[#FBBF24]/60 text-[#000000] rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group border border-[#FBBF24]/20 hover:ring-2 hover:ring-[#FBBF24]/30"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm sm:text-base">Confirm Checkout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add highlight animation styles */}
      <style>
        {`
          @keyframes highlightBooking {
            0% { background-color: rgba(251, 191, 36, 0.3); border-color: rgba(251, 191, 36, 0.5); }
            50% { background-color: rgba(251, 191, 36, 0.5); border-color: rgba(251, 191, 36, 0.7); }
            100% { background-color: rgba(26, 26, 26, 0.9); border-color: rgba(251, 191, 36, 0.2); }
          }
          .highlight-booking {
            animation: highlightBooking 2.5s ease-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.5s ease-out;
          }
        `}
      </style>
    </div>
  );
};

export default UserDashboard;