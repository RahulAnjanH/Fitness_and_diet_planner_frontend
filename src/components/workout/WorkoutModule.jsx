// frontend/src/components/workout/WorkoutModule.jsx
import React, { useEffect, useState } from "react";
import { fetchWorkoutsList } from "../../services/workoutApiClient";
import WorkoutCardSmall from "./WorkoutCardSmall";
import WorkoutDemoPlayer from "./WorkoutDemoPlayer";

/**
 * WorkoutModule (debug-friendly)
 * - logs network activity to console
 * - shows user-friendly messages onscreen
 * - falls back to a small mock list if backend fails
 */
export default function WorkoutModule() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null); // workout object or id
  const [error, setError] = useState(null);
  const [usedMock, setUsedMock] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      console.info("[WorkoutModule] loading workouts from API...");

      try {
        const resp = await fetchWorkoutsList(); // this calls /api/workouts
        console.info("[WorkoutModule] API response:", resp);

        if (resp && resp.ok && Array.isArray(resp.workouts)) {
          setWorkouts(resp.workouts);
          setUsedMock(false);
        } else {
          // Unexpected shape or empty - show message and optionally use mock
          const msg = resp?.error || "API returned empty or unexpected data.";
          console.warn("[WorkoutModule] unexpected response shape:", resp);
          setError(msg);
          // fallback to mock
          setWorkouts(getMockWorkouts());
          setUsedMock(true);
        }
      } catch (err) {
        console.error("[WorkoutModule] request failed:", err);
        setError("Failed to load workouts from server. See console for details.");
        setWorkouts(getMockWorkouts());
        setUsedMock(true);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // small mock in case backend is unreachable
  function getMockWorkouts() {
    return [
      {
        _id: "mock-1",
        title: "Mock: Full Body Beginner",
        shortDesc: "Sample workout (mock). If you see this, backend likely didn't respond.",
        difficulty: "beginner",
        durationMin: 20,
        thumbnailUrl: "https://i.ytimg.com/vi/ml6cT4AZdqI/hqdefault.jpg"
      },
      {
        _id: "mock-2",
        title: "Mock: Yoga Flow",
        shortDesc: "Sample yoga session.",
        difficulty: "beginner",
        durationMin: 15,
        thumbnailUrl: "https://i.ytimg.com/vi/v7AYKMP6rOE/hqdefault.jpg"
      }
    ];
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-orange-50 to-red-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">💪 Workouts</h1>
          <p className="text-lg text-gray-600">
            Explore guided workout sessions with video demonstrations
          </p>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            <p className="mt-4 text-gray-600">Loading workouts...</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-yellow-50 border-l-4 border-yellow-400">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-yellow-400 text-xl">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-yellow-800">
                  <strong>Warning:</strong> {error}
                </p>
                <div className="mt-2 text-xs text-yellow-700">
                  If this persists, check that your backend is running and reachable at the API base URL configured in
                  <code className="mx-1 bg-yellow-100 px-1 rounded">VITE_API_BASE</code> or defaults to <code>http://localhost:5000</code>.
                </div>
              </div>
            </div>
          </div>
        )}

        {usedMock && (
          <div className="mb-6 p-4 rounded-lg bg-blue-50 border-l-4 border-blue-400">
            <p className="text-sm text-blue-800">
              The UI is showing mock workouts so you can test the player. If you want real data, ensure backend is running.
            </p>
          </div>
        )}

        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {workouts.length > 0 ? (
              workouts.map((w) => (
                <WorkoutCardSmall key={w._id || w.id} workout={w} onOpen={() => setSelected(w)} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-6xl mb-4">💪</div>
                <p className="text-gray-500 text-lg">No workouts available.</p>
              </div>
            )}
          </div>
        )}

        {/* Modal player */}
        {selected && (
          <WorkoutDemoPlayer workoutId={selected._id || selected.id} onClose={() => setSelected(null)} />
        )}
      </div>
    </div>
  );
}
