import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa'; // Import icons for success and failed statuses

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([
    {
      id: '4231451',
      username: 'john_doe',
      houseCategory: 'Apartment',
      amount: '+₦4,999,000.00',
      date: 'Dec. 09 11:21',
      status: 'Success',
    },
    {
      id: '4231452',
      username: 'jane_doe',
      houseCategory: 'Duplex',
      amount: '+₦2,139,000.00',
      date: 'Dec. 09 11:21',
      status: 'Failed',
    },
    {
      id: '4231453',
      username: 'michael_smith',
      houseCategory: 'Apartment',
      amount: '+₦8,999,000.00',
      date: 'Dec. 09 11:21',
      status: 'Success',
    },
    {
      id: '4231454',
      username: 'sarah_lee',
      houseCategory: 'Duplex',
      amount: '+₦599,000.00',
      date: 'Dec. 09 11:21',
      status: 'Failed',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");

  // Handle the search functionality
  const filteredTransactions = transactions.filter((transaction) =>
    transaction.id.includes(searchTerm) ||
    transaction.username.includes(searchTerm) ||
    transaction.amount.includes(searchTerm) ||
    transaction.date.includes(searchTerm) ||
    transaction.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="overflow-x-auto p-6">
      {/* Search Input */}
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Transaction History</h2>
        <input
          type="text"
          placeholder="Search Transactions"
          className="input input-bordered input-sm w-1/3"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="relative overflow-hidden shadow-md rounded-lg">
        {/* Updated Table with DaisyUI Styles */}
        <table className="table table-zebra w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th className="px-6 py-3">Username</th>
              <th className="px-6 py-3">House Category</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr key={transaction.id} className="bg-white dark:bg-gray-800">
                <td className="px-6 py-4 flex items-center space-x-3">
                  {/* Round letter icon */}
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center">
                    {transaction.username[0].toUpperCase()}
                  </div>
                  <span>{transaction.username}</span>
                </td>
                <td className="px-6 py-4">{transaction.houseCategory}</td>
                <td className="px-6 py-4">{transaction.amount}</td>
                <td className="px-6 py-4">{transaction.date}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-white ${
                      transaction.status === 'Success'
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                  >
                    {transaction.status === 'Success' ? (
                      <FaCheckCircle className="inline-block mr-2 text-white" />
                    ) : (
                      <FaTimesCircle className="inline-block mr-2 text-white" />
                    )}
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
