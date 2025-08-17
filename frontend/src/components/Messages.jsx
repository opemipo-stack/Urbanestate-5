import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FaUser, FaEnvelope, FaSearch, FaSort, FaChevronLeft, FaChevronRight, FaReply } from "react-icons/fa";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const itemsPerPage = 5;

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const adminToken = localStorage.getItem("adminToken");
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/messages`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch messages");
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setMessages(data.data);
      } else {
        setMessages([]);
        toast.error("No messages found");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to fetch messages");
      setMessages([]);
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

  const sortMessages = (messagesToSort) => {
    return [...messagesToSort].sort((a, b) => {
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

  const filteredMessages = sortMessages(
    messages.filter((message) => {
      if (!message) return false;

      const searchString = searchTerm.toLowerCase();
      return (
        (message.subject || "").toLowerCase().includes(searchString) ||
        (message.message || "").toLowerCase().includes(searchString) ||
        (message.sender?.username || "").toLowerCase().includes(searchString) ||
        (message.sender?.email || "").toLowerCase().includes(searchString)
      );
    })
  );

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentMessages = filteredMessages.slice(startIndex, endIndex);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleReply = async (messageId, recipientEmail) => {
    // Implement reply functionality
    toast.info("Reply feature coming soon!");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#22C55E]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-[#22C55E]/10 to-transparent blur-3xl"></div>
        <div className="relative">
          <h3 className="text-3xl font-bold bg-gradient-to-r from-[#F9FAFB] to-[#F9FAFB]/80 bg-clip-text text-transparent mb-2">
            Messages
          </h3>
          <p className="text-[#9CA3AF]">View and manage user messages</p>
        </div>
      </div>

      {/* Search and Sort Controls */}
      <div className="bg-[#030712]/40 backdrop-blur-xl border border-white/5 rounded-2xl p-6 mb-8 shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <FaSearch className="text-[#22C55E] w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search messages..."
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#030712]/60 border border-white/5 text-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:border-transparent placeholder-[#9CA3AF] transition-all duration-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => handleSort("createdAt")}
            className="flex items-center gap-2 px-6 py-3 bg-[#030712]/60 text-[#9CA3AF] border border-white/5 rounded-xl hover:text-[#F9FAFB] hover:border-[#22C55E]/50 transition-all duration-200"
          >
            <FaSort className="w-5 h-5" />
            <span>Sort by Date</span>
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {currentMessages.map((message) => (
          <div
            key={message._id}
            className="backdrop-blur-xl bg-[#030712]/40 p-6 rounded-xl border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[#22C55E]/5 transition-all duration-300"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#10B981] flex items-center justify-center">
                  <FaUser className="text-white w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-[#F9FAFB] font-medium">{message.sender?.username || "Anonymous"}</h4>
                  <p className="text-sm text-[#9CA3AF]">{message.sender?.email || "No email"}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm text-[#6B7280]">
                  {new Date(message.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium text-[#F9FAFB] mb-2">{message.subject || "No Subject"}</h3>
              <p className="text-[#9CA3AF] whitespace-pre-wrap">{message.message}</p>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => handleReply(message._id, message.sender?.email)}
                className="flex items-center gap-2 px-4 py-2 bg-[#22C55E] text-white rounded-lg hover:bg-[#10B981] transition-colors duration-200"
              >
                <FaReply className="w-4 h-4" />
                <span>Reply</span>
              </button>
            </div>
          </div>
        ))}

        {filteredMessages.length === 0 && (
          <div className="text-center py-12 bg-[#030712]/40 backdrop-blur-xl rounded-2xl border border-white/5">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#22C55E]/20 to-transparent flex items-center justify-center">
              <FaEnvelope className="text-[#22C55E] w-8 h-8" />
            </div>
            <p className="text-[#9CA3AF] text-lg">No messages found</p>
            <p className="text-[#6B7280] text-sm mt-2">Try adjusting your search criteria</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredMessages.length > 0 && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="join grid grid-cols-2 w-full sm:w-72 gap-2">
            <button
              className={`px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${
                currentPage === 1
                  ? "bg-[#030712]/40 text-[#9CA3AF] border border-white/5"
                  : "bg-gradient-to-r from-[#22C55E] to-[#10B981] text-white hover:shadow-lg hover:shadow-[#22C55E]/20 hover:scale-105"
              }`}
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <FaChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              className={`px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${
                currentPage === totalPages
                  ? "bg-[#030712]/40 text-[#9CA3AF] border border-white/5"
                  : "bg-gradient-to-r from-[#22C55E] to-[#10B981] text-white hover:shadow-lg hover:shadow-[#22C55E]/20 hover:scale-105"
              }`}
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <span>Next</span>
              <FaChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-[#9CA3AF]">Page</span>
            <span className="bg-[#030712]/40 text-[#F9FAFB] px-3 py-1 rounded-lg border border-white/5">
              {currentPage}
            </span>
            <span className="text-[#9CA3AF]">of</span>
            <span className="bg-[#030712]/40 text-[#F9FAFB] px-3 py-1 rounded-lg border border-white/5">
              {totalPages}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}