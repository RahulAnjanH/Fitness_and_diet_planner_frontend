import { useEffect, useState } from "react";
import { logWater, todaysWater, setWaterTarget } from "../api";

export default function WaterTracker() {
  const [ml, setMl] = useState('');
  const [data, setData] = useState(null);
  const [target, setTarget] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const token = localStorage.getItem('token');

  const loadToday = async () => {
    try {
      const res = await todaysWater(token);
      setData(res.data);
      setTarget(res.data.target || 0);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.msg || 'Error loading water data' });
    }
  };

  useEffect(() => { loadToday(); }, []);

  const addLog = async (e) => {
    e?.preventDefault();
    if (!ml || Number(ml) <= 0) {
      setMessage({ type: 'error', text: 'Please enter a valid amount' });
      return;
    }
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await logWater({ amount: Number(ml) }, token);
      setMl('');
      setMessage({ type: 'success', text: 'Water intake logged successfully!' });
      await loadToday();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.msg || 'Failed to log water intake' });
    } finally {
      setLoading(false);
    }
  };

  const saveTarget = async (e) => {
    e?.preventDefault();
    if (!target || Number(target) <= 0) {
      setMessage({ type: 'error', text: 'Please enter a valid target' });
      return;
    }
    setLoading(true);
    try {
      await setWaterTarget({ waterTargetMl: Number(target) }, token);
      setMessage({ type: 'success', text: 'Target updated successfully!' });
      loadToday();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to set target' });
    } finally {
      setLoading(false);
    }
  };

  const quickAdd = (amount) => {
    setMl(amount.toString());
  };

  const percentage = data ? Math.min(100, Math.round((data.total / data.target) * 100)) : 0;
  const remaining = data ? Math.max(0, data.target - data.total) : 0;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-cyan-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">💧 Water Tracker</h1>
          <p className="text-lg text-gray-600">
            Stay hydrated and track your daily water intake
          </p>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-lg border-l-4 ${
            message.type === 'success' 
              ? 'bg-green-50 border-green-500 text-green-700' 
              : 'bg-red-50 border-red-500 text-red-700'
          }`}>
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Tracker */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Today's Progress</h2>
              
              <div className="text-center mb-6">
                <div className="relative w-48 h-48 mx-auto mb-4">
                  <svg className="transform -rotate-90 w-48 h-48">
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      stroke="#e5e7eb"
                      strokeWidth="16"
                      fill="none"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      stroke="#06b6d4"
                      strokeWidth="16"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 88 * (percentage / 100)} ${2 * Math.PI * 88}`}
                      strokeLinecap="round"
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div>
                      <div className="text-4xl font-bold text-gray-900">{percentage}%</div>
                      <div className="text-sm text-gray-500">Complete</div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-cyan-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">Consumed</div>
                    <div className="text-2xl font-bold text-cyan-700">{data ? data.total : 0} ml</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">Remaining</div>
                    <div className="text-2xl font-bold text-blue-700">{remaining} ml</div>
                  </div>
                </div>
                
                <div className="mt-4 text-sm text-gray-600">
                  Target: <span className="font-semibold text-gray-900">{data ? data.target : '—'} ml</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-6">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progress</span>
                  <span>{percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                    style={{ width: `${percentage}%` }}
                  >
                    {percentage > 15 && (
                      <span className="text-xs text-white font-semibold">{percentage}%</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Add Water Form */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Add Water Intake</h3>
              
              <form onSubmit={addLog} className="space-y-4">
                <div>
                  <label htmlFor="ml" className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (ml)
                  </label>
                  <input
                    id="ml"
                    type="number"
                    min="1"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all"
                    placeholder="Enter amount in ml"
                    value={ml}
                    onChange={e => setMl(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => quickAdd(250)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    250ml
                  </button>
                  <button
                    type="button"
                    onClick={() => quickAdd(500)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    500ml
                  </button>
                  <button
                    type="button"
                    onClick={() => quickAdd(750)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    750ml
                  </button>
                  <button
                    type="button"
                    onClick={() => quickAdd(1000)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    1000ml
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Adding..." : "Add Water"}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Set Target */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Set Daily Target</h3>
              <form onSubmit={saveTarget} className="space-y-4">
                <div>
                  <label htmlFor="target" className="block text-sm font-medium text-gray-700 mb-2">
                    Target (ml)
                  </label>
                  <input
                    id="target"
                    type="number"
                    min="1"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    placeholder="Enter target"
                    value={target}
                    onChange={e => setTarget(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Target
                </button>
              </form>
            </div>

            {/* Today's Entries */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Today's Entries</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {(data?.entries || []).length > 0 ? (
                  (data.entries || []).map((e) => (
                    <div key={e._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{e.amount} ml</div>
                        <div className="text-xs text-gray-500">
                          {new Date(e.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <div className="text-2xl">💧</div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <div className="text-4xl mb-2">💧</div>
                    <p className="text-sm">No entries yet today</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
