import { FaHistory } from "react-icons/fa";

const TransactionHistory = ({ userStats = {}, visibleTransactions, setVisibleTransactions }) => {
  // Ensure transactionHistory exists with a default empty array
  const transactions = userStats?.transactionHistory || [];

  const handleViewMoreTransactions = () => {
    setVisibleTransactions(prev => prev + 5);
  };

  return (
    <div className="w-full backdrop-blur-xl bg-gradient-to-br from-[#030712]/40 via-[#0F172A]/30 to-[#1E293B]/40 p-6 rounded-xl border border-white/10 shadow-[0_10px_40px_rgb(0,0,0,0.15)] hover:shadow-[#FFFFFF]/10 transition-all duration-300">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-[#FFFFFF]">Transaction History</h3>
        <p className="text-base text-[#E5E7EB] mt-1">View your recent transactions</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-3 px-6 text-[#E5E7EB] font-medium text-base">Date</th>
              <th className="text-left py-3 px-6 text-[#E5E7EB] font-medium text-base">Apartment</th>
              <th className="text-right py-3 px-6 text-[#E5E7EB] font-medium text-base">Amount</th>
              <th className="text-right py-3 px-6 text-[#E5E7EB] font-medium text-base">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.slice(0, visibleTransactions).map((transaction, index) => (
              <tr
                key={index}
                className={`border-b border-white/10 hover:bg-white/5 transition-colors duration-200 ${index % 2 === 0 ? 'bg-[#030712]/20' : ''}`}
              >
                <td className="py-3 px-6 text-[#FFFFFF] text-base">
                  {new Date(transaction.date || transaction.bookingDate).toLocaleDateString()}
                </td>
                <td className="py-3 px-6 text-[#FFFFFF] text-base">
                  {transaction.apartment || transaction.listingName || 'N/A'}
                </td>
                <td className="py-3 px-6 text-right text-[#FFFFFF] text-base font-medium">
                  ₦{(transaction.amount || 0).toLocaleString()}
                </td>
                <td className="py-3 px-6 text-right">
                  <span
                    className={`text-sm font-medium ${
                      transaction.status === 'Completed'
                        ? 'text-[#FFFFFF]'
                        : 'text-yellow-400'
                    }`}
                  >
                    {transaction.status || 'Completed'}
                  </span>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[#FFFFFF]/10 flex items-center justify-center">
                      <FaHistory className="text-[#FFFFFF] w-5 h-5" />
                    </div>
                    <p className="text-[#E5E7EB] text-base">No transactions found</p>
                    <p className="text-[#E5E7EB] text-sm">Your transaction history will appear here</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {visibleTransactions < transactions.length && (
        <div className="mt-4 text-center">
          <button
            onClick={handleViewMoreTransactions}
            className="px-4 py-2 bg-gradient-to-r from-[#FFFFFF]/20 to-[#E5E7EB]/20 rounded-lg text-[#FFFFFF] font-medium hover:bg-[#FFFFFF]/30 transition-all duration-300 text-base"
          >
            View More
          </button>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;