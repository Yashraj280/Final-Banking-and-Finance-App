"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";

export function CustomAuthForm() {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const formDataObj = new FormData();
      formDataObj.set("flow", flow);
      formDataObj.set("email", formData.email);
      formDataObj.set("password", formData.password);
      
      if (flow === "signUp" && formData.name) {
        formDataObj.set("name", formData.name);
      }
      
      await signIn("password", formDataObj);
      toast.success(flow === "signIn" ? "Welcome back!" : "Account created successfully!");
    } catch (error: any) {
      let toastTitle = "";
      if (error.message.includes("Invalid password")) {
        toastTitle = "Invalid password. Please try again.";
      } else if (error.message.includes("User already exists")) {
        toastTitle = "An account with this email already exists. Please sign in instead.";
        setFlow("signIn");
      } else if (error.message.includes("User not found")) {
        toastTitle = "No account found with this email. Please sign up first.";
        setFlow("signUp");
      } else {
        toastTitle = flow === "signIn"
          ? "Could not sign in. Please check your credentials."
          : "Could not create account. Please try again.";
      }
      toast.error(toastTitle);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {flow === "signIn" ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-gray-600">
            {flow === "signIn" 
              ? "Sign in to access your शुभलाभ dashboard" 
              : "Join शुभलाभ to manage your finances"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {flow === "signUp" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password *
            </label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              placeholder="Enter your password"
              required
              minLength={6}
            />
            {flow === "signUp" && (
              <p className="text-xs text-gray-500 mt-1">Password must be at least 6 characters long</p>
            )}
          </div>
          
          <button 
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 focus:ring-4 focus:ring-blue-200 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed" 
            type="submit" 
            disabled={submitting}
          >
            {submitting ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                {flow === "signIn" ? "Signing in..." : "Creating account..."}
              </div>
            ) : (
              flow === "signIn" ? "Sign In" : "Create Account"
            )}
          </button>
        </form>
        
        <div className="mt-8 text-center">
          <p className="text-gray-600">
            {flow === "signIn"
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              type="button"
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-colors"
              onClick={() => {
                setFlow(flow === "signIn" ? "signUp" : "signIn");
                setFormData({ name: "", email: "", password: "" });
              }}
            >
              {flow === "signIn" ? "Sign up here" : "Sign in here"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
