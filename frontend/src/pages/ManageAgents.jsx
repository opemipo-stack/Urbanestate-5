import React, { useState, useEffect } from 'react';
import { FaUserTie, FaBuilding, FaCheckCircle, FaTimesCircle, FaSpinner, FaTrash, FaEnvelope, FaPhone, FaCalendarAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function ManageAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalAgents: 0,
    activeAgents: 0,
    pendingAgents: 0,
    totalProperties: 0,
    availableProperties: 0,
    unavailableProperties: 0
  });

  useEffect(() => {
    fetchAgentsAndStats();
  }, []);

  const fetchAgentsAndStats = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('No admin token found');
      }

      // Fetch agents
      const agentsRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/agents`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      // Fetch properties stats
      const propertiesRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/apartments`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      const [agentsData, propertiesData] = await Promise.all([
        agentsRes.json(),
        propertiesRes.json()
      ]);

      if (!agentsRes.ok || !propertiesRes.ok) {
        throw new Error(agentsData.message || propertiesData.message || 'Failed to fetch data');
      }

      setAgents(agentsData.data || []);
      
      // Calculate stats
      const activeAgents = agentsData.data.filter(agent => agent.status === 'approved').length;
      const pendingAgents = agentsData.data.filter(agent => agent.status === 'pending').length;
      const availableProps = Array.isArray(propertiesData) ? propertiesData.filter(prop => prop.availabilityStatus === 'Available').length : 0;
      const unavailableProps = Array.isArray(propertiesData) ? propertiesData.filter(prop => prop.availabilityStatus === 'Unavailable').length : 0;

      setStats({
        totalAgents: agentsData.data.length,
        activeAgents,
        pendingAgents,
        totalProperties: Array.isArray(propertiesData) ? propertiesData.length : 0,
        availableProperties: availableProps,
        unavailableProperties: unavailableProps
      });

      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      setError(error.message);
      setLoading(false);
      toast.error(error.message);
    }
  };

  const handleStatusChange = async (agentId, newStatus) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/approve-agent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ agentId, status: newStatus })
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Agent ${newStatus} successfully`);
        fetchAgentsAndStats(); // Refresh data
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteAgent = async (agentId) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) return;

    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/delete-agent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ agentId })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Agent deleted successfully');
        fetchAgentsAndStats(); // Refresh data
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#030712]">
        <FaSpinner className="animate-spin text-4xl text-indigo-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#030712] p-4">
        <div className="text-center text-red-400">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] p-4 md:p-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Agents Stats Card */}
        <div className="bg-[#1A1F2E] rounded-xl p-6 border border-gray-800/50 hover:border-gray-700/50 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-lg">
              <FaUserTie className="w-8 h-8 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-200">Total Agents</h3>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-2xl font-bold text-indigo-400">{stats.totalAgents}</p>
                <div className="text-sm">
                  <p className="text-green-400">{stats.activeAgents} Active</p>
                  <p className="text-yellow-400">{stats.pendingAgents} Pending</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Properties Stats Card */}
        <div className="bg-[#1A1F2E] rounded-xl p-6 border border-gray-800/50 hover:border-gray-700/50 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-lg">
              <FaBuilding className="w-8 h-8 text-purple-500" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-200">Total Properties</h3>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-2xl font-bold text-purple-400">{stats.totalProperties}</p>
                <div className="text-sm">
                  <p className="text-green-400">{stats.availableProperties} Available</p>
                  <p className="text-red-400">{stats.unavailableProperties} Unavailable</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Agents List */}
      <div className="bg-[#1A1F2E] rounded-xl border border-gray-800/50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {agents.map((agent) => (
            <div
              key={agent._id}
              className="bg-[#0F1629] rounded-xl p-6 border border-gray-800/50 hover:border-gray-700/50 transition-all duration-300"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center">
                  <FaUserTie className="w-6 h-6 text-indigo-500" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-200">{agent.username}</h3>
                  <p className={`text-sm ${
                    agent.status === 'approved' ? 'text-green-400' : 
                    agent.status === 'pending' ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-gray-400">
                  <FaEnvelope className="w-4 h-4" />
                  <span className="text-sm">{agent.email}</span>
                </div>
                {agent.phone && (
                  <div className="flex items-center gap-3 text-gray-400">
                    <FaPhone className="w-4 h-4" />
                    <span className="text-sm">{agent.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-gray-400">
                  <FaCalendarAlt className="w-4 h-4" />
                  <span className="text-sm">
                    Joined: {new Date(agent.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                {agent.status === 'pending' && (
                  <button
                    onClick={() => handleStatusChange(agent._id, 'approved')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-all duration-300"
                  >
                    <FaCheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                )}
                {agent.status === 'approved' && (
                  <button
                    onClick={() => handleStatusChange(agent._id, 'suspended')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-lg hover:bg-yellow-500/20 transition-all duration-300"
                  >
                    <FaTimesCircle className="w-4 h-4" />
                    Suspend
                  </button>
                )}
                <button
                  onClick={() => handleDeleteAgent(agent._id)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all duration-300"
                >
                  <FaTrash className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {agents.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No agents found
          </div>
        )}
      </div>
    </div>
  );
} 