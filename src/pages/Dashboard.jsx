import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { todaysWater } from "../api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [waterData, setWaterData] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const loadWater = async () => {
      try {
        const res = await todaysWater(token);
        setWaterData(res.data);
      } catch {
        // ignore if no logs yet
      }
    };
    loadWater();
  }, [token]);

  const cards = [
    {
      title: "BMI Calculator",
      description: "Calculate your Body Mass Index and understand your health category with personalized insights.",
      icon: "📊",
      gradient: "from-blue-500 to-cyan-500",
      route: "/bmi",
      color: "blue"
    },
    {
      title: "Water Tracker",
      description: "Track your daily water intake and stay hydrated throughout the day.",
      icon: "💧",
      gradient: "from-cyan-500 to-blue-500",
      route: "/water",
      color: "cyan",
      extra: waterData ? (
        <div className="mt-3 p-3 bg-white/20 rounded-lg backdrop-blur-sm">
          <div className="text-xs text-white/90 mb-1">Today's Progress</div>
          <div className="text-lg font-bold text-white">{waterData.total} / {waterData.target} ml</div>
          <div className="mt-2 w-full bg-white/30 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${Math.min(100, (waterData.total / waterData.target) * 100)}%` }}
            ></div>
          </div>
        </div>
      ) : null
    },
    {
      title: "Diet Plans",
      description: "Generate personalized diet suggestions and nutrition plans based on your health information.",
      icon: "🥗",
      gradient: "from-green-500 to-emerald-500",
      route: "/diet",
      color: "green"
    },
    {
      title: "AI Diet Plan",
      description: "Get intelligent, personalized diet and workout plans powered by artificial intelligence.",
      icon: "🤖",
      gradient: "from-purple-500 to-pink-500",
      route: "/ai-diet",
      color: "purple"
    },
    {
      title: "Workouts",
      description: "Explore guided workout sessions with video demonstrations and step-by-step instructions.",
      icon: "💪",
      gradient: "from-orange-500 to-red-500",
      route: "/workouts",
      color: "orange"
    },
    {
      title: "Progress",
      description: "Monitor weight, hydration, and workout adherence with live charts and summaries.",
      icon: "📈",
      gradient: "from-green-500 to-emerald-500",
      route: "/progress",
      color: "green" 
    }
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Welcome to Your Health Dashboard
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl">
            Access all your health features — BMI Calculator, Water Tracker, and Personalized Diet Plans — from one convenient place.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {cards.map((card, index) => {
            const gradientStyles = {
              'from-blue-500 to-cyan-500': { background: 'linear-gradient(to bottom right, #3b82f6, #06b6d4)' },
              'from-cyan-500 to-blue-500': { background: 'linear-gradient(to bottom right, #06b6d4, #3b82f6)' },
              'from-green-500 to-emerald-500': { background: 'linear-gradient(to bottom right, #10b981, #10b981)' },
              'from-purple-500 to-pink-500': { background: 'linear-gradient(to bottom right, #a855f7, #ec4899)' },
              'from-orange-500 to-red-500': { background: 'linear-gradient(to bottom right, #f97316, #ef4444)' }
            };
            
            return (
            <div
              key={index}
              onClick={() => navigate(card.route)}
              className="group cursor-pointer bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden border border-gray-100"
            >
              <div className="p-6 text-white" style={gradientStyles[card.gradient]}>
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{card.icon}</div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold mb-2">{card.title}</h2>
                <p className="text-white/90 text-sm leading-relaxed">{card.description}</p>
                {card.extra}
              </div>
              <div className="p-6 bg-white">
                <button 
                  className="w-full py-3 px-4 text-white font-medium rounded-lg transition-colors shadow-sm hover:shadow-md"
                  style={{
                    backgroundColor: card.color === 'blue' ? '#3b82f6' : 
                                    card.color === 'cyan' ? '#06b6d4' : 
                                    card.color === 'green' ? '#10b981' : 
                                    card.color === 'purple' ? '#a855f7' :
                                    card.color === 'indigo' ? '#6366f1' : 
                                    '#f97316'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}
                >
                  Open {card.title}
                </button>
              </div>
            </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-yellow-400 text-xl">⚠️</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Medical Disclaimer:</strong> The information provided is for general guidance only and should not be considered as medical advice. For personalized medical advice, please consult a qualified healthcare professional.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
