import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaCheck, FaBan, FaTrash, FaSearch, FaSort, FaUserTie, FaCalendar, FaBuilding, FaChartLine, FaShieldAlt, FaEllipsisV, FaFilter, FaTimes, FaExclamationTriangle, FaBed, FaBath, FaHome, FaSortUp, FaSortDown, FaEye, FaListAlt } from 'react-icons/fa';

export default function ManageAgents({ adminData }) {
  console.log("ManageAgents rendering");
  console.log("ManageAgents props:", { adminData });
  
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("username");
  const [sortOrder, setSortOrder] = useState("asc");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [agentProperties, setAgentProperties] = useState({});
  const [showPropertiesModal, setShowPropertiesModal] = useState(false);
  const [selectedAgentProperties, setSelectedAgentProperties] = useState([]);
  const [agentListingCounts, setAgentListingCounts] = useState({});

  useEffect(() => {
    console.log("ManageAgents useEffect running");
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    console.log("Fetching agents data");
    try {
      const adminToken = localStorage.getItem("adminToken");
      if (!adminToken) {
        toast.error("Please sign in as admin");
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/agents`, {
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}` 
        },
      });

      if (response.status === 403) {
        console.log("Access denied in ManageAgents");
        toast.error("Access denied. Please sign in again.");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("userRole");
        window.location.href = "/admin-signin";
        return;
      }

      const data = await response.json();
      console.log("Agents data received:", data);
      if (data.success && Array.isArray(data.data)) {
        setAgents(data.data);
        data.data.forEach(agent => {
          fetchAgentProperties(agent._id);
        });
      } else {
        setAgents([]);
        toast.error("Failed to load agents data");
      }
    } catch (error) {
      console.error("Error fetching agents:", error);
      toast.error("Failed to fetch agents");
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgentProperties = async (agentId) => {
    try {
      const adminToken = localStorage.getItem("adminToken");
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/agent-properties/${agentId}`, {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setAgentProperties(prev => ({
          ...prev,
          [agentId]: data.properties || []
        }));
        setAgentListingCounts(prev => ({
          ...prev,
          [agentId]: data.properties?.length || 0
        }));
      }
    } catch (error) {
      console.error(`Error fetching properties for agent ${agentId}:`, error);
    }
  };

  const handleAction = (agent, type) => {
    setSelectedAgent(agent);
    setActionType(type);
    setShowActionModal(true);
  };

  const handleConfirmAction = async () => {
    try {
      const adminToken = localStorage.getItem("adminToken");
      let endpoint = "";
      let body = { agentId: selectedAgent._id };
      let successMessage = "";

      switch (actionType) {
        case "approve":
          endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/admin/approve-agent`;
          body.status = "approved";
          successMessage = "Agent approved successfully";
          break;
        case "disqualify":
          endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/admin/disqualify-agent`;
          successMessage = "Agent disqualified successfully";
          break;
        case "delete":
          endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/admin/delete-agent`;
          successMessage = "Agent deleted successfully";
          break;
        default:
          return;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(successMessage);
        fetchAgents();
      } else {
        toast.error(data.message || "Action failed");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Action failed");
    } finally {
      setShowActionModal(false);
      setSelectedAgent(null);
      setActionType(null);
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

  const sortAgents = (agentsToSort) => {
    return [...agentsToSort].sort((a, b) => {
      let aValue = a[sortField] || '';
      let bValue = b[sortField] || '';
      
      if (sortOrder === "asc") {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });
  };

  const filteredAgents = sortAgents(agents.filter(agent => {
    if (!agent) return false;
    const username = agent.username || '';
    const email = agent.email || '';
    const searchTermLower = searchTerm.toLowerCase();
    const matchesSearch = username.toLowerCase().includes(searchTermLower) ||
           email.toLowerCase().includes(searchTermLower);
    const matchesStatus = statusFilter === "all" || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  }));

  const handleViewProperties = (agent) => {
    setSelectedAgent(agent);
    setSelectedAgentProperties(agentProperties[agent._id] || []);
    setShowPropertiesModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'pending':
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'disqualified':
        return 'text-red-400 bg-red-400/10 border-red-400/20';
        default:
        return 'text-gray-200 bg-gray-200/10 border-gray-200/20';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-4 sm:py-6 px-3 sm:px-4 lg:px-6 bg-black">
        <div className="max-w-[85rem] mx-auto">
          <div className="animate-pulse space-y-8 p-4">
            <div className="h-8 bg-black/80 rounded w-1/4"></div>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-black/80 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 sm:py-6 px-3 sm:px-4 lg:px-6 bg-black">
      <div className="max-w-[85rem] mx-auto">
        {/* Section Header */}
        <div className="p-4 sm:p-6">
          <div className="inline-flex items-center px-4 py-2 bg-yellow-400/10 backdrop-blur-sm rounded-full border border-yellow-400/20 mb-4 animate-fade-in">
            <div className="w-2 h-2 bg-yellow-400 rounded-full mr-3 animate-pulse"></div>
            <span className="text-sm font-medium text-white">
              Agent Management
            </span>
              </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 animate-fade-in">
                Manage Agents
              </h2>
              <p className="text-gray-200 text-sm md:text-base animate-fade-in-delay">
                Oversee and manage all registered agents and their property listings.
              </p>
          </div>
        </div>
      </div>

        {/* Search and Filter Section */}
        <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-6 mb-4 shadow-lg shadow-yellow-400/10 animate-fade-in">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <FaSearch className="text-yellow-400 w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search agents by name or email..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-black/50 border border-yellow-400/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-transparent placeholder-gray-200 transition-all duration-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <div className="relative group">
                <button className="flex items-center gap-2 px-5 py-3.5 bg-black/50 text-gray-200 border border-yellow-400/20 rounded-xl hover:text-white hover:border-yellow-400/40 transition-all duration-300">
                <FaFilter className="w-4 h-4" />
                <span>Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}</span>
              </button>
                <div className="absolute right-0 mt-2 w-48 py-2 bg-black/80 border border-yellow-400/20 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                {['all', 'approved', 'pending', 'disqualified'].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                      className={`w-full px-4 py-2 text-left hover:bg-yellow-400/10 transition-colors ${
                        statusFilter === status ? 'text-yellow-400' : 'text-gray-200'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

        {/* Table Section */}
        <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-4 lg:p-6 shadow-lg shadow-yellow-400/10 animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
                <tr className="border-b border-yellow-400/20">
                  <th 
                    className="px-6 py-4 text-left text-sm font-medium text-gray-200 cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSort('username')}
                  >
                    <div className="flex items-center gap-2">
                    Agent
                      {sortField === 'username' && (
                        sortOrder === 'asc' ? <FaSortUp className="text-yellow-400" /> : <FaSortDown className="text-yellow-400" />
                      )}
                    </div>
                </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Total Listings</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Properties</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
                {filteredAgents.map((agent, index) => (
                <tr 
                  key={agent._id}
                    className={`border-b border-yellow-400/20 hover:bg-yellow-400/5 transition-colors duration-200 ${index % 2 === 0 ? 'bg-black/90' : 'bg-black/70'}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                          <div className="text-white font-semibold">
                            {agent.username?.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div>
                          <div className="font-medium text-white">{agent.username}</div>
                          <div className="text-sm text-gray-200">{agent.email}</div>
                      </div>
                    </div>
                  </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border ${getStatusColor(agent.status)}`}>
                        {agent.status?.charAt(0).toUpperCase() + agent.status?.slice(1)}
                    </span>
                  </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaListAlt className="text-yellow-400 w-4 h-4" />
                        <span className="text-gray-200">{agentListingCounts[agent._id] || 0} Listings</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewProperties(agent)}
                        className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-500 transition-colors"
                      >
                        <FaEye className="w-4 h-4" />
                        <span>View Properties</span>
                      </button>
                  </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                      {agent.status !== 'approved' && (
                        <button
                          onClick={() => handleAction(agent, "approve")}
                            className="p-2 text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-colors"
                          title="Approve Agent"
                        >
                          <FaCheck className="w-4 h-4" />
                        </button>
                      )}
                      {agent.status !== 'disqualified' && (
                        <button
                          onClick={() => handleAction(agent, "disqualify")}
                            className="p-2 text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-colors"
                          title="Disqualify Agent"
                        >
                          <FaBan className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleAction(agent, "delete")}
                          className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete Agent"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
                {filteredAgents.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-200">
                      <div className="flex flex-col items-center gap-4">
                        <FaExclamationTriangle className="text-yellow-400 w-6 h-6" />
                        <p>No agents found</p>
                      </div>
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
          </div>
        </div>

        {/* Action Confirmation Modal */}
        {showActionModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-black/80 rounded-xl border border-yellow-400/20 p-6 w-full max-w-md shadow-lg shadow-yellow-400/10 animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center`}>
                    {actionType === 'approve' ? <FaCheck className="text-yellow-400 w-6 h-6" /> :
                     actionType === 'disqualify' ? <FaBan className="text-yellow-400 w-6 h-6" /> :
                     <FaTrash className="text-red-400 w-6 h-6" />}
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    {actionType === 'approve' ? 'Approve Agent' :
                     actionType === 'disqualify' ? 'Disqualify Agent' :
                     'Delete Agent'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowActionModal(false)}
                  className="p-2 hover:bg-yellow-400/10 rounded-lg transition-colors"
                >
                  <FaTimes className="w-5 h-5 text-gray-200" />
                </button>
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-4 p-4 bg-black/50 rounded-xl border border-yellow-400/20 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                    <div className="text-white font-semibold">
                      {selectedAgent?.username?.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{selectedAgent?.username}</h4>
                    <p className="text-sm text-gray-200">{selectedAgent?.email}</p>
                  </div>
                </div>
                <p className="text-gray-200">
                  {actionType === 'approve' ? 'Are you sure you want to approve this agent? They will be able to list properties on the platform.' :
                   actionType === 'disqualify' ? 'Are you sure you want to disqualify this agent? This will prevent them from listing new properties.' :
                   'Are you sure you want to delete this agent? This action cannot be undone.'}
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowActionModal(false)}
                  className="px-4 py-2 bg-black/50 text-gray-200 rounded-lg hover:bg-yellow-400/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmAction}
                  className={`px-4 py-2 rounded-lg text-black transition-all duration-300 ${
                    actionType === 'approve' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 hover:shadow-lg hover:shadow-yellow-400/20' :
                    actionType === 'disqualify' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 hover:shadow-lg hover:shadow-yellow-400/20' :
                    'bg-red-400 hover:bg-red-400/90'
                  }`}
                >
                  Confirm {actionType}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Properties Modal */}
        {showPropertiesModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-black/80 border border-yellow-400/20 rounded-xl p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto shadow-lg shadow-yellow-400/10 animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
                    <div className="text-white font-semibold">
                      {selectedAgent?.username?.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">{selectedAgent?.username}'s Properties</h3>
                    <p className="text-sm text-gray-200">{selectedAgentProperties.length} properties listed</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPropertiesModal(false)}
                  className="p-2 hover:bg-yellow-400/10 rounded-lg transition-colors"
                >
                  <FaTimes className="w-5 h-5 text-gray-200" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedAgentProperties.map((property) => (
                  <div key={property._id} className="bg-black/50 rounded-xl p-4 border border-yellow-400/20">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-white">{property.name}</h4>
                      <span className="text-yellow-400">₦{property.regularPrice?.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-200">
                      <div className="flex items-center gap-1">
                        <FaBed className="w-4 h-4 text-yellow-400" />
                        <span>{property.bedrooms}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FaBath className="w-4 h-4 text-yellow-400" />
                        <span>{property.bathrooms}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FaHome className="w-4 h-4 text-yellow-400" />
                        <span>{property.type}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {selectedAgentProperties.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-gray-200">
                    No properties listed yet
            </div>
          )}
        </div>
      </div>
          </div>
        )}
      </div>
    </div>
  );
}