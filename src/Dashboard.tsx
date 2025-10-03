import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignOutButton } from "./SignOutButton";
import { AccountsSection } from "./AccountsSection";
import { TransferSection } from "./TransferSection";
import { TransactionHistory } from "./TransactionHistory";
import { BudgetCharts } from "./BudgetCharts";

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "accounts" | "transfer" | "history" | "budget">("overview");
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const accountSummary = useQuery(api.banking.getAccountSummary);

  const tabs = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "accounts", label: "Accounts", icon: "🏦" },
    { id: "transfer", label: "Transfer", icon: "💸" },
    { id: "history", label: "History", icon: "📋" },
    { id: "budget", label: "Budget", icon: "📈" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">शुभलाभ</h1>
              <span className="ml-3 text-gray-500">Banking Dashboard</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Welcome back,</p>
                <p className="font-semibold text-gray-900">
                  {loggedInUser?.name || loggedInUser?.email?.split('@')[0] || 'User'}
                </p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {(loggedInUser?.name || loggedInUser?.email || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">
                Welcome back, {loggedInUser?.name || loggedInUser?.email?.split('@')[0] || 'User'}! 👋
              </h2>
              <p className="text-blue-100">Here's your financial overview for today</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Account Overview</h2>
              {accountSummary ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-blue-600">Total Balance</h3>
                    <p className="text-2xl font-bold text-blue-900">
                      ₹{accountSummary.totalBalance.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-green-600">Active Accounts</h3>
                    <p className="text-2xl font-bold text-green-900">{accountSummary.accountCount}</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-purple-600">Recent Transactions</h3>
                    <p className="text-2xl font-bold text-purple-900">{accountSummary.recentTransactions.length}</p>
                  </div>
                </div>
              ) : (
                <div className="animate-pulse">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-gray-200 h-20 rounded-lg"></div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <BudgetCharts />
          </div>
        )}
        
        {activeTab === "accounts" && <AccountsSection />}
        {activeTab === "transfer" && <TransferSection />}
        {activeTab === "history" && <TransactionHistory />}
        {activeTab === "budget" && <BudgetCharts />}
      </main>
    </div>
  );
}
