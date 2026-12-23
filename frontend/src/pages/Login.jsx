import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [password, setPass] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login, resendCode } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/");
    } catch (err) {
      if (err.needsVerification) {
        try {
          await resendCode(err.email);
        } catch {
          // ignore resend cooldown errors
        }
        navigate("/verify-email", { state: { email: err.email } });
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access your favorites and movie details">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
          required
        />

        <PasswordInput
          value={password}
          onChange={(e) => setPass(e.target.value)}
          placeholder="Password"
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-center">
            {error}
          </p>
        )}

        <div className="text-right">
          <Link to="/forgot-password" className="text-xs text-zinc-400 hover:text-red-400 transition">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-800/60 disabled:cursor-not-allowed transition text-white font-semibold py-3 rounded-xl shadow-lg shadow-red-600/20"
        >
          {submitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-400 mt-6">
        Don't have an account?{" "}
        <Link to="/signup" className="text-red-400 hover:text-red-300 font-medium transition">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
