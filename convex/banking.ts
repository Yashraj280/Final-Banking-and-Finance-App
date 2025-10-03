import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get current user's bank accounts
export const getUserBankAccounts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db
      .query("bankAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

// Add a new bank account
export const addBankAccount = mutation({
  args: {
    accountHolderName: v.string(),
    bankName: v.string(),
    accountNumber: v.string(),
    ifscCode: v.string(),
    balance: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if account already exists
    const existingAccount = await ctx.db
      .query("bankAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("accountNumber"), args.accountNumber))
      .first();

    if (existingAccount) {
      throw new Error("Account with this number already exists");
    }

    return await ctx.db.insert("bankAccounts", {
      userId,
      ...args,
    });
  },
});

// Perform a transfer
export const performTransfer = mutation({
  args: {
    sourceAccountId: v.id("bankAccounts"),
    destinationBankName: v.string(),
    destinationAccountNumber: v.string(),
    destinationIfscCode: v.string(),
    amount: v.number(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Get source account
    const sourceAccount = await ctx.db.get(args.sourceAccountId);
    if (!sourceAccount || sourceAccount.userId !== userId) {
      throw new Error("Source account not found or not owned by user");
    }

    // Check sufficient balance
    if (sourceAccount.balance < args.amount) {
      throw new Error("Insufficient balance");
    }

    // Update source account balance
    await ctx.db.patch(args.sourceAccountId, {
      balance: sourceAccount.balance - args.amount,
    });

    // Create transaction record
    await ctx.db.insert("transactions", {
      userId,
      amount: args.amount,
      sourceBankName: sourceAccount.bankName,
      sourceAccountNumber: sourceAccount.accountNumber,
      destinationBankName: args.destinationBankName,
      destinationAccountNumber: args.destinationAccountNumber,
      destinationIfscCode: args.destinationIfscCode,
      status: "completed",
      type: "transfer",
      description: args.description,
    });

    return { success: true };
  },
});

// Get user's transaction history
export const getTransactionHistory = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(50);
  },
});

// Get monthly spending data for charts
export const getMonthlySpending = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const transactions = await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("type"), "transfer"))
      .collect();

    // Group by month
    const monthlyData: Record<string, number> = {};
    
    transactions.forEach((transaction) => {
      const date = new Date(transaction._creationTime);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + transaction.amount;
    });

    return Object.entries(monthlyData)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));
  },
});

// Get account balance summary
export const getAccountSummary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const accounts = await ctx.db
      .query("bankAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    const recentTransactions = await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(5);

    return {
      totalBalance,
      accountCount: accounts.length,
      recentTransactions,
    };
  },
});
