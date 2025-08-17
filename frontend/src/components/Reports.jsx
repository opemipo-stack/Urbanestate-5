
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FaUser, FaExclamationTriangle, FaSearch, FaSort, FaChevronLeft, FaChevronRight, FaCheck, FaTimes, FaEnvelope, FaHome, FaFilter, FaEye, FaEllipsisV, FaUserTie, FaCalendar } from "react-icons/fa";
import { MdVerified } from "react-icons/md";

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filter, setFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState(null);
  const [showQuickView, setShowQuickView] = useState(false);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const adminToken = localStorage.getItem("adminToken");
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/reports`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch reports");
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setReports(data.data);
      } else {
        setReports([]);
        toast.error("No reports found");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to fetch reports");
      setReports([]);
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

  const sortReports = (reportsToSort) => {
    return [...reportsToSort].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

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

  const handleStatusUpdate = async (reportId, newStatus) => {
    try {
      const adminToken = localStorage.getItem("adminToken");
      if (!adminToken) {
        toast.error("Please sign in as admin");
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/report/${reportId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include'
      });

      const data = await response.json();
      console.log("Status update response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to update report status");
      }

      // Update the local state with the new status
        setReports(reports.map(report => 
        report._id === reportId ? { ...report, status: newStatus } : report
      ));

      // Show success message
      toast.success(`Report marked as ${newStatus}`, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          background: "linear-gradient(to right, #D4AF37, #F0B341)",
          color: "#1A1F2E",
          fontWeight: "500",
          borderRadius: "10px",
          padding: "16px",
          boxShadow: "0 4px 12px rgba(212, 175, 55, 0.3)",
        },
      });

      // If the quick view modal is open, close it
      setShowQuickView(false);
    } catch (error) {
      console.error("Error updating report status:", error);
      toast.error(error.message || "Failed to update report status", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          backgroundColor: "#1A1F2E",
          color: "#F9FAFB",
          border: "1px solid #D4AF37",
          borderRadius: "8px",
        },
      });
    }
  };

  const filteredReports = sortReports(
    reports.filter((report) => {
      if (!report) return false;

      const searchString = searchTerm.toLowerCase();
      const matchesSearch = (
        (report.reportType || "").toLowerCase().includes(searchString) ||
        (report.description || "").toLowerCase().includes(searchString) ||
        (report.userId?.username || "").toLowerCase().includes(searchString)
      );

      const matchesFilter = filter === "all" || report.status === filter;

      return matchesSearch && matchesFilter;
    })
  );

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReports = filteredReports.slice(startIndex, endIndex);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "resolved":
        return {
          bg: 'rgba(34, 197, 94, 0.1)',
          text: '#22C55E',
          border: 'rgba(34, 197, 94, 0.2)',
          dot: '#22C55E'
        };
      case "pending":
        return {
          bg: 'rgba(253, 224, 71, 0.1)',
          text: '#FCD34D',
          border: 'rgba(253, 224, 71, 0.2)',
          dot: '#FCD34D'
        };
      case "dismissed":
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
            Report Management
          </span>
        </div>

        <h2 style={{ fontSize: '36px', fontWeight: '700', color: '#FFFFFF', marginBottom: '8px', animation: 'fadeIn 0.5s ease-out' }}>
          Reports Overview
        </h2>
        <p style={{ color: '#D1D5DB', fontSize: '16px', maxWidth: '512px', animation: 'fadeIn 0.7s ease-out' }}>
          Monitor and manage user reports from one central dashboard.
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {/* Total Reports Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.5s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaExclamationTriangle style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Total Reports</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {reports.length}
              </p>
            </div>
          </div>
        </div>

        {/* Pending Reports Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.7s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaExclamationTriangle style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Pending Reports</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {reports.filter(r => r.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>

        {/* Resolved Reports Card */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', boxShadow: '0 4px 15px rgba(254, 204, 0, 0.1)', animation: 'slideUp 0.9s ease-out' }}
          onMouseOver={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.4)'}
          onMouseOut={e => e.currentTarget.style.border = '1px solid rgba(254, 204, 0, 0.2)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.5s' }}>
              <FaCheck style={{ color: '#FECC00', width: '24px', height: '24px', transition: 'transform 0.3s' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#D1D5DB' }}>Resolved Reports</h3>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#FECC00' }}>
                {reports.filter(r => r.status === 'resolved').length}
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
                placeholder="Search reports..."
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
            {['all', 'pending', 'resolved', 'dismissed'].map((status) => (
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
                    status === 'resolved' ? '#22C55E' :
                    status === 'pending' ? '#FCD34D' :
                    status === 'dismissed' ? '#EF4444' :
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
                { field: "reportType", label: "Type" }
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
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Report Info</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px', display: 'none', '@media (min-width: 768px)': { display: 'table-cell' } }}>Reporter</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 24px', color: '#D1D5DB', fontWeight: '500', fontSize: '14px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentReports.map((report) => {
                const colors = getStatusColor(report.status);
                return (
                  <tr 
            key={report._id}
                    style={{ borderBottom: '1px solid rgba(254, 204, 0, 0.2)', transition: 'all 0.3s', backgroundColor: 'rgba(0, 0, 0, 0.9)' }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(254, 204, 0, 0.05)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.9)'}
                  >
                    {/* Report Info Column */}
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(to bottom right, #EF4444, #F87171)', padding: '2px', flexShrink: 0, transition: 'transform 0.3s' }}>
                          <div style={{ width: '100%', height: '100%', borderRadius: '12px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FaExclamationTriangle style={{ color: '#EF4444', width: '24px', height: '24px' }} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                          <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {report.reportType || "General Report"}
                          </h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#D1D5DB' }}>
                            <FaCalendar style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                            <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Reporter Column */}
                    <td style={{ padding: '16px 24px', display: 'none', '@media (min-width: 768px)': { display: 'table-cell' } }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(to bottom right, #22C55E, #10B981)', padding: '2px', flexShrink: 0, transition: 'transform 0.3s' }}>
                          <div style={{ width: '100%', height: '100%', borderRadius: '12px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: '#FFFFFF', fontWeight: '600' }}>
                              {report.userId?.username?.charAt(0).toUpperCase() || 'A'}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <p style={{ fontSize: '14px', fontWeight: '500', color: '#FFFFFF' }}>
                            {report.userId?.username || "Anonymous"}
                          </p>
                          {report.userId?.email && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#D1D5DB' }}>
                              <FaEnvelope style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{report.userId.email}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Status Column */}
                    <td style={{ padding: '16px 24px' }}>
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
                        {report.status || "Pending"}
                      </span>
                    </td>

                    {/* Actions Column */}
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setSelectedReport(report);
                            setShowQuickView(true);
                          }}
                          style={{
                            padding: '8px',
                            backgroundColor: 'rgba(254, 204, 0, 0.1)',
                            color: '#FECC00',
                            borderRadius: '8px',
                            transition: 'all 0.3s'
                          }}
                          onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(254, 204, 0, 0.2)'}
                          onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(254, 204, 0, 0.1)'}
                          title="Quick View"
                        >
                          <FaEye style={{ width: '16px', height: '16px' }} />
                        </button>
                        {report.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(report._id, "resolved")}
                              style={{
                                padding: '8px',
                                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                                color: '#22C55E',
                                borderRadius: '8px',
                                transition: 'all 0.3s'
                              }}
                              onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(34, 197, 94, 0.2)'}
                              onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(34, 197, 94, 0.1)'}
                              title="Mark as Resolved"
                            >
                              <FaCheck style={{ width: '16px', height: '16px' }} />
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(report._id, "dismissed")}
                              style={{
                                padding: '8px',
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                color: '#EF4444',
                                borderRadius: '8px',
                                transition: 'all 0.3s'
                              }}
                              onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'}
                              onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                              title="Dismiss Report"
                            >
                              <FaTimes style={{ width: '16px', height: '16px' }} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* No results message */}
          {filteredReports.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px' }}>
              <div style={{ width: '64px', height: '64px', margin: '0 auto', marginBottom: '16px', borderRadius: '16px', backgroundColor: 'rgba(254, 204, 0, 0.1)', border: '1px solid rgba(254, 204, 0, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 2s infinite' }}>
                <FaSearch style={{ color: '#FECC00', width: '32px', height: '32px' }} />
              </div>
              <p style={{ color: '#D1D5DB', fontSize: '18px' }}>No reports found</p>
              <p style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '8px' }}>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      {showQuickView && selectedReport && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}
          onClick={() => setShowQuickView(false)}
        >
          <div style={{ backgroundColor: '#030712', border: '1px solid rgba(254, 204, 0, 0.2)', borderRadius: '16px', width: '100%', maxWidth: '896px', margin: '16px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(254, 204, 0, 0.1)', animation: 'fadeIn 0.5s ease-out' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(to bottom right, #EF4444, #F87171)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FaExclamationTriangle style={{ color: '#EF4444', width: '24px', height: '24px' }} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#FFFFFF' }}>
                      {selectedReport.reportType || "General Report"}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#D1D5DB' }}>
                      Reported on {new Date(selectedReport.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowQuickView(false)}
                  style={{ padding: '8px', transition: 'all 0.3s', borderRadius: '8px' }}
                  onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                  onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <FaTimes style={{ width: '20px', height: '20px', color: '#D1D5DB' }} />
                </button>
              </div>

              {/* Reporter Info */}
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '16px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(to bottom right, #22C55E, #10B981)', padding: '2px' }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: '12px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
                      <span style={{ fontSize: '20px', fontWeight: '600' }}>
                        {selectedReport.userId?.username?.charAt(0).toUpperCase() || 'A'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p style={{ fontWeight: '500', color: '#FFFFFF' }}>
                      {selectedReport.userId?.username || "Anonymous"}
                    </p>
                    {selectedReport.userId?.email && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#D1D5DB', marginTop: '4px' }}>
                        <FaEnvelope style={{ color: '#FECC00', width: '14px', height: '14px' }} />
                        <span>{selectedReport.userId.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Report Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '16px', borderRadius: '12px' }}>
                  <h4 style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '8px' }}>Description</h4>
                  <p style={{ color: '#D1D5DB', whiteSpace: 'pre-wrap' }}>
                    {selectedReport.description}
                  </p>
                </div>

                {selectedReport.apartmentId && (
                  <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '16px', borderRadius: '12px' }}>
                    <h4 style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '12px' }}>Reported Property</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(254, 204, 0, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FaHome style={{ color: '#FECC00', width: '24px', height: '24px' }} />
                    </div>
                    <div>
                        <p style={{ color: '#FFFFFF' }}>{selectedReport.apartmentId.name}</p>
                        <p style={{ fontSize: '14px', color: '#D1D5DB', marginTop: '4px' }}>{selectedReport.apartmentId.address}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

              {/* Actions */}
              {selectedReport.status === "pending" && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid rgba(254, 204, 0, 0.2)' }}>
                <button
                    onClick={() => {
                      handleStatusUpdate(selectedReport._id, "dismissed");
                      setShowQuickView(false);
                    }}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: '#EF4444',
                      borderRadius: '8px',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                  >
                    Dismiss Report
                </button>
                <button
                    onClick={() => {
                      handleStatusUpdate(selectedReport._id, "resolved");
                      setShowQuickView(false);
                    }}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: 'rgba(34, 197, 94, 0.1)',
                      color: '#22C55E',
                      borderRadius: '8px',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(34, 197, 94, 0.2)'}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(34, 197, 94, 0.1)'}
                  >
                    Mark as Resolved
                </button>
              </div>
            )}
          </div>
            </div>
          </div>
        )}

      {/* Pagination */}
      {filteredReports.length > 0 && (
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