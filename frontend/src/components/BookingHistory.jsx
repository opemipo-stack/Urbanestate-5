import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FaUser, FaCalendar, FaMoneyBillWave, FaPhone, FaEnvelope, FaBed, FaBath, FaUserTie, FaChevronLeft, FaChevronRight, FaSort, FaFilter, FaSearch, FaHome, FaHistory, FaCheck, FaTimes } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";

export default function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const itemsPerPage = 4;

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filter]);

  const fetchBookings = async () => {
    try {
      const adminToken = localStorage.getItem("adminToken");
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/booked-users`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const data = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setBookings(data.data);
      } else {
        setBookings([]);
        toast.error("No bookings found");
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to fetch bookings");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortBookings = (bookingsToSort) => {
    return [...bookingsToSort].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (sortField === "amount") {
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

  const filteredBookings = bookings.filter((booking) => {
    if (!booking) return false;
    
    const searchString = searchTerm.toLowerCase();
    const matchesSearch = 
      (booking.user?.username || '').toLowerCase().includes(searchString) ||
      (booking.user?.email || '').toLowerCase().includes(searchString) ||
      (booking.property?.title || '').toLowerCase().includes(searchString) ||
      (booking.property?.agent?.username || '').toLowerCase().includes(searchString);

    const matchesFilter = 
      filter === "all" || 
      booking.status.toLowerCase() === filter;

    return matchesSearch && matchesFilter;
  });

  const sortedBookings = sortBookings(filteredBookings);
  const totalPages = Math.ceil(sortedBookings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBookings = sortedBookings.slice(startIndex, endIndex);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return {
          bg: 'rgba(34, 197, 94, 0.1)',
          text: '#22C55E',
          border: 'rgba(34, 197, 94, 0.2)',
          dot: '#22C55E'
        };
      case 'pending':
        return {
          bg: 'rgba(253, 224, 71, 0.1)',
          text: '#FCD34D',
          border: 'rgba(253, 224, 71, 0.2)',
          dot: '#FCD34D'
        };
      case 'cancelled':
        return {
          bg: 'rgba(239, 68, 68, 0.1)',
          text: '#EF4444',
          border: 'rgba(239, 68, 68, 0.2)',
          dot: '#EF4444'
        };
      default:
        return {
          bg: 'rgba(156, 163, 175, 0.1)',
          text: '#9CA3AF',
          border: 'rgba(156, 163, 175, 0.2)',
          dot: '#9CA3AF'
        };
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '256px' }}>
        <div style={{ animation: 'spin 1s linear infinite', borderRadius: '9999px', width: '48px', height: '48px', border: '2px solid transparent', borderTop: '2px solid #FECC00', borderBottom: '2px solid #FECC00' }}></div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '85rem', margin: '0 auto', padding: '24px 12px', minHeight: '100vh', backgroundColor: '#000000' }}>
      {/* Section Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', backdropFilter: 'blur(4px)', borderRadius: '9999px', border: '1px solid rgba(254, 204, 0, 0.2)', marginBottom: '12px', animation: 'fadeIn 0.5s ease-out' }}>
          <div style={{ width: '6px', height: '6px', backgroundColor: '#FECC00', borderRadius: '9999px', marginRight: '8px', animation: 'pulse 2s infinite' }}></div>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#FFFFFF' }}>
            Booking Management
          </span>
        </div>

        <h2 style={{ fontSize: '36px', fontWeight: '700', color: '#FFFFFF', marginBottom: '8px', animation: 'fadeIn 0.5s ease-out' }}>
            Booking History
        </h2>
        <p style={{ color: '#D1D5DB', fontSize: '16px', maxWidth: '512px', animation: 'fadeIn 0.7s ease-out' }}>
          Monitor and manage all property bookings from one central dashboard.
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {/* Total Bookings Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.5s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaHistory style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Total Bookings</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {bookings.length}
              </p>
            </div>
          </div>
        </div>

        {/* Active Bookings Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.7s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaCheck style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Active Bookings</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {bookings.filter(b => b.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>

        {/* Completed Bookings Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.9s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaCheck style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Completed Bookings</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {bookings.filter(b => b.status === 'completed').length}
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
              placeholder="Search bookings..."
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
            {['all', 'completed', 'pending', 'cancelled'].map((status) => (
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
                  backgroundColor:
                    status === 'completed' ? '#22C55E' :
                    status === 'pending' ? '#FCD34D' :
                    status === 'cancelled' ? '#EF4444' :
                    '#FECC00'
                }}></div>
                  {status}
              </button>
            ))}
          </div>

          {/* Sort Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
            <span style={{ color: '#D1D5DB', fontSize: '12px' }}>Sort by:</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { field: "createdAt", label: "Date" },
                { field: "amount", label: "Amount" }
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
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Booking Info</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Property Details</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Payment</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {currentBookings.map((booking) => {
                const colors = getStatusColor(booking.status);
                return (
                <tr 
                  key={booking._id}
                    style={{ borderBottom: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', backgroundColor: 'rgba(0, 0, 0, 0.9)' }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(254, 204, 0, 0.05)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.9)'}
                >
                  {/* Booking Info Column */}
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(to bottom right, #22C55E, #10B981)', padding: '2px', flexShrink: 0, transition: 'transform 0.3s' }}>
                          <div style={{ width: '100%', height: '100%', borderRadius: '12px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: '#FFFFFF', fontWeight: '600' }}>
                            {booking.user?.username?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                          <p style={{ fontSize: '14px', fontWeight: '500', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {booking.user?.username}
                        </p>
                          <p style={{ fontSize: '12px', color: '#D1D5DB', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {booking.user?.email}
                        </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#D1D5DB' }}>
                            <FaCalendar style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                          <span>{new Date(booking.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Property Details Column */}
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'start', gap: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(to bottom right, #D4AF37, #F0B341)', padding: '2px', flexShrink: 0, transition: 'transform 0.3s' }}>
                          <div style={{ width: '100%', height: '100%', borderRadius: '12px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FaHome style={{ color: '#D4AF37', width: '20px', height: '20px' }} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                          <p style={{ fontSize: '14px', fontWeight: '500', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '250px' }}>
                          {booking.property?.title}
                        </p>
                        {booking.property?.agent?.username && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#D1D5DB' }}>
                              <FaUserTie style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                            <span>{booking.property.agent.username}</span>
                          </div>
                        )}
                        {(booking.property?.bedrooms > 0 || booking.property?.bathrooms > 0) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {booking.property?.bedrooms > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                                  <FaBed style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                                  <span style={{ color: '#D1D5DB' }}>{booking.property.bedrooms} Beds</span>
                              </div>
                            )}
                            {booking.property?.bathrooms > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(254, 204, 0, 0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                                  <FaBath style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                                  <span style={{ color: '#D1D5DB' }}>{booking.property.bathrooms} Baths</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Payment Column */}
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(212, 175, 55, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.3s' }}>
                          <FaMoneyBillWave style={{ color: '#D4AF37', width: '20px', height: '20px' }} />
                      </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontSize: '16px', fontWeight: '600', color: '#D4AF37' }}>
                          ₦{booking.amount?.toLocaleString()}
                        </span>
                          <p style={{ fontSize: '12px', color: '#D1D5DB' }}>Payment Amount</p>
                      </div>
                    </div>
                  </td>

                  {/* Status Column */}
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{
                          padding: '6px 12px',
                          fontSize: '12px',
                          fontWeight: '500',
                          borderRadius: '8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          backgroundColor: colors.bg,
                          color: colors.text,
                          border: `1px solid ${colors.border}`
                        }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: colors.dot }}></div>
                            {booking.status || 'pending'}
                          </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#D1D5DB' }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: '#FECC00' }}></div>
                        <span>Booking ID: {booking._id?.slice(-6)}</span>
                      </div>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>

          {/* No results message */}
          {filteredBookings.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px' }}>
              <div style={{ width: '64px', height: '64px', margin: '0 auto', marginBottom: '16px', borderRadius: '16px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 2s infinite' }}>
                <FaSearch style={{ color: '#FECC00', width: '32px', height: '32px' }} />
              </div>
              <p style={{ color: '#D1D5DB', fontSize: '18px' }}>No bookings found</p>
              <p style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '8px' }}>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {filteredBookings.length > 0 && (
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
    </div>
  );
}