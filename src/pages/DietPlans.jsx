import { useEffect, useState } from "react";
import { generateDiet, saveProfile } from "../api";

export default function DietPlans() {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [conditions, setConditions] = useState({ diabetes:false, hypertension:false, asthma:false });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const token = localStorage.getItem('token');

  const handleGenerate = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await generateDiet({ age: Number(age), gender, height: Number(height), weight: Number(weight), conditions }, token);
      setPlan(res.data);
      setMessage({ type: 'success', text: 'Diet plan generated successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.msg || 'Failed to generate diet plan' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      await saveProfile({ conditions, waterTargetMl: undefined }, token);
      setMessage({ type: 'success', text: 'Profile saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 to-emerald-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🥗 Diet Plan & Nutrition</h1>
          <p className="text-lg text-gray-600">
            Get personalized diet suggestions based on your health information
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
          {/* Form Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 sticky top-24">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Information</h2>
              
              <form onSubmit={handleGenerate} className="space-y-5">
                <div>
                  <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
                    Age
                  </label>
                  <input
                    id="age"
                    type="number"
                    min="1"
                    max="120"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    placeholder="Enter age"
                    value={age}
                    onChange={e => setAge(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-2">
                    Gender
                  </label>
                  <select
                    id="gender"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all bg-white"
                    value={gender}
                    onChange={e => setGender(e.target.value)}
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
                    min="50"
                    max="250"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    placeholder="Enter height"
                    value={height}
                    onChange={e => setHeight(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-2">
                    Weight (kg)
                  </label>
                  <input
                    id="weight"
                    type="number"
                    min="10"
                    max="500"
                    step="0.1"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    placeholder="Enter weight"
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Medical Conditions
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={conditions.diabetes}
                        onChange={e => setConditions({...conditions, diabetes: e.target.checked})}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <span className="ml-3 text-sm text-gray-700">Diabetes</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={conditions.hypertension}
                        onChange={e => setConditions({...conditions, hypertension: e.target.checked})}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <span className="ml-3 text-sm text-gray-700">Hypertension (BP)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={conditions.asthma}
                        onChange={e => setConditions({...conditions, asthma: e.target.checked})}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <span className="ml-3 text-sm text-gray-700">Asthma</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Generating..." : "Generate Plan"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {plan ? (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Diet Plan</h2>
                  <div className="h-1 w-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
                </div>

                {/* Summary */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">BMI</div>
                      <div className="text-2xl font-bold text-gray-900">{plan.summary.bmi}</div>
                      <div className="text-xs text-gray-500 mt-1">{plan.summary.category}</div>
                    </div>
                    <div className="bg-white rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">BMR</div>
                      <div className="text-2xl font-bold text-gray-900">{plan.summary.bmr}</div>
                      <div className="text-xs text-gray-500 mt-1">kcal/day</div>
                    </div>
                    <div className="bg-white rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">Protein</div>
                      <div className="text-2xl font-bold text-gray-900">{plan.summary.protein_g_day}</div>
                      <div className="text-xs text-gray-500 mt-1">g/day</div>
                    </div>
                  </div>
                </div>

                {/* Advice */}
                <div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">💡 Nutritional Advice</h4>
                  <ul className="space-y-3">
                    {plan.advice.map((a, i) => (
                      <li key={i} className="flex items-start p-4 bg-gray-50 rounded-lg border-l-4 border-green-500">
                        <span className="text-green-500 mr-3 font-bold">•</span>
                        <span className="text-gray-700">{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Sample Meals */}
                <div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">🍽️ Sample Meals</h4>
                  <ul className="space-y-3">
                    {plan.sampleMeals.map((m, i) => (
                      <li key={i} className="flex items-start p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <span className="text-blue-500 mr-3 font-bold">•</span>
                        <span className="text-gray-700">{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Safety Note */}
                {plan.safetyNote && (
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                    <p className="text-sm text-yellow-800">{plan.safetyNote}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-12 border border-gray-100 text-center">
                <div className="text-6xl mb-4">🥗</div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">No Diet Plan Yet</h3>
                <p className="text-gray-600">
                  Fill in your information and generate a personalized diet plan
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>Medical Disclaimer:</strong> This is general guidance and not a substitute for medical advice. For personalized medical dietary needs, please consult a qualified healthcare professional or registered dietitian.
          </p>
        </div>
      </div>
    </div>
  );
}
