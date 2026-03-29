"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function AuthPage() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"PHONE" | "OTP">("PHONE");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        const { error } = await authClient.phoneNumber.sendOtp({
            phoneNumber,
        });
        
        if (error) throw error;
        
        toast.success("OTP sent!");
        setStep("OTP");
    } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to send OTP");
    } finally {
        setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        const { data, error } = await authClient.phoneNumber.verify({
            phoneNumber,
            code: otp
        });
        console.log("data ", data);
        if (error) throw error;
        
        toast.success("Logged in successfully");
        router.push("/");
    } catch (err: any) {
        toast.error(err.message || "Invalid OTP");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded-lg shadow-sm bg-white">
      <h1 className="text-2xl font-bold mb-6 text-center">Sign In / Sign Up</h1>
      
      {step === "PHONE" ? (
        <form onSubmit={handleSendOTP} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Phone Number</label>
            <input
              type="tel"
              placeholder="+1234567890"
              className="w-full p-2 border rounded"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-black text-white p-2 rounded hover:bg-gray-800 disabled:opacity-50 flex justify-center"
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : "Send OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="space-y-4">
          <div>
             <label className="block text-sm font-medium mb-1">Enter OTP</label>
             <input
               type="text"
               placeholder="123456"
               className="w-full p-2 border rounded"
               value={otp}
               onChange={(e) => setOtp(e.target.value)}
               required
             />
          </div>
          <button 
             type="submit" 
             className="w-full bg-black text-white p-2 rounded hover:bg-gray-800 disabled:opacity-50 flex justify-center"
             disabled={loading}
          >
             {loading ? <Loader2 className="animate-spin" /> : "Verify OTP"}
          </button>
          <button
             type="button"
             onClick={() => setStep("PHONE")}
             className="w-full text-sm text-gray-500 hover:underline text-center"
          >
             Back
          </button>
        </form>
      )}
    </div>
  );
}
