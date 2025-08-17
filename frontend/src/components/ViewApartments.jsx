import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Link } from 'react-router-dom';
import { MdLocationOn, MdVerified } from 'react-icons/md';
import { FaBed, FaBath, FaHome, FaSearch, FaFilter, FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaRuler, FaMoneyBillWave, FaUserTie, FaRegHeart, FaHeart, FaEye, FaSort, FaEllipsisV, FaCheck, FaTimes, FaEnvelope } from 'react-icons/fa';

export default function ViewApartments() {
  const [apartments, setApartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [showQuickView, setShowQuickView] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const itemsPerPage = 10;

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");
    if (!adminToken) {
      toast.error("Please sign in as admin");
      return;
    }
    fetchApartments();
  }, [filter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchTerm]);

  const fetchApartments = async () => {
    try {
      setLoading(true);
      const adminToken = localStorage.getItem("adminToken");
      let endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/admin/apartments`;
      
      if (filter === "available") {
        endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/admin/available-apartments`;
      } else if (filter === "unavailable") {
        endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/admin/unavailable-apartments`;
      }

      const response = await fetch(endpoint, {
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}` 
        },
      });
      
      const data = await response.json();

      if (response.status === 403) {
        toast.error("Access denied. Please sign in again.");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("userRole");
        window.location.href = "/admin-signin";
        return;
      }

      if (response.status === 404) {
        setApartments([]);
        toast.info(data.message || "No apartments found for the selected filter");
        return;
      }
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch apartments');
      }

      const processedApartments = (Array.isArray(data) ? data : []).map(apartment => ({
        ...apartment,
        images: apartment.images?.map(url => 
          url.startsWith('http') ? url : `${import.meta.env.VITE_BACKEND_URL}/${url.replace(/\\/g, '/')}`
        ) || [],
        agent: apartment.userRef
      }));

      setApartments(processedApartments);
    } catch (error) {
      console.error("Error fetching apartments:", error);
      toast.error(error.message || "Failed to fetch apartments");
      setApartments([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (id) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });
  };

  const handleQuickView = (apartment) => {
    setSelectedApartment(apartment);
    setShowQuickView(true);
  };

  const QuickViewModal = () => {
    if (!selectedApartment) return null;

    return (
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.9)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={() => setShowQuickView(false)}>
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', border: '1px solid rgba(254, 204, 0, 0.2)', borderRadius: '16px', width: '100%', maxWidth: '1024px', margin: '16px', overflow: 'hidden', boxShadow: '0 4px 30px rgba(254, 204, 0, 0.1)', animation: 'fadeIn 0.5s ease-out' }} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Image Gallery */}
            <div style={{ position: 'relative' }}>
              <div style={{ paddingTop: '56.25%', overflow: 'hidden', borderTopLeftRadius: '16px' }}>
                <img
                  src={selectedApartment.images?.[0] || 'https://53.fs1.hubspotusercontent-na1.net/hub/53/hubfs/Sales_Blog/real-estate-business-compressor.jpg'}
                  alt={selectedApartment.name}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s', transform: 'scale(1)' }}
                  onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                />
                {selectedApartment.isVerified && (
                  <div style={{ position: 'absolute', top: '16px', right: '16px', padding: '4px 12px', backgroundColor: 'rgba(254, 204, 0, 0.2)', backdropFilter: 'blur(4px)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MdVerified style={{ color: '#FECC00', width: '16px', height: '16px' }} />
                    <span style={{ color: '#FECC00', fontSize: '14px', fontWeight: '500' }}>Verified</span>
                  </div>
                )}
              </div>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent)', opacity: 0.6 }}></div>
            </div>

            {/* Details */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#FFFFFF', marginBottom: '8px', transition: 'color 0.3s' }}>
                  {selectedApartment.name}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#D1D5DB' }}>
                  <FaMapMarkerAlt style={{ color: '#FECC00' }} />
                  <span>{selectedApartment.address}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '16px', borderRadius: '12px', transition: 'background-color 0.3s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FECC00', marginBottom: '4px' }}>
                    <FaRuler style={{ transition: 'transform 0.3s' }} />
                    <span style={{ fontSize: '14px' }}>Size</span>
                  </div>
                  <p style={{ color: '#FFFFFF' }}>{selectedApartment.size || 'N/A'} sqft</p>
                </div>
                <div style={{ backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '16px', borderRadius: '12px', transition: 'background-color 0.3s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FECC00', marginBottom: '4px' }}>
                    <FaMoneyBillWave style={{ transition: 'transform 0.3s' }} />
                    <span style={{ fontSize: '14px' }}>Price</span>
                  </div>
                  <p style={{ color: '#FFFFFF' }}>₦{selectedApartment.regularPrice?.toLocaleString()}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '8px 16px', borderRadius: '12px', transition: 'background-color 0.3s' }}>
                    <FaBed style={{ color: '#FECC00', transition: 'transform 0.3s' }} />
                    <span style={{ color: '#FFFFFF' }}>{selectedApartment.bedrooms} Beds</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '8px 16px', borderRadius: '12px', transition: 'background-color 0.3s' }}>
                    <FaBath style={{ color: '#FECC00', transition: 'transform 0.3s' }} />
                    <span style={{ color: '#FFFFFF' }}>{selectedApartment.bathrooms} Baths</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'background-color 0.3s' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.3s' }}>
                    <span style={{ color: '#FFFFFF', fontSize: '20px', fontWeight: '600' }}>{selectedApartment.agent?.username.
                    charAt(0).toUpperCase()}</span>
                  </div>
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <p style={{ color: '#FFFFFF', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedApartment.agent?.username || 'Unknown Agent'}
                      </p>
                      {selectedApartment.agent?.isVerified && (
                        <div style={{ backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '4px', borderRadius: '9999px' }}>
                          <MdVerified style={{ color: '#FECC00', width: '16px', height: '16px' }} />
                        </div>
                      )}
                    </div>
                    {selectedApartment.agent?.email && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#D1D5DB', marginTop: '4px', fontSize: '14px' }}>
                        <FaEnvelope style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedApartment.agent.email}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#D1D5DB', marginTop: '4px', fontSize: '12px' }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '9999px',
                        backgroundColor:
                          selectedApartment.agent?.status === 'approved' ? '#FECC00' :
                          selectedApartment.agent?.status === 'pending' ? '#FECC00' :
                          '#EF4444'
                      }}></div>
                      <span style={{ textTransform: 'capitalize' }}>{selectedApartment.agent?.status || 'unknown'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)' }}>
                <p style={{ color: '#D1D5DB', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{selectedApartment.description}</p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px' }}>
                <button
                  onClick={() => setShowQuickView(false)}
                  style={{ padding: '8px 16px', backgroundColor: 'rgba(254, 204, 0, 0.1)', color: '#D1D5DB', borderRadius: '8px', transition: 'background-color 0.3s' }}
                >
                  Close
                </button>
                <Link 
                  to={`/listing/${selectedApartment._id}`}
                  style={{ padding: '8px 24px', background: 'linear-gradient(to right, #FECC00, #F4E4B2)', color: '#000000', borderRadius: '8px', transition: 'all 0.3s', boxShadow: '0 0 0 rgba(254, 204, 0, 0)' }}
                  onMouseOver={e => e.currentTarget.style.boxShadow = '0 0 20px rgba(254, 204, 0, 0.2)'}
                  onMouseOut={e => e.currentTarget.style.boxShadow = '0 0 0 rgba(254, 204, 0, 0)'}
                >
                  View Full Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortApartments = (apartmentsToSort) => {
    return [...apartmentsToSort].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (sortField === "regularPrice") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }
      
      if (sortField === "createdAt") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  };

  const filteredApartments = apartments.filter(apartment => {
    if (!apartment) return false;
    const searchLower = searchTerm.toLowerCase();
    return (
      apartment.name?.toLowerCase().includes(searchLower) ||
      apartment.description?.toLowerCase().includes(searchLower) ||
      apartment.category?.toLowerCase().includes(searchLower) ||
      apartment.address?.toLowerCase().includes(searchLower)
    );
  });

  const totalPages = Math.ceil(filteredApartments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentApartments = filteredApartments.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '256px' }}>
        <div style={{ animation: 'spin 1s linear infinite', borderRadius: '9999px', width: '64px', height: '64px', border: '2px solid transparent', borderTop: '2px solid #FECC00', borderBottom: '2px solid #FECC00' }}></div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '85rem', margin: '0 auto', padding: '24px 12px', minHeight: '100vh', backgroundColor: '#000000' }}>
      {/* Section Header */}
      <div style={{ padding: '16px 24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', backdropFilter: 'blur(4px)', borderRadius: '9999px', border: '1px solid rgba(254, 204, 0, 0.2)', marginBottom: '12px', animation: 'fadeIn 0.5s ease-out' }}>
          <div style={{ width: '6px', height: '6px', backgroundColor: '#FECC00', borderRadius: '9999px', marginRight: '8px', animation: 'pulse 2s infinite' }}></div>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#FFFFFF' }}>
            Property Management
          </span>
        </div>

        <h2 style={{ fontSize: '36px', fontWeight: '700', color: '#FFFFFF', marginBottom: '8px', animation: 'fadeIn 0.5s ease-out' }}>
          View Apartments
        </h2>
        <p style={{ color: '#D1D5DB', fontSize: '16px', maxWidth: '512px', animation: 'fadeIn 0.7s ease-out' }}>
          Monitor and manage all property listings from one central dashboard.
        </p>
              </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', padding: '16px', marginBottom: '32px' }}>
        {/* Available Properties Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.5s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaHome style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Available Properties</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {apartments.filter(a => a.availabilityStatus === "Available").length}
              </p>
            </div>
          </div>
                </div>

        {/* Average Price Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.7s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaMoneyBillWave style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
                </div>
                <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Average Price</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                      ₦{Math.round(apartments.reduce((acc, apt) => acc + (apt.regularPrice || 0), 0) / apartments.length).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

        {/* Unavailable Properties Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.9s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaHome style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
                </div>
                <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Unavailable Properties</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                      {apartments.filter(a => a.availabilityStatus !== "Available").length}
                    </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', borderRadius: '16px', border: '1px solid rgba(254, 204, 0, 0.2)', padding: '16px', marginBottom: '32px', boxShadow: '0 4px 30px rgba(254, 204, 0, 0.1)', animation: 'fadeIn 0.5s ease-out', transition: 'all 0.3s' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
          {/* Search Bar */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '288px' }}>
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: '12px', display: 'flex', alignItems: 'center', pointerEvents: 'none', transition: 'transform 0.3s' }}>
              <FaSearch style={{ color: '#FECC00', width: '14px', height: '14px' }} />
            </div>
            <input
              type="text"
              placeholder="Search properties..."
              style={{ width: '100%', padding: '8px 36px 8px 36px', borderRadius: '8px', backgroundColor: 'rgba(0, 0, 0, 0.5)', border: '1px solid rgba(254, 204, 0, 0.2)', color: '#FFFFFF', outline: 'none', transition: 'all 0.3s', fontSize: '14px', boxShadow: '0 0 0 rgba(254, 204, 0, 0)' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.5)'}
              onBlur={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                style={{ position: 'absolute', top: 0, bottom: 0, right: '12px', display: 'flex', alignItems: 'center' }}
              >
                <FaTimes style={{ color: '#D1D5DB', transition: 'all 0.3s', width: '14px', height: '14px' }}
                  onMouseOver={e => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseOut={e => e.currentTarget.style.color = '#D1D5DB'}
                />
              </button>
            )}
          </div>

          {/* Filter Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            {['all', 'available', 'unavailable'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  textTransform: 'capitalize',
                  transition: 'all 0.3s',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  ...(filter === status
                    ? { background: 'linear-gradient(to right, #FECC00, #F4E4B2)', color: '#000000', boxShadow: '0 0 20px rgba(254, 204, 0, 0.2)', transform: 'scale(1.05)' }
                    : { backgroundColor: 'rgba(0, 0, 0, 0.5)', color: '#D1D5DB', border: '1px solid rgba(254, 204, 0, 0.2)' })
                }}
              >
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '9999px',
                  backgroundColor: status === 'available' ? '#FECC00' : status === 'unavailable' ? '#EF4444' : '#FECC00'
                }}></div>
                {status}
              </button>
            ))}
          </div>

          {/* Sort Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
            <span style={{ color: '#D1D5DB', fontSize: '12px' }}>Sort by:</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { field: "name", label: "Name" },
                { field: "regularPrice", label: "Price" },
                { field: "createdAt", label: "Date" }
              ].map(({ field, label }) => (
                <button
                  key={field}
                  onClick={() => handleSort(field)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    transition: 'all 0.3s',
                    ...(sortField === field
                      ? { backgroundColor: 'rgba(254, 204, 0, 0.1)', color: '#FECC00', border: '1px solid rgba(254, 204, 0, 0.2)', transform: 'scale(1.05)' }
                      : { backgroundColor: 'rgba(0, 0, 0, 0.5)', color: '#D1D5DB', border: '1px solid rgba(254, 204, 0, 0.2)' })
                  }}
                >
                  <span>{label}</span>
                  <FaSort style={{ width: '12px', height: '12px', transition: 'transform 0.3s', ...(sortField === field && sortOrder === "desc" ? { transform: 'rotate(180deg)' } : {}) }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Table Layout */}
      <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', borderRadius: '16px', border: '1px solid rgba(254, 204, 0, 0.2)', overflow: 'hidden', boxShadow: '0 4px 30px rgba(254, 204, 0, 0.1)', animation: 'fadeIn 0.5s ease-out', transition: 'all 0.3s' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(254, 204, 0, 0.2)', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                <th style={{ textAlign: 'left', padding: '16px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Property</th>
                <th style={{ textAlign: 'left', padding: '16px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px', display: 'none', '@media (min-width: 768px)': { display: 'table-cell' } }}>Details</th>
                <th style={{ textAlign: 'left', padding: '16px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Price</th>
                <th style={{ textAlign: 'left', padding: '16px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px', display: 'none', '@media (min-width: 640px)': { display: 'table-cell' } }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortApartments(currentApartments).map((apartment, index) => (
                <tr 
                  key={apartment._id}
                  style={{ borderBottom: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', backgroundColor: index % 2 === 0 ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.7)' }}
                  onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(254, 204, 0, 0.05)'}
                  onMouseOut={e => e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.7)'}
                >
                  {/* Property Column */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ position: 'relative', width: '64px', height: '64px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, transition: 'transform 0.3s' }}>
                        {apartment.images?.length > 0 ? (
                          <img
                            src={apartment.images[0]}
                            alt={apartment.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.src = 'https://53.fs1.hubspotusercontent-na1.net/hub/53/hubfs/Sales_Blog/real-estate-business-compressor.jpg';
                            }}
                          />
                        ) : (
                          <div style={{ width: '100%', height: '100%', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FaHome style={{ color: '#FECC00', width: '24px', height: '24px' }} />
                          </div>
                        )}
                        {apartment.isVerified && (
                          <div style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(254, 204, 0, 0.2)', backdropFilter: 'blur(4px)', padding: '4px', borderRadius: '8px' }}>
                            <MdVerified style={{ color: '#FECC00', width: '12px', height: '12px' }} />
                          </div>
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontWeight: '500', color: '#FFFFFF', transition: 'color 0.3s' }}>
                          {apartment.name || "Untitled Property"}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#D1D5DB', fontSize: '12px', marginTop: '4px' }}>
                          <FaMapMarkerAlt style={{ color: '#FECC00', width: '12px', height: '12px', flexShrink: 0 }} />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{apartment.address || "Location not specified"}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', '@media (min-width: 768px)': { display: 'none' } }}>
                          <span style={{ fontSize: '10px', color: '#D1D5DB', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                            {apartment.bedrooms || 0} beds • {apartment.bathrooms || 0} baths
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Details Column - Hidden on Mobile */}
                  <td style={{ padding: '12px 16px', display: 'none', '@media (min-width: 768px)': { display: 'table-cell' } }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>
                        <FaBed style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                        <span style={{ color: '#D1D5DB', fontSize: '12px' }}>{apartment.bedrooms || 0} Beds</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>
                        <FaBath style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                        <span style={{ color: '#D1D5DB', fontSize: '12px' }}>{apartment.bathrooms || 0} Baths</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>
                        <FaRuler style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                        <span style={{ color: '#D1D5DB', fontSize: '12px' }}>{apartment.size || 'N/A'}</span>
                      </div>
                    </div>
                  </td>

                  {/* Price Column */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(254, 204, 0, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.3s' }}>
                        <FaMoneyBillWave style={{ color: '#FECC00', width: '16px', height: '16px' }} />
                      </div>
    <div>
                        <span style={{ fontSize: '16px', fontWeight: '700', color: '#FECC00' }}>
                          ₦{(apartment.regularPrice || 0).toLocaleString()}
                        </span>
                        {apartment.discountPrice && apartment.discountPrice < apartment.regularPrice && (
                          <p style={{ fontSize: '10px', color: '#D1D5DB', textDecoration: 'line-through', marginTop: '2px' }}>
                            ₦{apartment.discountPrice.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Status Column - Hidden on Mobile */}
                  <td style={{ padding: '12px 16px', display: 'none', '@media (min-width: 640px)': { display: 'table-cell' } }}>
                    <span style={{
                      padding: '4px 8px',
                      fontSize: '12px',
                      fontWeight: '500',
                      borderRadius: '4px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.3s',
                      ...(apartment.availabilityStatus === "Available"
                        ? { backgroundColor: 'rgba(254, 204, 0, 0.1)', color: '#FECC00', border: '1px solid rgba(254, 204, 0, 0.2)' }
                        : { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)' })
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '9999px',
                        backgroundColor: apartment.availabilityStatus === "Available" ? '#FECC00' : '#EF4444'
                      }}></div>
                      {apartment.availabilityStatus || "Status Unknown"}
                    </span>
                  </td>

                  {/* Actions Column */}
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      {/* Favorite Button */}
                      <button
                        onClick={() => toggleFavorite(apartment._id)}
                        className={`group relative w-9 h-9 flex items-center justify-center rounded-full border border-yellow-400/30 bg-black shadow-sm transition-all duration-200 hover:bg-yellow-400/10 focus:outline-none focus:ring-2 focus:ring-yellow-400/40 ${favorites.has(apartment._id) ? 'bg-yellow-400/20 text-yellow-400 border-yellow-400 shadow-yellow-400/20' : 'text-yellow-200'}`}
                        aria-label={favorites.has(apartment._id) ? 'Remove from Favorites' : 'Add to Favorites'}
                        title={favorites.has(apartment._id) ? 'Remove from Favorites' : 'Add to Favorites'}
                      >
                        {favorites.has(apartment._id) ? (
                          <FaHeart className="w-5 h-5 transition-colors duration-200" />
                        ) : (
                          <FaRegHeart className="w-5 h-5 transition-colors duration-200" />
                        )}
                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 bg-yellow-400 text-black text-xs font-semibold px-2 py-1 rounded shadow-lg transition-all duration-200 z-20 pointer-events-none">Favorite</span>
                      </button>
                      {/* Quick View Button */}
                      <button
                        onClick={() => handleQuickView(apartment)}
                        className="group relative w-9 h-9 flex items-center justify-center rounded-full border border-yellow-400/30 bg-black shadow-sm text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/40 transition-all duration-200"
                        aria-label="Quick View"
                        title="Quick View"
                      >
                        <FaEye className="w-5 h-5" />
                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 bg-yellow-400 text-black text-xs font-semibold px-2 py-1 rounded shadow-lg transition-all duration-200 z-20 pointer-events-none">Quick View</span>
                      </button>
                      {/* View Details Link */}
                      <Link
                        to={`/listing/${apartment._id}`}
                        className="group relative w-9 h-9 flex items-center justify-center rounded-full border border-yellow-400/30 bg-black shadow-sm text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/40 transition-all duration-200"
                        aria-label="View Details"
                        title="View Details"
                      >
                        <FaEllipsisV className="w-5 h-5" />
                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 bg-yellow-400 text-black text-xs font-semibold px-2 py-1 rounded shadow-lg transition-all duration-200 z-20 pointer-events-none">Details</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* No results message */}
          {filteredApartments.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <div style={{ width: '64px', height: '64px', margin: '0 auto', marginBottom: '16px', borderRadius: '16px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 2s infinite' }}>
                <FaSearch style={{ color: '#FECC00', width: '32px', height: '32px' }} />
              </div>
              <p style={{ color: '#FFFFFF', fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>No apartments found</p>
              <p style={{ color: '#D1D5DB', fontSize: '14px' }}>Try adjusting your search criteria or filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {filteredApartments.length > 0 && (
        <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%', maxWidth: '288px', gap: '8px' }}>
            <button 
              style={{
                padding: '12px 24px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                ...(currentPage === 1
                  ? { backgroundColor: 'rgba(0, 0, 0, 0.5)', color: '#D1D5DB', border: '1px solid rgba(254, 204, 0, 0.2)' }
                  : { background: 'linear-gradient(to right, #FECC00, #F4E4B2)', color: '#000000', boxShadow: '0 0 0 rgba(254, 204, 0, 0)' })
              }}
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              onMouseOver={e => currentPage !== 1 && (e.currentTarget.style.boxShadow = '0 0 20px rgba(254, 204, 0, 0.2)')}
              onMouseOut={e => e.currentTarget.style.boxShadow = '0 0 0 rgba(254, 204, 0, 0)'}
            >
              <FaChevronLeft style={{ width: '16px', height: '16px' }} />
              <span>Previous</span>
            </button>
            <button 
              style={{
                padding: '12px 24px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                ...(currentPage === totalPages
                  ? { backgroundColor: 'rgba(0, 0, 0, 0.5)', color: '#D1D5DB', border: '1px solid rgba(254, 204, 0, 0.2)' }
                  : { background: 'linear-gradient(to right, #FECC00, #F4E4B2)', color: '#000000', boxShadow: '0 0 0 rgba(254, 204, 0, 0)' })
              }}
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              onMouseOver={e => currentPage !== totalPages && (e.currentTarget.style.boxShadow = '0 0 20px rgba(254, 204, 0, 0.2)')}
              onMouseOut={e => e.currentTarget.style.boxShadow = '0 0 0 rgba(254, 204, 0, 0)'}
            >
              <span>Next</span>
              <FaChevronRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <span style={{ color: '#D1D5DB' }}>Page</span>
            <span style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', color: '#FFFFFF', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(254, 204, 0, 0.2)' }}>
              {currentPage}
            </span>
            <span style={{ color: '#D1D5DB' }}>of</span>
            <span style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', color: '#FFFFFF', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(254, 204, 0, 0.2)' }}>
              {totalPages}
            </span>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {showQuickView && <QuickViewModal />}
    </div>
  );
}