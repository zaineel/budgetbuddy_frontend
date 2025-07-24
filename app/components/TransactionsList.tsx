"use client";

import { useEffect, useState } from "react";
import type { PlaidTransaction } from "../types/plaid";

interface TransactionsListProps {
  userId: string;
}

const TransactionsList: React.FC<TransactionsListProps> = ({ userId }) => {
  const [transactions, setTransactions] = useState<PlaidTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/transactions?userId=${userId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();
      setTransactions(data.transactions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchTransactions();
    }
  }, [userId]);

  if (loading) {
    return <div className='p-4'>Loading transactions...</div>;
  }

  if (error) {
    return (
      <div className='text-red-600 p-4 border border-red-300 rounded'>
        Error: {error}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className='p-4 text-gray-500'>
        No transactions found. Connect a bank account to get started.
      </div>
    );
  }

  return (
    <div className='space-y-2'>
      <h2 className='text-xl font-semibold mb-3'>Recent Transactions</h2>
      {transactions.map((transaction) => (
        <div
          key={transaction.transaction_id}
          className='border p-3 rounded hover:bg-gray-50'>
          <div className='flex justify-between items-start'>
            <div>
              <span className='font-medium'>{transaction.name}</span>
              {transaction.merchant_name && (
                <div className='text-sm text-gray-600'>
                  {transaction.merchant_name}
                </div>
              )}
            </div>
            <span
              className={`font-semibold ${
                transaction.amount > 0 ? "text-red-500" : "text-green-500"
              }`}>
              ${Math.abs(transaction.amount).toFixed(2)}
            </span>
          </div>
          <div className='text-sm text-gray-500 mt-1'>
            {new Date(transaction.date).toLocaleDateString()}
            {transaction.category && transaction.category.length > 0 && (
              <span> • {transaction.category[0]}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionsList;
