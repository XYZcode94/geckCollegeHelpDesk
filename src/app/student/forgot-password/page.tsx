"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Loader2, AlertTriangle, CheckCircle2, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to request reset link.");
      }

      setMessage({ type: "success", text: "If an account exists, a password reset link has been sent to your email." });
      setEmail("");
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4">
        
        <Link href="/student/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Back to Login
        </Link>

        <div className="bg-card py-8 px-4 shadow-xl border border-border rounded-3xl sm:px-10 space-y-6">
          
          <div className="text-center">
            <h2 className="text-2xl font-black text-foreground">Reset Password</h2>
            <p className="text-xs text-muted-foreground mt-1">Enter your registered email to receive a secure link.</p>
          </div>

          {message && (
            <div className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
              message.type === "success" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "border-destructive/20 bg-destructive/10 text-destructive"
            }`}>
              {message.type === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertTriangle className="h-5 w-5 shrink-0" />}
              <span className="leading-tight">{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block font-bold text-muted-foreground mb-1">Registered Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-background focus:border-indigo-600 focus:outline-none"
                  placeholder="student@college.edu.in"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white font-bold py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Send Reset Link</span>
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}