import { useEffect, useState } from "react";
import { FaBuilding, FaExclamationCircle, FaSpinner, FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaTimes, FaDollarSign, FaBed, FaBath, FaRuler, FaInfoCircle, FaTags } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AvailableApartments() {
  const [apartments, setApartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;
  const navigate = useNavigate();

  const handleDelete = async (listingId) => {
    const agentToken = localStorage.getItem("agentToken");
    
    if (!agentToken) {
      toast.error("Only agents can delete listings");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this listing?")) {
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/listing/delete/${listingId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${agentToken}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setApartments(apartments.filter(apt => apt._id !== listingId));
        toast.success("Listing deleted successfully");
      } else {
        toast.error(data.message || "Failed to delete listing");
      }
    } catch (error) {
      console.error("Error deleting listing:", error);
      toast.error("Something went wrong while deleting the listing");
    }
  };

  useEffect(() => {
    const fetchAvailableApartments = async () => {
      console.log("Starting to fetch apartments...");
      setLoading(true);
      try {
        const agentToken = localStorage.getItem("agentToken");
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));

        if (!agentToken || !currentUser) {
          toast.error("Please login as an agent to view your listings");
          navigate("/login");
          return;
        }

        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/agent/available-apartments`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${agentToken}`
          }
        });

        console.log("Response status:", res.status);

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log("Response data:", data);

        if (data.success === false) {
          throw new Error(data.message || "Failed to fetch apartments");
        }

        if (Array.isArray(data.data)) {
          setApartments(data.data);
          setError(null);
        } else {
          console.error("Unexpected data format:", data);
          throw new Error("Invalid data format received");
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setError(error.message || "Failed to fetch apartments");
        setApartments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailableApartments();
  }, [navigate]);

  const totalPages = Math.ceil(apartments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentApartments = apartments.slice(startIndex, endIndex);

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

  const paginate = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-[60vh]">
            <FaSpinner className="animate-spin text-4xl text-yellow-400" />
            </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen py-4 sm:py-8 bg-black">
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.02] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/[0.02] via-transparent to-yellow-600/[0.02] animate-gradient" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="animate-fade-in">
              <h3 className="text-2xl sm:text-3xl font-semibold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-2">
            Available Apartments
          </h3>
              <p className="text-sm text-gray-200">Find your perfect living space</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {error && (
            <div className="bg-gradient-to-r from-gray-200/10 to-gray-200/10 p-4 rounded-xl border border-gray-200/20 flex items-center gap-3 mb-6 col-span-full animate-fade-in">
              <FaExclamationCircle className="text-gray-200 w-5 h-5 flex-shrink-0" />
              <p className="text-gray-200 text-sm sm:text-base">{error}</p>
      </div>
          )}

          {currentApartments.map((listing, index) => (
            <div
              key={listing._id}
              className="group bg-black backdrop-blur-md rounded-xl overflow-hidden border border-yellow-400/20 hover:border-yellow-400/40 hover:shadow-lg hover:shadow-yellow-400/10 transition-all duration-300 animate-slide-up-delay-0"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={listing.images?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80'}
                  alt={listing.name || 'Apartment'}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-yellow-400/20">
                  <span className="text-white text-sm font-medium">₦{listing.regularPrice?.toLocaleString() || '0'}</span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <FaMapMarkerAlt className="text-yellow-400 w-4 h-4" />
                  <span className="text-gray-300 text-sm truncate">{listing.address || 'Location not specified'}</span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-2 hover:text-yellow-400 transition-colors duration-300">
                  {listing.name || 'Unnamed Property'}
                </h3>

                <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                  {listing.description || 'No description available'}
                </p>

                <div className="flex flex-wrap gap-2 mb-5">
                  <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
                    <FaBed className="text-yellow-400 w-3 h-3" />
                    <span className="text-gray-300 text-xs">{listing.bedrooms || 0} Beds</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
                    <FaBath className="text-yellow-400 w-3 h-3" />
                    <span className="text-gray-300 text-xs">{listing.bathrooms || 0} Baths</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-yellow-400/10 rounded-full px-3 py-1.5 border border-yellow-400/20">
                    <FaTags className="text-yellow-400 w-3 h-3" />
                    <span className="text-gray-300 text-xs">{listing.category || 'Uncategorized'}</span>
              </div>
        </div>

          <button
                  onClick={() => navigate(`/listing/${listing._id}`)}
                  className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-md hover:shadow-yellow-400/30"
                >
                  View Details
                </button>

                {localStorage.getItem("agentToken") && (
                  <div className="mt-3 pt-3 border-t border-yellow-400/20">
                    <button
                      onClick={() => handleDelete(listing._id)}
                      className="w-full px-4 py-2 bg-gray-200/10 text-gray-200 text-xs font-medium rounded-xl border border-gray-200/20 hover:bg-gray-200/20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-200/40 focus:ring-offset-2 focus:ring-offset-black active:scale-95 group"
                    >
                      <span className="flex items-center justify-center gap-1.5">
                        <FaTimes className="w-3 h-3" />
                        <span>Delete Property</span>
                      </span>
                    </button>
              </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 border-t border-yellow-400/20 pt-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-gray-200 text-sm">
                Showing <span className="text-white font-medium">{startIndex + 1}</span> to{" "}
                <span className="text-white font-medium">{Math.min(endIndex, apartments.length)}</span> of{" "}
                <span className="text-white font-medium">{apartments.length}</span> properties
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-full ${
                    currentPage === 1
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-800 text-yellow-400 hover:text-white hover:bg-yellow-400/20'
                  } transition-all duration-300`}
                  aria-label="Previous page"
                >
                  <FaChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    if (
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                    ) {
                      return (
                <button
                          key={pageNumber}
                          onClick={() => paginate(pageNumber)}
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            currentPage === pageNumber
                              ? 'bg-yellow-600 text-black font-medium'
                              : 'bg-gray-800 text-gray-300 hover:text-white hover:bg-yellow-400/20'
                          } transition-all duration-300`}
                          aria-label={`Page ${pageNumber}`}
                          aria-current={currentPage === pageNumber ? 'page' : undefined}
                        >
                          {pageNumber}
                </button>
                      );
                    } else if (
                      (pageNumber === currentPage - 2 && currentPage > 3) ||
                      (pageNumber === currentPage + 2 && currentPage < totalPages - 2)
                    ) {
                      return (
                        <span
                          key={pageNumber}
                          className="w-10 text-gray-400 text-center"
                        >
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>
                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-full ${
                    currentPage === totalPages
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-800 text-yellow-400 hover:text-white hover:bg-yellow-400/20'
                  } transition-all duration-300`}
                  aria-label="Next page"
                >
                  <FaChevronRight className="w-5 h-5" />
                </button>
              </div>
          </div>
        </div>
      )}
    </div>
    </main>
  );
}