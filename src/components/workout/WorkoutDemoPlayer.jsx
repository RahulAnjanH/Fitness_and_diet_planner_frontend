// frontend/src/components/workout/WorkoutDemoPlayer.jsx
import React, { useEffect, useRef, useState } from "react";
import { fetchWorkoutById, postWorkoutLog } from "../../services/workoutApiClient";
import { searchExerciseGifs } from "../../services/exerciseApiClient";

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
  const [loggingSession, setLoggingSession] = useState(false);
  const [logMessage, setLogMessage] = useState(null);
  // iframe src state
  const [iframeSrc, setIframeSrc] = useState("");
  const iframeRef = useRef(null);
  const [exerciseGifs, setExerciseGifs] = useState({});
  const [loadingGifFor, setLoadingGifFor] = useState(null);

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

  useEffect(() => {
    async function loadGif() {
      if (!workout || !workout.steps || !workout.steps.length) return;
      const step = workout.steps[currentStepIndex];
      if (!step) return;
      
      // Check if we already have this exercise loaded
      if (exerciseGifs[step.label]) {
        console.log(`[WorkoutDemo] Already have GIF for: "${step.label}"`);
        return;
      }
      
      // Skip loading for generic labels that won't match ExerciseDB
      const skipLabels = ["warm-up", "warm up", "cooldown", "cool down", "rest", "break"];
      if (skipLabels.includes(step.label.toLowerCase())) {
        console.log(`[WorkoutDemo] Skipping generic label: "${step.label}"`);
        return;
      }
      
      setLoadingGifFor(step.label);
      try {
        console.log(`[WorkoutDemo] Fetching exercise demo for: "${step.label}"`);
        const resp = await searchExerciseGifs(step.label);
        console.log(`[WorkoutDemo] API response for "${step.label}":`, resp);
        
        if (resp?.ok && resp?.results && Array.isArray(resp.results) && resp.results.length > 0) {
          const first = resp.results[0];
          console.log(`[WorkoutDemo] First result for "${step.label}":`, first);
          
          // Check for gifUrl (case-insensitive check)
          const gifUrl = first?.gifUrl || first?.gif_url || first?.gif;
          if (gifUrl) {
            const exerciseData = {
              id: first.id,
              name: first.name,
              target: first.target,
              bodyPart: first.bodyPart || first.body_part,
              equipment: first.equipment,
              gifUrl: gifUrl,
            };
            console.log(`[WorkoutDemo] Setting exercise GIF for "${step.label}":`, exerciseData);
            setExerciseGifs((prev) => {
              const updated = { ...prev, [step.label]: exerciseData };
              console.log(`[WorkoutDemo] Updated exerciseGifs state:`, updated);
              return updated;
            });
          } else {
            console.warn(`[WorkoutDemo] No GIF URL found in result for: ${step.label}`, first);
          }
        } else {
          console.log(`[WorkoutDemo] No results from API for: ${step.label}`, resp);
        }
      } catch (err) {
        console.error(`[WorkoutDemo] Error loading exercise demo for "${step.label}":`, err);
        if (err.response) {
          console.error(`[WorkoutDemo] Response error:`, err.response.data);
        }
      } finally {
        setLoadingGifFor(null);
      }
    }
    loadGif();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workout, currentStepIndex]);

  async function handleMarkComplete() {
    if (!workout) return;
    setLoggingSession(true);
    setLogMessage(null);
    try {
      const completedExercises = (workout.steps || []).map((step) => ({
        stepLabel: step.label,
        durationSec: step.durationSec,
        completedAt: new Date().toISOString(),
        intensity: workout.difficulty,
        completed: true,
      }));
      const payload = {
        notes: `Completed with ${repCount} reps`,
        durationMinutes: workout?.durationMin || null,
        repCount,
        completedExercises,
      };
      const resp = await postWorkoutLog(workoutId, payload);
      setLogMessage(resp?.message || "Workout logged!");
      setTimeout(() => {
        if (onClose) onClose();
      }, 800);
    } catch (err) {
      setLogMessage(err?.response?.data?.error || "Failed to log workout");
    } finally {
      setLoggingSession(false);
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

              {/* Rep Counter + ExerciseDB demo */}
              <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
                <h5 className="font-semibold text-gray-900">Rep Counter</h5>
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
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <h6 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <span className="text-lg">🧍‍♀️</span>
                    Form & technique
                  </h6>
                  {workout.steps && workout.steps[currentStepIndex] && (
                    <p className="text-xs text-gray-600">
                      Focus on: <span className="font-semibold">{workout.steps[currentStepIndex].label}</span>
                    </p>
                  )}
                  <div className="rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 p-4 flex items-center justify-center min-h-[140px] shadow-sm">
                    {workout.steps && workout.steps[currentStepIndex] ? (
                      (() => {
                        const step = workout.steps[currentStepIndex];
                        const gif = exerciseGifs[step.label];
                        console.log(`[WorkoutDemo] Rendering for step "${step.label}":`, { gif, exerciseGifs, currentStepIndex });
                        
                        if (gif?.gifUrl) {
                          return (
                            <div className="flex flex-col items-center gap-3 w-full">
                              <div className="bg-white rounded-lg p-2 shadow-md">
                                <img
                                  src={gif.gifUrl}
                                  alt={gif.name || step.label}
                                  className="max-h-36 w-auto object-contain rounded-md"
                                  onError={(e) => {
                                    console.error(`[WorkoutDemo] Failed to load GIF image:`, gif.gifUrl);
                                    e.target.style.display = 'none';
                                  }}
                                  onLoad={() => {
                                    console.log(`[WorkoutDemo] Successfully loaded GIF for: ${step.label}`);
                                  }}
                                />
                              </div>
                              <div className="text-center">
                                <p className="text-sm font-semibold text-gray-800 mb-1">{gif.name || step.label}</p>
                                {gif.target && (
                                  <p className="text-[10px] text-gray-600">
                                    Target: <span className="font-medium">{gif.target}</span>
                                    {gif.bodyPart && (
                                      <> • <span className="font-medium">{gif.bodyPart}</span></>
                                    )}
                                  </p>
                                )}
                                {gif.equipment && Array.isArray(gif.equipment) && gif.equipment.length > 0 && (
                                  <p className="text-[10px] text-gray-500 mt-1">
                                    Equipment: {gif.equipment.join(", ")}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        }
                        if (loadingGifFor === step.label) {
                          return (
                            <div className="flex flex-col items-center gap-2">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                              <p className="text-xs text-gray-600 font-medium">Loading exercise demo…</p>
                            </div>
                          );
                        }
                        return (
                          <div className="text-center space-y-2">
                            <p className="text-xs font-medium text-gray-700">
                              💡 Posture Tip
                            </p>
                            <p className="text-xs text-gray-600 leading-relaxed">
                              Maintain proper form: keep your core engaged, move with control, and breathe steadily throughout the movement.
                            </p>
                            <p className="text-[10px] text-gray-500 mt-2">
                              (ExerciseDB demo not available for this step)
                            </p>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center">
                        <p className="text-xs text-gray-600 mb-2">🧍‍♀️</p>
                        <p className="text-xs text-gray-500">Select a workout step to see animated posture guidance</p>
                      </div>
                    )}
                  </div>
                </div>

                {logMessage && (
                  <p className="text-sm text-center text-green-600">{logMessage}</p>
                )}
                <button 
                  onClick={handleMarkComplete} 
                  disabled={loggingSession}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors shadow-sm"
                >
                  {loggingSession ? "Logging..." : "Mark as Complete"}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

