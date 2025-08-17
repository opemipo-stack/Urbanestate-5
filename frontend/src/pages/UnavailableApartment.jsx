import { useEffect, useState } from "react";
import { FaBuilding, FaExclamationCircle, FaSpinner, FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaTimes, FaDollarSign, FaBed, FaBath, FaRuler, FaInfoCircle, FaTags } from "react-icons/fa";
import { toast } from "react-hot-toast";
import ListingItem from "./Apartment";
import { useNavigate } from "react-router-dom";

export default function AvailableApartment() {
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
      console.log("Attempting to delete listing with ID:", listingId);
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/listing/delete/${listingId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${agentToken}`,
        },
      });

      console.log("Delete response status:", res.status);
      const text = await res.text();
      console.log("Raw response:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error(`Invalid JSON response: ${text.substring(0, 50)}...`);
      }

      if (data.success) {
        setApartments(apartments.filter(apt => apt._id !== listingId));
        toast.success("Listing deleted successfully");
      } else {
        toast.error(data.message || "Failed to delete listing");
      }
    } catch (error) {
      console.error("Error deleting listing:", error);
      toast.error(error.message || "Something went wrong while deleting the listing");
    }
  };

  useEffect(() => {
    const fetchAvailableApartments = async () => {
      console.log("Starting to fetch apartments...");
      setLoading(true);
      try {
        const agentToken = localStorage.getItem("agentToken");
        const userToken = localStorage.getItem("userToken");
        const headers = { "Content-Type": "application/json" };

        if (agentToken) {
          headers["Authorization"] = `Bearer ${agentToken}`;
        } else if (userToken) {
          headers["Authorization"] = `Bearer ${userToken}`;
        }

        console.log("Making request with headers:", headers);

        let endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/agent/unavailable-apartments`;

        const res = await fetch(endpoint, {
          method: "GET",
          headers: headers,
          credentials: 'include'
        });

        console.log("Response status:", res.status);

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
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

      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="animate-fade-in">
              <h3 className="text-2xl sm:text-3xl font-semibold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-2">
                Unavailable Apartments
              </h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {error && (
            <div className="bg-gradient-to-r from-gray-200/10 to-gray-200/10 p-4 rounded-xl border border-gray-200/20 flex items-center gap-3 mb-6 col-span-full animate-fade-in">
              <FaExclamationCircle className="text-gray-200 w-5 h-5 flex-shrink-0" />
              <p className="text-gray-200 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {currentApartments.map((listing, index) => (
            <ListingItem 
               key={listing._id} 
               listing={listing} 
               onDelete={handleDelete} 
            />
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
                  className={`p-2 rounded-lg ${
                    currentPage === 1
                      ? 'bg-black text-gray-600 cursor-not-allowed border border-yellow-400/20'
                      : 'bg-black text-yellow-400 hover:text-white hover:bg-yellow-400/20 border border-yellow-400/20 hover:border-yellow-400/40'
                  } transition-all duration-300`}
                  aria-label="Previous page"
                >
                  <FaChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2">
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
                          className={`min-w-[40px] h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                            currentPage === pageNumber
                              ? 'bg-yellow-600 text-black font-medium'
                              : 'bg-black text-gray-200 hover:text-white hover:bg-yellow-400/20 border border-yellow-400/20 hover:border-yellow-400/40'
                          }`}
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
                          className="w-10 text-gray-200 text-center select-none"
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
                  className={`p-2 rounded-lg ${
                    currentPage === totalPages
                      ? 'bg-black text-gray-600 cursor-not-allowed border border-yellow-400/20'
                      : 'bg-black text-yellow-400 hover:text-white hover:bg-yellow-400/20 border border-yellow-400/20 hover:border-yellow-400/40'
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