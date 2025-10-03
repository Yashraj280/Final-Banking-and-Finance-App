import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function TransferSection() {
  const [formData, setFormData] = useState({
    sourceAccountId: "",
    destinationBankName: "",
    destinationAccountNumber: "",
    destinationIfscCode: "",
    amount: "",
    description: "",
  });

  const accounts = useQuery(api.banking.getUserBankAccounts);
  const performTransfer = useMutation(api.banking.performTransfer);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await performTransfer({
        sourceAccountId: formData.sourceAccountId as any,
        destinationBankName: formData.destinationBankName,
        destinationAccountNumber: formData.destinationAccountNumber,
        destinationIfscCode: formData.destinationIfscCode.toUpperCase(),
        amount: parseFloat(formData.amount),
        description: formData.description || undefined,
      });
      
      setFormData({
        sourceAccountId: "",
        destinationBankName: "",
        destinationAccountNumber: "",
        destinationIfscCode: "",
        amount: "",
        description: "",
      });
      toast.success("Transfer completed successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Transfer failed");
    }
  };

  if (!accounts || accounts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">💸</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No accounts available</h3>
        <p className="text-gray-600">Add a bank account first to make transfers</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Transfer Money</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Source Account */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Account
            </label>
            <select
              required
              value={formData.sourceAccountId}
              onChange={(e) => setFormData({ ...formData, sourceAccountId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select source account</option>
              {accounts.map((account) => (
                <option key={account._id} value={account._id}>
                  {account.bankName} - ****{account.accountNumber.slice(-4)} (₹{account.balance.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          {/* Destination Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Destination Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.destinationBankName}
                  onChange={(e) => setFormData({ ...formData, destinationBankName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  IFSC Code
                </label>
                <input
                  type="text"
                  required
                  value={formData.destinationIfscCode}
                  onChange={(e) => setFormData({ ...formData, destinationIfscCode: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account Number
              </label>
              <input
                type="text"
                required
                value={formData.destinationAccountNumber}
                onChange={(e) => setFormData({ ...formData, destinationAccountNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Amount and Description */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (Optional)
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Payment for..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Transfer Money
          </button>
        </form>
      </div>
    </div>
  );
}
