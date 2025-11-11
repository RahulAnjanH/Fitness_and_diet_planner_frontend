// frontend/src/components/workout/WorkoutDemoPlayer.jsx
import React, { useEffect, useRef, useState } from "react";
import { fetchWorkoutById, postWorkoutLog } from "../../services/workoutApiClient";

/**
 * Embeds YouTube watch URLs responsively.
 * When user clicks "Jump" we update iframe src to include &t=<seconds>s or ?start=<sec>
 * (YouTube supports start parameter 'start' or 't' in seconds).
 */

function toYouTubeEmbedUrl(watchUrl, startSec = 0) {
  if (!watchUrl) return "";
  // If the url already contains "embed", return with start param
  // Convert watch URL to embed: https://www.youtube.com/watch?v=VIDEO_ID -> https://www.youtube.com/embed/VIDEO_ID
  try {
    const u = new URL(watchUrl);
    const vid = u.searchParams.get("v") || (u.pathname ? u.pathname.split("/").pop() : null);
    if (!vid) return watchUrl;
    let embed = `https://www.youtube.com/embed/${vid}`;
    if (startSec && Number(startSec) > 0) {
      embed += `?start=${Number(startSec)}`;
    }
    return embed;
  } catch (err) {
    return watchUrl;
  }
}

export default function WorkoutDemoPlayer({ workoutId, onClose }) {
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [repCount, setRepCount] = useState(0);
  // iframe src state
  const [iframeSrc, setIframeSrc] = useState("");
  const iframeRef = useRef(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const resp = await fetchWorkoutById(workoutId);
        if (resp.ok) {
          setWorkout(resp.workout);
          // initialize iframe if youtube media exists
          const primary = resp.workout.media && resp.workout.media.length > 0 ? resp.workout.media[0] : null;
          if (primary && primary.type === "youtube") {
            setIframeSrc(toYouTubeEmbedUrl(primary.url, 0));
          }
        } else {
          setError(resp.error || "Failed to fetch workout");
        }
      } catch (err) {
        setError(err.message || "Failed to fetch workout");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [workoutId]);

  // We cannot reliably sync iframe currentTime with YouTube without API.
  // We'll instead update currentStepIndex when user clicks "Jump" or uses controls locally.
  function handleJumpToSec(sec) {
    const primary = workout.media && workout.media[0];
    if (primary && primary.type === "youtube") {
      const url = toYouTubeEmbedUrl(primary.url, sec);
      setIframeSrc(url);
      // update highlighted step index
      const idx = workout.steps.findIndex(s => (s.startSec || 0) === sec);
      if (idx >= 0) setCurrentStepIndex(idx);
      // small side-effect: reset repCount
      setRepCount(0);
    } else {
      // If not youtube and video element exists, attempt to set currentTime on native video (not in this iframe version)
    }
  }

  async function handleMarkComplete() {
    try {
      const payload = {
        notes: `Completed with ${repCount} reps (client)`,
        durationMinutes: workout?.durationMin || null,
      };
      const resp = await postWorkoutLog(workoutId, payload);
      alert(resp?.message || "Logged (mock)");
      if (onClose) onClose();
    } catch (err) {
      alert("Failed to log: " + (err?.message || "unknown"));
    }
  }

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mb-4"></div>
          <p className="text-gray-600">Loading workout…</p>
        </div>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-md mx-4">
        <div className="text-red-600 mb-4">
          <div className="text-2xl font-bold mb-2">Error</div>
          <p>{error}</p>
        </div>
        <button 
          onClick={() => { if (onClose) onClose(); }} 
          className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
  
  if (!workout) return null;

  const primaryMedia = workout.media && workout.media.length > 0 ? workout.media[0] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-6xl max-h-[90vh] overflow-auto rounded-2xl shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-start justify-between z-10">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{workout.title}</h2>
            <div className="text-sm text-gray-600 mt-1">{workout.shortDesc}</div>
          </div>
          <button 
            onClick={() => { if (onClose) onClose(); }} 
            className="ml-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Embed YouTube or show image/gif */}
              <div className="bg-gray-900 rounded-xl overflow-hidden">
                {primaryMedia && primaryMedia.type === "youtube" && iframeSrc && (
                  <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                    <iframe
                      ref={iframeRef}
                      title={workout.title}
                      src={iframeSrc}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute top-0 left-0 w-full h-full border-0"
                    />
                  </div>
                )}

                {primaryMedia && (primaryMedia.type === "gif" || primaryMedia.type === "image") && (
                  <img src={primaryMedia.url} alt={workout.title} className="w-full max-h-[60vh] object-contain" />
                )}

                {!primaryMedia && (
                  <div className="p-12 text-center text-gray-400">
                    <div className="text-4xl mb-2">📹</div>
                    <p>No media available</p>
                  </div>
                )}
              </div>

              {/* Steps */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-xl font-semibold text-gray-900 mb-4">Workout Steps</h4>
                <ol className="space-y-3 max-h-64 overflow-y-auto">
                  {workout.steps && workout.steps.map((s, i) => (
                    <li 
                      key={i} 
                      className={`p-4 rounded-lg border-l-4 transition-all ${
                        i === currentStepIndex 
                          ? "bg-orange-50 border-orange-500 shadow-md" 
                          : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">{s.label}</div>
                          {s.notes && <div className="text-sm text-gray-600 mt-1">{s.notes}</div>}
                          <div className="text-xs text-gray-500 mt-2">
                            Start: {s.startSec}s • Duration: {s.durationSec}s
                          </div>
                        </div>
                        <button 
                          onClick={() => handleJumpToSec(s.startSec)} 
                          className="ml-4 px-3 py-1 text-sm bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
                        >
                          Jump
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <aside className="space-y-6">
              {/* Details Card */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Workout Details</h4>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-600">Difficulty:</span>
                    <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 rounded text-sm font-medium capitalize">
                      {workout.difficulty}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Duration:</span>
                    <span className="ml-2 font-medium text-gray-900">{workout.durationMin} min</span>
                  </div>
                </div>

                {workout.equipment && workout.equipment.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 mb-2">Equipment</h5>
                    <ul className="space-y-1">
                      {workout.equipment.map((e, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-center">
                          <span className="mr-2">•</span>
                          {e}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {workout.safetyTips && workout.safetyTips.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-yellow-900 mb-2">Safety Tips</h5>
                    <ul className="space-y-1">
                      {workout.safetyTips.map((t, i) => (
                        <li key={i} className="text-sm text-yellow-800 flex items-start">
                          <span className="mr-2">⚠️</span>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Rep Counter */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h5 className="font-semibold text-gray-900 mb-4">Rep Counter</h5>
                <div className="flex items-center justify-between mb-4">
                  <button 
                    onClick={() => setRepCount(Math.max(0, repCount - 1))} 
                    className="w-12 h-12 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold text-xl transition-colors"
                  >
                    −
                  </button>
                  <div className="px-6 py-3 bg-orange-50 border-2 border-orange-200 rounded-lg">
                    <div className="text-3xl font-bold text-orange-700">{repCount}</div>
                  </div>
                  <button 
                    onClick={() => setRepCount(repCount + 1)} 
                    className="w-12 h-12 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold text-xl transition-colors"
                  >
                    +
                  </button>
                </div>
                <button 
                  onClick={handleMarkComplete} 
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors shadow-sm"
                >
                  Mark as Complete
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

