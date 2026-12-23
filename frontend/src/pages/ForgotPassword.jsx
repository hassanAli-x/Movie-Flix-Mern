import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";

function ForgotPassword() {
  const navigate = useNavigate();
  const { forgotPassword, resetPassword } = useAuth();

  const [step, setStep] = useState("request"); // "request" | "reset"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      const message = await forgotPassword(email);
      setInfo(message);
      setStep("reset");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      await resetPassword({ email, code, newPassword });
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle={
        step === "request"
          ? "Enter your email to receive a 6-digit reset code."
          : `Enter the code sent to ${email} and your new password.`
      }
    >
      {step === "request" ? (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
            required
          />

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-center">
              {error}
            </p>
          )}
          {info && (
            <p className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2 text-center">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-800/60 disabled:cursor-not-allowed transition text-white font-semibold py-3 rounded-xl shadow-lg shadow-red-600/20"
          >
            {submitting ? "Sending..." : "Send Reset Code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white text-center text-xl tracking-[0.4em] placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
            required
          />

          <PasswordInput
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 characters)"
            minLength={8}
            maxLength={72}
          />

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-center">
              {error}
            </p>
          )}
          {info && (
            <p className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2 text-center">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || code.length !== 6}
            className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-800/60 disabled:cursor-not-allowed transition text-white font-semibold py-3 rounded-xl shadow-lg shadow-red-600/20"
          >
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}

      <p className="text-center text-sm text-zinc-400 mt-6">
        <Link to="/login" className="text-red-400 hover:text-red-300 font-medium transition">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default ForgotPassword;
