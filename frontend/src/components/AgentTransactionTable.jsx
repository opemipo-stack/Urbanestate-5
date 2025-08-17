import React from 'react';
import { format } from 'date-fns';
import { FaCalendar, FaArrowUp, FaArrowDown, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const AgentTransactionTable = ({ transactions }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-yellow-400/20">
            <th className="text-left py-3 px-3 text-gray-200 font-medium text-sm">Date</th>
            <th className="text-left py-3 px-3 text-gray-200 font-medium text-sm">Type</th>
            <th className="text-left py-3 px-3 text-gray-200 font-medium text-sm">Description</th>
            <th className="text-right py-3 px-3 text-gray-200 font-medium text-sm">Amount</th>
            <th className="text-right py-3 px-3 text-gray-200 font-medium text-sm">Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction, index) => {
            let formattedDate = 'N/A';
            try {
              const createdAt = new Date(transaction.createdAt);
              if (createdAt instanceof Date && !isNaN(createdAt)) {
                formattedDate = format(createdAt, 'MMM dd, yyyy');
              }
            } catch (error) {
              console.error('Date formatting error:', error);
            }

            // Determine transaction type styling
            const isCredit = transaction.type === 'booking_payment';
            const typeStyle = isCredit
              ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'
              : 'bg-gray-200/10 text-gray-200 border border-gray-200/20';

            // Format amount display
            const amountDisplay = `${isCredit ? '+' : '-'}₦${Math.abs(transaction.amount || 0).toLocaleString()}`;

            return (
              <tr key={transaction._id || index} className={`border-b border-yellow-400/20 hover:bg-yellow-400/5 transition-colors duration-200 ${index % 2 === 0 ? 'bg-black/90' : 'bg-black/70'}`}>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <FaCalendar className="text-yellow-400 w-4 h-4" />
                    <span className="text-gray-200">{formattedDate}</span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm ${typeStyle}`}>
                    {isCredit ? <FaArrowUp className="w-4 h-4" /> : <FaArrowDown className="w-4 h-4" />}
                    {transaction.type === 'booking_payment' ? 'Payment' : 'Withdrawal'}
                  </span>
                </td>
                <td className="py-4 px-4 text-gray-200">{transaction.description || 'Transaction'}</td>
                <td className={`py-4 px-4 text-right font-medium ${isCredit ? 'text-yellow-400' : 'text-gray-200'}`}>
                  {amountDisplay}
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm ${
                    transaction.status === 'completed'
                      ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'
                      : 'bg-gray-200/10 text-gray-200 border border-gray-200/20'
                  }`}>
                    {transaction.status === 'completed' ? <FaCheckCircle className="w-4 h-4" /> : <FaTimesCircle className="w-4 h-4" />}
                    {transaction.status || 'pending'}
                  </span>
                </td>
              </tr>
            );
          })}
          {transactions.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center py-8 text-gray-200">No transactions found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AgentTransactionTable; 