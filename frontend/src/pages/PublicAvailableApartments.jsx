import { useEffect, useState, useCallback } from "react";
import { FaBuilding, FaExclamationCircle, FaSpinner, FaChevronLeft, FaChevronRight, FaSearch, FaTimes, FaBed, FaMoneyBillWave, FaFilter, FaHome } from "react-icons/fa";
import { useNavigate, Link, useLocation } from "react-router-dom";
import ListingCard from '../components/ListingCard';
import Footer from "../components/Footer";

export default function PublicAvailableApartments() {
  const [apartments, setApartments] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 9;
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = localStorage.getItem("userToken") && localStorage.getItem("userRole") === "user";

  // Filter state
  const [filters, setFilters] = useState({
    search: "",
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
    bathrooms: "",
    category: "",
    furnished: "",
    parking: "",
    type: "", // rent or sale
  });

  // Debounced fetch function
  const fetchAvailableApartments = useCallback(async (currentFilters, page) => {
    console.log("Starting to fetch apartments...");
    setIsFetching(true);
    try {
      // Remove empty filters
      const cleanFilters = Object.fromEntries(
        Object.entries(currentFilters).filter(([_, value]) => value !== "")
      );

      const queryParams = new URLSearchParams({
        ...cleanFilters,
        page,
        limit: itemsPerPage,
      }).toString();

      const url = `${import.meta.env.VITE_BACKEND_URL}/api/user/available-apartments${queryParams ? `?${queryParams}` : ''}`;
      console.log("Fetching URL:", url);

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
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
        setTotalPages(data.pagination.totalPages);
        setTotalItems(data.pagination.totalItems);
        setError(null);
      } else {
        console.error("Unexpected data format:", data);
        throw new Error("Invalid data format received");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setError(error.message || "Failed to fetch apartments");
      setApartments([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setIsFetching(false);
    }
  }, []);

  // Debounce logic for filters
  useEffect(() => {
    const handler = setTimeout(() => {
      setCurrentPage(1); // Reset to page 1 when filters change
      fetchAvailableApartments(filters, 1);
    }, 300);

    return () => clearTimeout(handler);
  }, [filters, fetchAvailableApartments]);

  // Fetch on page change or navigate
  useEffect(() => {
    fetchAvailableApartments(filters, currentPage);
  }, [currentPage, navigate, fetchAvailableApartments]);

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

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      bathrooms: "",
      category: "",
      furnished: "",
      parking: "",
      type: "",
    });
  };

  const getBreadcrumbs = () => {
    const breadcrumbs = [
      { label: 'Home', path: '/', icon: FaHome }
    ];

    // Only add Dashboard if user is logged in
    if (isLoggedIn) {
      breadcrumbs.push({ 
        label: 'Dashboard', 
        path: '/dashboard', 
        icon: FaBuilding 
      });
    }

    // Always add Available Apartments as the last item
    breadcrumbs.push({ 
      label: 'Available Apartments', 
      path: '/public-available-apartments',
      icon: FaBuilding 
    });

    return breadcrumbs;
  };

  return (
    <main className="min-h-screen py-4 sm:py-8 bg-black">
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.02] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/[0.02] via-transparent to-yellow-600/[0.02] animate-gradient" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Enhanced Breadcrumbs */}
        <div className="mb-8">
          <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
            {getBreadcrumbs().map((crumb, index) => (
              <div key={crumb.path} className="flex items-center group">
                {index > 0 && (
                  <FaChevronRight className="w-3 h-3 mx-1 sm:mx-2 text-gray-500 group-hover:text-yellow-400 transition-colors duration-300" />
                )}
                <Link
                  to={crumb.path}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-all duration-300 ${
                    index === getBreadcrumbs().length - 1
                      ? "bg-gradient-to-r from-yellow-400/10 to-yellow-600/10 text-yellow-400 border border-yellow-400/20 shadow-lg shadow-yellow-400/5"
                      : "text-gray-400 hover:bg-white/5 hover:text-yellow-400"
                  }`}
                >
                  {crumb.icon && (
                    <crumb.icon 
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                        index === getBreadcrumbs().length - 1 
                          ? "text-yellow-400" 
                          : "text-gray-400 group-hover:text-yellow-400"
                      } transition-colors duration-300`} 
                    />
                  )}
                  <span className="text-xs sm:text-sm font-medium whitespace-nowrap">{crumb.label}</span>
                </Link>
              </div>
            ))}
          </nav>
        </div>

        <div className="relative mb-6 sm:mb-8">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mb-6">
            <div className="animate-fade-in">
              <h3 className="text-2xl sm:text-3xl font-semibold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent mb-2">
                Available Apartments
              </h3>
              <p className="text-sm text-gray-200">Find your perfect living space</p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-400/10 text-yellow-400 rounded-lg hover:bg-yellow-400/20 transition-all duration-300"
            >
              <FaFilter className="w-4 h-4" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-center">
                <FaSearch className="absolute left-4 text-yellow-400 group-hover:text-yellow-300 transition-colors duration-300 w-5 h-5" />
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Search apartments by name or location..."
                  className="w-full pl-12 pr-12 py-3 bg-gray-800/80 text-white rounded-xl border border-gray-700/50 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none transition-all duration-300 placeholder-gray-400 text-sm sm:text-base"
                />
                {isFetching ? (
                  <FaSpinner className="absolute right-12 text-yellow-400 animate-spin w-5 h-5" />
                ) : (
                  filters.search && (
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, search: "" }))}
                      className="absolute right-4 text-gray-400 hover:text-yellow-400 transition-colors duration-300"
                      aria-label="Clear search"
                    >
                      <FaTimes className="w-5 h-5" />
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Filter Section */}
          {showFilters && (
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 mb-6 border border-yellow-400/20 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Price Range</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      name="minPrice"
                      value={filters.minPrice}
                      onChange={handleFilterChange}
                      placeholder="Min"
                      className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                    />
                    <input
                      type="number"
                      name="maxPrice"
                      value={filters.maxPrice}
                      onChange={handleFilterChange}
                      placeholder="Max"
                      className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Bedrooms</label>
                  <select
                    name="bedrooms"
                    value={filters.bedrooms}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                  >
                    <option value="">Any</option>
                    {[1, 2, 3, 4, 5].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Bedroom' : 'Bedrooms'}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Bathrooms</label>
                  <select
                    name="bathrooms"
                    value={filters.bathrooms}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                  >
                    <option value="">Any</option>
                    {[1, 2, 3, 4].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Bathroom' : 'Bathrooms'}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Category</label>
                  <select
                    name="category"
                    value={filters.category}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                  >
                    <option value="">Any</option>
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Villa">Villa</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Type</label>
                  <select
                    name="type"
                    value={filters.type}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                  >
                    <option value="">Any</option>
                    <option value="rent">For Rent</option>
                    <option value="sale">For Sale</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Furnished</label>
                  <select
                    name="furnished"
                    value={filters.furnished}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                  >
                    <option value="">Any</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">Parking</label>
                  <select
                    name="parking"
                    value={filters.parking}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 outline-none"
                  >
                    <option value="">Any</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors duration-300"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {error && (
            <div className="bg-gradient-to-r from-gray-200/10 to-gray-200/10 p-4 rounded-xl border border-gray-200/20 flex items-center gap-3 mb-6 col-span-full animate-fade-in">
              <FaExclamationCircle className="text-gray-200 w-5 h-5 flex-shrink-0" />
              <p className="text-gray-200 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {apartments.length === 0 && !error && !isFetching && (
            <div className="col-span-full text-center text-gray-200">
              No apartments found.
            </div>
          )}

          {apartments.map((listing, index) => (
            <ListingCard key={listing._id} listing={listing} index={index} />
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 border-t border-yellow-400/20 pt-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-gray-200 text-sm">
                Showing{" "}
                <span className="text-white font-medium">
                  {(currentPage - 1) * itemsPerPage + 1}
                </span>{" "}
                to{" "}
                <span className="text-white font-medium">
                  {Math.min(currentPage * itemsPerPage, totalItems)}
                </span>{" "}
                of <span className="text-white font-medium">{totalItems}</span>{" "}
                properties
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-full ${
                    currentPage === 1
                      ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                      : "bg-gray-800 text-yellow-400 hover:text-white hover:bg-yellow-400/20"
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
                              ? "bg-yellow-600 text-black font-medium"
                              : "bg-gray-800 text-gray-300 hover:text-white hover:bg-yellow-400/20"
                          } transition-all duration-300`}
                          aria-label={`Page ${pageNumber}`}
                          aria-current={currentPage === pageNumber ? "page" : undefined}
                        >
                          {pageNumber}
                        </button>
                      );
                    } else if (
                      (pageNumber === currentPage - 2 && currentPage > 3) ||
                      (pageNumber === currentPage + 2 && currentPage < totalPages - 2)
                    ) {
                      return (
                        <span key={pageNumber} className="w-10 text-gray-400 text-center">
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
                      ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                      : "bg-gray-800 text-yellow-400 hover:text-white hover:bg-yellow-400/20"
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
      <div className="mt-12">
        <Footer />
      </div>
    </main>
  );
}