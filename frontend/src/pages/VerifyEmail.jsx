import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

function VerifyEmail() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { verifyCode, resendCode } = useAuth();

  const email = state?.email;
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) {
    return (
      <AuthLayout title="Verify your email" subtitle="Sign up or log in first so we know which email to verify.">
        <div className="text-center">
          <Link
            to="/signup"
            className="inline-block bg-red-600 hover:bg-red-500 text-white font-semibold px-6 py-2.5 rounded-xl transition"
          >
            Go to Sign up
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      await verifyCode({ email, code });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    try {
      const message = await resendCode(email);
      setInfo(message);
      setCooldown(60);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={`We sent a 6-digit code to ${email}. Check your spam folder too.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3.5 text-white text-center text-2xl tracking-[0.5em] placeholder-zinc-600 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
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
          disabled={submitting || code.length !== 6}
          className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-800/60 disabled:cursor-not-allowed transition text-white font-semibold py-3 rounded-xl shadow-lg shadow-red-600/20"
        >
          {submitting ? "Verifying..." : "Verify"}
        </button>
      </form>

      <div className="text-center text-sm text-zinc-400 mt-6">
        Didn't get a code?{" "}
        <button
          onClick={handleResend}
          disabled={cooldown > 0}
          className="text-red-400 hover:text-red-300 disabled:text-zinc-500 disabled:cursor-not-allowed font-medium transition"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>

      <p className="text-center mt-4">
        <Link to="/login" className="text-zinc-500 hover:text-zinc-300 transition text-xs">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default VerifyEmail;
