// frontend/src/components/workout/WorkoutCardSmall.jsx
import React from "react";

export default function WorkoutCardSmall({ workout, onOpen }) {
  const getDifficultyColor = (difficulty) => {
    const diff = difficulty?.toLowerCase() || '';
    if (diff.includes('beginner')) return 'bg-green-100 text-green-800';
    if (diff.includes('intermediate')) return 'bg-yellow-100 text-yellow-800';
    if (diff.includes('advanced')) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getThumbnail = () => {
    if (workout.thumbnailUrl) return workout.thumbnailUrl;
    const primary = workout.media && workout.media[0];
    if (primary && primary.type === "youtube" && primary.url) {
      try {
        const u = new URL(primary.url);
        const vid = u.searchParams.get("v") || (u.pathname ? u.pathname.split("/").pop() : null);
        if (vid) return `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
      } catch {
        // ignore parsing errors
      }
    }
    return null;
  };

  const thumbnail = getThumbnail();

  return (
    <div 
      onClick={onOpen}
      className="group cursor-pointer bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden border border-gray-100"
    >
      {thumbnail ? (
        <div className="relative overflow-hidden">
          <img 
            src={thumbnail} 
            alt={workout.title} 
            className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300" 
          />
          <div className="absolute top-0 right-0 m-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getDifficultyColor(workout.difficulty)}`}>
              {workout.difficulty}
            </span>
          </div>
        </div>
      ) : (
        <div className="h-48 bg-gradient-to-br from-orange-100 via-rose-100 to-red-100 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">💪</div>
            <p className="text-sm text-gray-600">Workout preview</p>
          </div>
        </div>
      )}
      <div className="p-6">
        <h3 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
          {workout.title}
        </h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{workout.shortDesc}</p>
        <div className="flex items-center justify-between">
          {workout.durationMin && (
            <div className="flex items-center text-sm text-gray-500">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {workout.durationMin} min
            </div>
          )}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md"
          >
            Start Workout
          </button>
        </div>
      </div>
    </div>
  );
}
