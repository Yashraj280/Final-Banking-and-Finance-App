import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

export function BudgetCharts() {
  const monthlySpending = useQuery(api.banking.getMonthlySpending);

  if (!monthlySpending) {
    return (
      <div className="animate-pulse">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="h-64 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  // Format data for charts
  const chartData = monthlySpending.map(item => ({
    month: new Date(item.month + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    amount: item.amount,
  }));

  // Calculate spending categories (mock data for demonstration)
  const categoryData = [
    { category: 'Transfers', amount: monthlySpending.reduce((sum, item) => sum + item.amount, 0) * 0.6 },
    { category: 'Bills', amount: monthlySpending.reduce((sum, item) => sum + item.amount, 0) * 0.25 },
    { category: 'Shopping', amount: monthlySpending.reduce((sum, item) => sum + item.amount, 0) * 0.15 },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Budget Analysis</h2>
      
      {chartData.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📈</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No spending data yet</h3>
          <p className="text-gray-600">Make some transactions to see your spending patterns</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Spending Trend */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Monthly Spending Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']} />
                <Line type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Category-wise Spending */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Category-wise Spending</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis tickFormatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']} />
                <Bar dataKey="amount" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Spending Summary */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Spending Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-red-600">Total Spent</h4>
              <p className="text-2xl font-bold text-red-900">
                ₹{monthlySpending.reduce((sum, item) => sum + item.amount, 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-600">Average Monthly</h4>
              <p className="text-2xl font-bold text-blue-900">
                ₹{Math.round(monthlySpending.reduce((sum, item) => sum + item.amount, 0) / Math.max(monthlySpending.length, 1)).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-green-600">Transactions</h4>
              <p className="text-2xl font-bold text-green-900">{monthlySpending.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
