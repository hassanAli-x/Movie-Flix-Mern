import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      {/* Subtle ambient red glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-red-600/15 blur-[120px]" />

      <Link to="/" className="relative flex items-center mb-8 group">
        <BrandLogo size="lg" />
      </Link>

      <div className="relative w-full max-w-md bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white text-center">
          {title}
        </h1>
        {subtitle && (
          <p className="text-zinc-400 text-sm text-center mt-2 mb-7">{subtitle}</p>
        )}
        <div className={subtitle ? "" : "mt-6"}>{children}</div>
      </div>
    </div>
  );
}

export default AuthLayout;
