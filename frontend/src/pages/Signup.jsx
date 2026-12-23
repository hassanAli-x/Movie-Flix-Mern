import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";

function Signup() {
  const [username, setUser] = useState("");
  const [password, setPass] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signup({ username, name, email, password });
      navigate("/verify-email", { state: { email } });
    } catch (err) {
      setError(err.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join MovieFlix to save favorites and explore trailers">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Username (letters, numbers, _)"
          value={username}
          onChange={(e) => setUser(e.target.value)}
          className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
          required
        />
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl bg-zinc-800/80 border border-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition"
          required
        />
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
          placeholder="Password (min 8 characters)"
          minLength={8}
          maxLength={72}
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-center">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-800/60 disabled:cursor-not-allowed transition text-white font-semibold py-3 rounded-xl shadow-lg shadow-red-600/20"
        >
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-400 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-red-400 hover:text-red-300 font-medium transition">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Signup;
