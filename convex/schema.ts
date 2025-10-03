import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  bankAccounts: defineTable({
    userId: v.id("users"),
    accountHolderName: v.string(),
    bankName: v.string(),
    accountNumber: v.string(),
    ifscCode: v.string(),
    balance: v.number(),
  }).index("by_user", ["userId"]),

  transactions: defineTable({
    userId: v.id("users"),
    amount: v.number(),
    sourceBankName: v.string(),
    sourceAccountNumber: v.string(),
    destinationBankName: v.string(),
    destinationAccountNumber: v.string(),
    destinationIfscCode: v.string(),
    status: v.union(v.literal("pending"), v.literal("completed"), v.literal("failed")),
    type: v.union(v.literal("transfer"), v.literal("deposit"), v.literal("withdrawal")),
    description: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  budgets: defineTable({
    userId: v.id("users"),
    category: v.string(),
    monthlyLimit: v.number(),
    currentSpent: v.number(),
    month: v.string(), // Format: "2024-01"
  }).index("by_user", ["userId"])
    .index("by_user_and_month", ["userId", "month"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
