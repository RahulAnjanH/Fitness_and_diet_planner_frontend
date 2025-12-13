import { useState } from "react";
import { loginUser } from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page">
      <div className="auth-decor">
        <div className="auth-grid" />
        <span className="auth-orb orb-one" />
        <span className="auth-orb orb-two" />
        <span className="auth-orb orb-three" />
      </div>

      <div className="auth-content">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="space-y-8 text-white">
            <span className="auth-tag">Welcome back</span>
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight">
                Reconnect with your{" "}
                <span className="bg-gradient-to-r from-sky-200 via-cyan-200 to-blue-300 bg-clip-text text-transparent">
                  fitness ritual
                </span>
              </h1>
              <p className="text-lg text-slate-100/80 max-w-2xl">
                Sync workouts, hydration and AI-powered plans in one lucid glass cockpit.
                Your personalized insights are waiting with live metrics and mood-aware reminders.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="auth-stat-card">
                <p className="text-3xl font-bold text-sky-200">120K+</p>
                <p className="text-xs uppercase tracking-wide text-slate-100/70">Workouts logged</p>
              </div>
              <div className="auth-stat-card">
                <p className="text-3xl font-bold text-rose-200">98%</p>
                <p className="text-xs uppercase tracking-wide text-slate-100/70">Goal adherence</p>
              </div>
              <div className="auth-stat-card">
                <p className="text-3xl font-bold text-emerald-200">24/7</p>
                <p className="text-xs uppercase tracking-wide text-slate-100/70">AI assistance</p>
              </div>
            </div>
          </div>

          <div className="glass-card-strong glass-tilt rounded-[30px] border border-white/25 shadow-[0_20px_70px_rgba(14,116,144,0.35)] p-8 sm:p-10">
            <div className="space-y-2 mb-6 text-center">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-200/70">Login</p>
              <h2 className="text-3xl font-semibold text-white">Access your cockpit</h2>
              <p className="text-slate-100/70 text-sm">Secure sign-in powered by zero-trust safeguards</p>
            </div>
            <form className="space-y-6" onSubmit={handleLogin}>
              {error && (
                <div className="bg-rose-500/20 backdrop-blur-sm border border-rose-300/60 text-rose-50 rounded-2xl px-4 py-3 text-sm font-medium shadow-inner shadow-rose-900/40">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-white">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="appearance-none block w-full px-4 py-3.5 rounded-2xl border border-white/30 bg-white/90 text-slate-900 placeholder-slate-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-200"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-semibold text-white">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="appearance-none block w-full px-4 py-3.5 rounded-2xl border border-white/30 bg-white/90 text-slate-900 placeholder-slate-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-200"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 py-3.5 text-base font-semibold text-white shadow-xl shadow-sky-900/40 hover:shadow-2xl hover:from-sky-400 hover:via-blue-400 hover:to-indigo-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-200 focus:ring-offset-slate-900/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

              <div className="text-center text-sm text-white/80">
                <span>Need a profile? </span>
                <Link
                  to="/register"
                  className="font-semibold text-sky-200 hover:text-white underline underline-offset-4 decoration-sky-200/60"
                >
                  Create one here
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
