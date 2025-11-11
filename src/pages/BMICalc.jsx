import { useState } from "react";
import { calculateBMI } from "../api";

export default function BMICalc() {
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCalculate = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await calculateBMI(
        { age, gender, height, weight },
        token
      );
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.msg || "Error calculating BMI. Please check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    if (!category) return "gray";
    const cat = category.toLowerCase();
    if (cat.includes("underweight")) return "blue";
    if (cat.includes("normal") || cat.includes("healthy")) return "green";
    if (cat.includes("overweight")) return "yellow";
    if (cat.includes("obese")) return "red";
    return "gray";
  };

  const categoryColor = result ? getCategoryColor(result.category) : "gray";

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-cyan-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">BMI Calculator</h1>
          <p className="text-lg text-gray-600">
            Calculate your Body Mass Index and get personalized health insights
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Information</h2>
            
            <form onSubmit={handleCalculate} className="space-y-5">
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
                  Age
                </label>
                <input
                  id="age"
                  type="number"
                  required
                  min="1"
                  max="120"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="Enter your age"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  id="gender"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div>
                <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-2">
                  Height (cm)
                </label>
                <input
                  id="height"
                  type="number"
                  required
                  min="50"
                  max="250"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="Enter height in centimeters"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-2">
                  Weight (kg)
                </label>
                <input
                  id="weight"
                  type="number"
                  required
                  min="10"
                  max="500"
                  step="0.1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="Enter weight in kilograms"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Calculating..." : "Calculate BMI"}
              </button>
            </form>
          </div>

          {/* Results */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Results</h2>
            
            {result ? (
              <div className="space-y-6">
                <div 
                  className="border-2 rounded-xl p-6 text-center"
                  style={{
                    backgroundColor: categoryColor === 'blue' ? '#dbeafe' : 
                                    categoryColor === 'green' ? '#dcfce7' : 
                                    categoryColor === 'yellow' ? '#fef9c3' : 
                                    categoryColor === 'red' ? '#fee2e2' : '#f3f4f6',
                    borderColor: categoryColor === 'blue' ? '#bfdbfe' : 
                                 categoryColor === 'green' ? '#bbf7d0' : 
                                 categoryColor === 'yellow' ? '#fde047' : 
                                 categoryColor === 'red' ? '#fecaca' : '#e5e7eb'
                  }}
                >
                  <div className="text-sm text-gray-600 mb-2">Your BMI</div>
                  <div className="text-5xl font-bold text-gray-900 mb-2">{result.bmi}</div>
                  <div 
                    className="inline-block px-4 py-2 text-white rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: categoryColor === 'blue' ? '#3b82f6' : 
                                      categoryColor === 'green' ? '#22c55e' : 
                                      categoryColor === 'yellow' ? '#eab308' : 
                                      categoryColor === 'red' ? '#ef4444' : '#6b7280'
                    }}
                  >
                    {result.category}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">Basal Metabolic Rate (BMR)</div>
                    <div className="text-2xl font-bold text-gray-900">{result.bmr} kcal/day</div>
                    <div className="text-xs text-gray-500 mt-1">Calories your body needs at rest</div>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-2">Recommended Diet Plan</div>
                    <div className="text-lg font-semibold text-gray-900">{result.dietPlan}</div>
                  </div>
                </div>

                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                  <p className="text-xs text-yellow-700">
                    <strong>Note:</strong> BMI is a general indicator and may not be accurate for athletes or individuals with high muscle mass.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[300px] text-gray-400">
                <div className="text-center">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="text-lg">Enter your information and calculate your BMI</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
