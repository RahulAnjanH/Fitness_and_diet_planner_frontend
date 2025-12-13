import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";
import { getProgressOverview } from "../api";

export default function Progress() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await getProgressOverview(token);
        if (isMounted) setOverview(res.data);
      } catch (err) {
        if (isMounted) setError(err.response?.data?.error || err.message || "Failed to load progress");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    if (token) load();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const workoutSummary = overview?.workoutStats?.summary || {};
  const hydrationTrend = overview?.hydrationTrend || [];
  const weightTrend = overview?.weightTrend || [];
  const workoutTrend = overview?.workoutStats?.trend || [];

  return (
    <div className="relative min-h-screen w-full bg-slate-950 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-black" />
      <div className="absolute inset-0 opacity-30 blur-3xl" style={{
        background: "radial-gradient(circle at 20% 20%, rgba(59,130,246,0.3), transparent 40%), radial-gradient(circle at 80% 0%, rgba(236,72,153,0.25), transparent 45%), radial-gradient(circle at 70% 80%, rgba(16,185,129,0.25), transparent 45%)"
      }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-white">
        <header className="mb-10">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-300/80 mb-3">Progress monitoring</p>
          <h1 className="text-4xl sm:text-5xl font-black leading-tight">
            Visualize your{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-200 to-purple-300 bg-clip-text text-transparent">
              wellness trajectory
            </span>
          </h1>
          <p className="mt-4 text-lg text-slate-300 max-w-2xl">
            Every hydration log, weigh-in, and completed workout feeds directly into this cockpit so you can course-correct with confidence.
          </p>
        </header>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-14 w-14 rounded-full border-4 border-white/20 border-t-cyan-300 animate-spin mb-6" />
            <p className="text-slate-300 font-medium">Syncing your latest progress…</p>
          </div>
        )}

        {!loading && error && (
          <div className="mb-8 rounded-2xl border border-rose-400/40 bg-rose-500/10 px-6 py-4 text-rose-100">
            <p className="font-semibold">Unable to load progress</p>
            <p className="text-sm opacity-80 mt-1">{error}</p>
          </div>
        )}

        {!loading && !error && overview && (
          <>
            <section className="grid gap-6 md:grid-cols-3 mb-10">
              {[
                {
                  label: "Weekly sessions",
                  value: workoutSummary.weeklySessions ?? 0,
                  accent: "from-sky-500/80 to-indigo-500/70",
                  sub: "Logged workouts in the past 7 days",
                },
                {
                  label: "Avg. duration",
                  value: workoutSummary.avgDuration ? `${workoutSummary.avgDuration} min` : "—",
                  accent: "from-emerald-400/80 to-cyan-400/70",
                  sub: "Average per completed session",
                },
                {
                  label: "Completion quality",
                  value: workoutSummary.avgCompletionRate ? `${workoutSummary.avgCompletionRate}%` : "—",
                  accent: "from-pink-400/80 to-purple-500/70",
                  sub: "Average adherence to planned sets",
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.5)] backdrop-blur-xl"
                >
                  <p className="text-sm uppercase tracking-wide text-slate-300">{card.label}</p>
                  <div className="mt-3 text-4xl font-black">
                    <span className={`bg-gradient-to-r ${card.accent} bg-clip-text text-transparent`}>
                      {card.value}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{card.sub}</p>
                </div>
              ))}
            </section>

            <section className="grid gap-6 lg:grid-cols-3 mb-10">
              <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">Weight & BMI trend</h2>
                    <p className="text-sm text-slate-400">Latest recorded BMIs from your calculations</p>
                  </div>
                </div>
                {weightTrend.length ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="dateLabel" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ background: "#0f172a", borderRadius: "0.75rem", border: "1px solid #1e293b" }} />
                        <Line type="monotone" dataKey="weight" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="bmi" stroke="#f472b6" strokeWidth={2} strokeDasharray="5 5" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 mt-6">No BMI entries yet. Log a BMI calculation to unlock this chart.</p>
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                <h2 className="text-xl font-semibold text-white mb-1">Hydration trend</h2>
                <p className="text-sm text-slate-400 mb-4">Daily intake vs target for the past week</p>
                {hydrationTrend.length ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={hydrationTrend}>
                        <defs>
                          <linearGradient id="hydroFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#34d399" stopOpacity={0.05} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="dateLabel" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ background: "#0f172a", borderRadius: "0.75rem", border: "1px solid #1e293b" }} />
                        <Area type="monotone" dataKey="total" stroke="#34d399" fillOpacity={1} fill="url(#hydroFill)" />
                        <Line type="monotone" dataKey="target" stroke="#fbbf24" strokeWidth={2} dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 mt-6">Track your water intake to populate this insight.</p>
                )}
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">Workout consistency</h2>
                    <p className="text-sm text-slate-400">Sessions completed per day</p>
                  </div>
                </div>
                {workoutTrend.length ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={workoutTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="dateLabel" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" allowDecimals={false} />
                        <Tooltip contentStyle={{ background: "#0f172a", borderRadius: "0.75rem", border: "1px solid #1e293b" }} />
                        <Bar dataKey="sessions" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 mt-6">Log workouts to start measuring consistency.</p>
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                <h2 className="text-xl font-semibold text-white mb-4">Recent workouts</h2>
                <div className="space-y-4">
                  {(overview.workoutStats?.recent || []).length ? (
                    overview.workoutStats.recent.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-2xl border border-white/5 bg-white/5 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-white">{log.title}</p>
                            <p className="text-xs text-slate-400 uppercase tracking-wide">{log.difficulty}</p>
                          </div>
                          <span
                            className={`text-xs font-semibold px-3 py-1 rounded-full ${
                              log.status === "completed"
                                ? "bg-emerald-500/20 text-emerald-200"
                                : "bg-amber-500/20 text-amber-200"
                            }`}
                          >
                            {log.status}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
                          <span>{log.durationMinutes ? `${log.durationMinutes} min` : "—"}</span>
                          <span>{log.completionRate ? `${log.completionRate}% match` : ""}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                          {new Date(log.completedAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400">No sessions recorded yet.</p>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

