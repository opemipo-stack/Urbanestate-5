import React from "react";
import { FaTimes, FaExclamationTriangle, FaEnvelope, FaSpinner } from "react-icons/fa";

const ReportAbuseModal = ({ open, onClose, onSubmit, value, onChange, loading }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
      <div className=" from-[#1A1F2E]/90 to-[#2A2F3E]/90 w-full max-w-md rounded-xl p-6 border border-[#D4AF37]/40 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 p-2 rounded-full bg-[#2A2F3E] hover:bg-[#3A3F4E] transition-all duration-300 hover:ring-2 hover:ring-[#D4AF37]/40 shadow-sm group z-50"
          aria-label="Close report modal"
        >
          <FaTimes className="w-4 h-4 text-[#D4AF37] group-hover:rotate-90 transition-transform duration-300" />
        </button>
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FaExclamationTriangle className="w-6 h-6 text-[#F0B341]" />
            <h2 className="text-lg font-bold text-[#F9FAFB]">Report Abuse</h2>
          </div>
          <p className="text-[#D4AF37] text-sm mb-2">Describe the issue or abuse you want to report about this apartment.</p>
          <textarea
            value={value}
            onChange={onChange}
            className="w-full min-h-[100px] rounded-lg bg-[#2A2F3E] text-[#F9FAFB] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] border border-[#D4AF37]/40 text-sm p-3"
            placeholder="Describe the issue..."
            disabled={loading}
          />
          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-[#2A2F3E] text-[#F9FAFB] rounded-lg text-sm font-semibold transition-all duration-200"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={onSubmit}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#F0B341] text-[#030712] rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin w-4 h-4" />
                  Sending...
                </>
              ) : (
                <>
                  <FaEnvelope className="w-4 h-4" />
                  Send Report
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportAbuseModal; 