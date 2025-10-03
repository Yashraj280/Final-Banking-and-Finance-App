import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { CustomAuthForm } from "./CustomAuthForm";
import { SignOutButton } from "./SignOutButton";
import { Dashboard } from "./Dashboard";
import { Toaster } from "sonner";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Authenticated>
        <Dashboard />
      </Authenticated>
      <Unauthenticated>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-8">
          <div className="w-full max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mb-4 shadow-lg">
                <span className="text-2xl text-white font-bold">₹</span>
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                शुभलाभ
              </h1>
              <p className="text-gray-600 text-lg">Your Personal Banking Dashboard</p>
            </div>
            <CustomAuthForm />
          </div>
        </div>
      </Unauthenticated>
      <Toaster />
    </div>
  );
}
