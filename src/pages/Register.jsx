import { useState } from "react";
import { registerUser } from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerUser({ name, email, password });
      setSuccess(true);
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page register-page">
      <div className="auth-decor">
        <div className="auth-grid" />
        <span className="auth-orb orb-one" />
        <span className="auth-orb orb-two" />
        <span className="auth-orb orb-three" />
      </div>

      <div className="auth-content">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] items-center">
          <div className="space-y-8 text-white">
            <span
              className="auth-tag"
              style={{
                "--auth-tag-bg": "rgba(16, 185, 129, 0.18)",
                "--auth-tag-border": "rgba(167, 243, 208, 0.55)",
                "--auth-tag-color": "#ecfdf5",
                "--auth-tag-dot": "#6ee7b7",
              }}
            >
              Start today
            </span>
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight">
                Build your{" "}
                <span className="bg-gradient-to-r from-emerald-200 via-teal-100 to-lime-200 bg-clip-text text-transparent">
                  luminous wellness stack
                </span>
              </h1>
              <p className="text-lg text-slate-100/80 max-w-xl">
                Register to unlock adaptive workout schedules, AI-generated meal plans, and a self-aware dashboard
                that grows brighter with your consistency.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="auth-stat-card border-emerald-200/30">
                <p className="text-3xl font-bold text-emerald-200">+350</p>
                <p className="text-xs uppercase tracking-wide text-slate-100/70">Personalized diets</p>
              </div>
              <div className="auth-stat-card border-orange-200/30">
                <p className="text-3xl font-bold text-orange-200">8.6h</p>
                <p className="text-xs uppercase tracking-wide text-slate-100/70">Average weekly streak</p>
              </div>
            </div>
          </div>

          <div className="glass-card-strong glass-tilt rounded-[32px] border border-white/25 shadow-[0_20px_70px_rgba(16,185,129,0.35)] p-8 sm:p-10">
            <div className="space-y-3 text-center mb-6">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-200/70">Register</p>
              <h2 className="text-3xl font-semibold text-white">Create your profile</h2>
              <p className="text-slate-100/70 text-sm">We’ll tailor the experience based on your goals</p>
            </div>

            <form className="space-y-6" onSubmit={handleRegister}>
              {success && (
                <div className="bg-emerald-400/20 border border-emerald-200/60 text-emerald-50 rounded-2xl px-4 py-3 text-sm font-medium shadow-inner shadow-emerald-900/40">
                  Registration successful! Redirecting...
                </div>
              )}

              {error && (
                <div className="bg-rose-500/20 border border-rose-200/70 text-rose-50 rounded-2xl px-4 py-3 text-sm font-medium shadow-inner shadow-rose-900/40">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-semibold text-white">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className="appearance-none block w-full px-4 py-3.5 rounded-2xl border border-white/30 bg-white/90 text-slate-900 placeholder-slate-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-200"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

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
                  className="appearance-none block w-full px-4 py-3.5 rounded-2xl border border-white/30 bg-white/90 text-slate-900 placeholder-slate-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-200"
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
                  autoComplete="new-password"
                  required
                  className="appearance-none block w-full px-4 py-3.5 rounded-2xl border border-white/30 bg-white/90 text-slate-900 placeholder-slate-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-200"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading || success}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 py-3.5 text-base font-semibold text-slate-900 shadow-xl shadow-emerald-900/30 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-200 focus:ring-offset-slate-900/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Creating account..." : success ? "Success!" : "Create account"}
              </button>

              <div className="text-center text-sm text-white/80">
                <span>Already have an account? </span>
                <Link
                  to="/"
                  className="font-semibold text-emerald-200 hover:text-white underline underline-offset-4 decoration-emerald-200/70"
                >
                  Sign in here
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
