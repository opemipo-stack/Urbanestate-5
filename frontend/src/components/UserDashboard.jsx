import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaUser,
  FaBookmark,
  FaSignOutAlt,
  FaChevronRight,
  FaChevronLeft,
  FaChevronDown,
  FaUserCircle,
} from "react-icons/fa";
import UserProfile from "./UserProfile";
import ListingItem from "./Apartment";
import SigninAgent from "./SigninAgent";
import BookedListingItem from "../components/BookedListingItem";

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [bookedApartments, setBookedApartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const navigate = useNavigate();

  // Calculate pagination values
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = bookedApartments.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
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

  // Add navigation event listener
  useEffect(() => {
    const handleNavigation = (event) => {
      setActiveTab(event.detail);
    };

    window.addEventListener("userNavigation", handleNavigation);
    return () => window.removeEventListener("userNavigation", handleNavigation);
  }, []);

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
          console.log("Booked apartments data:", data);
          if (data.success && data.bookings) {
            const formattedBookings = data.bookings.map((booking) => ({
              _id: booking._id,
              bookingDate: new Date(booking.date).toLocaleDateString(),
              paymentStatus: booking.paymentStatus,
              amount: booking.amount,
              listing: {
                _id: booking.listingId,
                name: booking.listingName,
                address: booking.listingAddress,
                regularPrice: booking.amount,
                images: booking.listingImages || [],
                bedrooms: booking.bedrooms,
                bathrooms: booking.bathrooms,
                type: booking.propertyType,
              },
            }));
            setBookedApartments(formattedBookings);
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
  }, [activeTab]);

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

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return <UserProfile />;
      case "booked":
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-[#D4AF37]/10 to-transparent blur-3xl"></div>
              <div className="relative flex items-center gap-3">
                <FaBookmark className="w-8 h-8 text-[#D4AF37] animate-pulse" />
                <div>
                  <h2 className="text-2xl font-bold text-[#F9FAFB] mb-1">
                    Booked Apartments
                  </h2>
                  <p className="text-[#9CA3AF] text-sm">
                    Showing {indexOfFirstItem + 1}-
                    {Math.min(indexOfLastItem, bookedApartments.length)} of{" "}
                    {bookedApartments.length} bookings
                  </p>
                </div>
              </div>
            </div>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6366F1]"></div>
              </div>
            ) : bookedApartments.length === 0 ? (
              <div className="group backdrop-blur-xl bg-gradient-to-br from-[#030712]/40 via-[#0F172A]/30 to-[#1E293B]/40 p-6 rounded-xl border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[#6366F1]/5 transition-all duration-500 hover:scale-[1.02]">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#D4AF37]/20 via-[#D4AF37]/10 to-transparent border border-[#D4AF37]/20 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-500">
                    <FaBookmark className="text-[#D4AF37] w-7 h-7 transform group-hover:rotate-12 transition-transform duration-500" />
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-lg font-medium text-[#F9FAFB]/90 group-hover:text-[#F9FAFB] transition-colors duration-300">
                      No Bookings Yet
                    </h3>
                    <p className="text-sm text-[#9CA3AF] mt-2">
                      You haven't booked any apartments yet.
                    </p>
                    <p className="text-sm text-[#9CA3AF]">
                      Check out our available apartments to make a booking.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentItems.map((booking) => (
                    <BookedListingItem key={booking._id} booking={booking} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center items-center gap-4">
                    <button
                      key="prev-page"
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className={`p-2 rounded-lg ${
                        currentPage === 1
                          ? "bg-[#1A2137]/40 text-gray-500 cursor-not-allowed"
                          : "bg-[#1A2137] text-[#D4AF37] hover:bg-[#1A2137]/80"
                      } transition-all duration-300`}
                    >
                      <FaChevronLeft className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-2">
                      {[...Array(totalPages)].map((_, index) => (
                        <button
                          key={`page-${index + 1}`}
                          onClick={() => paginate(index + 1)}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                            currentPage === index + 1
                              ? "bg-[#D4AF37] text-[#030712]"
                              : "bg-[#1A2137] text-[#D4AF37] hover:bg-[#1A2137]/80"
                          }`}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>

                    <button
                      key="next-page"
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className={`p-2 rounded-lg ${
                        currentPage === totalPages
                          ? "bg-[#1A2137]/40 text-gray-500 cursor-not-allowed"
                          : "bg-[#1A2137] text-[#D4AF37] hover:bg-[#1A2137]/80"
                      } transition-all duration-300`}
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#030712] via-[#0F172A] to-[#1E293B] text-white relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.02] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.02] via-transparent to-purple-500/[0.02] animate-gradient" />

      <div className="flex">
        {/* Sidebar - Hidden on mobile */}
        <div className="hidden lg:block w-64 xl:w-72 bg-[#0F1629]/40 backdrop-blur-xl border-r border-white/5 shadow-2xl overflow-y-auto">
          <div className="p-6 border-b border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#F0B341] flex items-center justify-center">
                <FaUserCircle className="w-6 h-6 text-[#030712]" />
              </div>
              <div>
                <h2 className="text-xl font-semibold bg-gradient-to-r from-[#D4AF37] to-[#F0B341] bg-clip-text text-transparent">
                  User Dashboard
                </h2>
                <p className="text-sm text-[#9CA3AF] mt-1">Welcome back!</p>
              </div>
            </div>
          </div>

          <nav className="mt-6">
            <div className="px-4 space-y-2">
              {[
                { id: "profile", icon: FaUserCircle, label: "Profile" },
                { id: "booked", icon: FaBookmark, label: "Booked Apartments" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-300 ${
                    activeTab === item.id
                      ? "bg-gradient-to-r from-[#D4AF37]/20 to-transparent border border-[#D4AF37]/20 text-[#D4AF37]"
                      : "text-[#9CA3AF] hover:bg-white/5 hover:text-[#F9FAFB]"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300 mt-8"
              >
                <FaSignOutAlt className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          <div className="max-w-full mx-auto">
            <div className="bg-[#0F1629]/40 backdrop-blur-xl rounded-2xl border border-white/5 shadow-2xl">
              <div className="p-4 sm:p-6">{renderContent()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
