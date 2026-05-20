import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, CalendarDays, Wallet, Smile, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function PlannerPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    sourceLocation: '',
    destination: '',
    days: null,
    budget: 'Medium',
    mood: 'Chill',
    transportType: 'AI Recommend'
  });

  const transports = ['Bus', 'Train', 'Flight', 'Car', 'AI Recommend'];
  const moods = ['Chill', 'Romantic', 'Adventurous', 'Cinematic', 'Party', 'Explorer', 'Spiritual'];
  const budgets = ['Budget', 'Medium', 'Luxury'];

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await axios.post(`${apiUrl}/api/trips/generate`, {
        userId: 1,
        sourceLocation: formData.sourceLocation,
        destination: formData.destination,
        days: formData.days,
        budget: formData.budget,
        mood: formData.mood,
        transportType: formData.transportType
      });
      navigate('/dashboard', { state: { trip: response.data } });
    } catch (error) {
      console.error('Failed to generate itinerary:', error);
      alert('Failed to generate itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
      {/* Decorative Blur */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-2xl z-10">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">Design Your Perfect Trip</h1>
          <p className="text-muted-foreground">Let our AI build a dynamic itinerary based on your preferences.</p>
        </div>

        <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
          {loading && (
             <div className="absolute inset-0 z-20 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center">
               <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
               <p className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary animate-pulse">
                 Crafting your experience...
               </p>
             </div>
          )}

          <div className="flex items-center justify-between mb-8 relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 dark:bg-slate-800 -z-10 -translate-y-1/2 rounded-full" />
            <div className="absolute top-1/2 left-0 h-1 bg-primary -z-10 -translate-y-1/2 rounded-full transition-all duration-500" style={{ width: `${((step - 1) / 2) * 100}%` }} />
            
            {[1, 2, 3].map(i => (
              <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${step >= i ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-slate-200 dark:bg-slate-800 text-muted-foreground'}`}>
                {i}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><MapPin className="text-primary"/> Where to?</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Source Location</label>
                    <input 
                      type="text" 
                      placeholder="e.g. New York" 
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                      value={formData.sourceLocation}
                      onChange={e => setFormData({...formData, sourceLocation: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Destination</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Kyoto, Japan" 
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                      value={formData.destination}
                      onChange={e => setFormData({...formData, destination: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Duration (Days)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 3" 
                      min="1" max="30"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                      value={formData.days}
                      onChange={e => setFormData({...formData, days: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Wallet className="text-primary"/> Budget & Vibe</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-3">Preferred Transport</label>
                    <div className="flex flex-wrap gap-3">
                      {transports.map(t => (
                        <button 
                          key={t}
                          onClick={() => setFormData({...formData, transportType: t})}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${formData.transportType === t ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-3">Budget Level</label>
                    <div className="grid grid-cols-3 gap-3">
                      {budgets.map(b => (
                        <button 
                          key={b}
                          onClick={() => setFormData({...formData, budget: b})}
                          className={`py-3 rounded-xl font-medium border transition-all ${formData.budget === b ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-3">Travel Mood</label>
                    <div className="flex flex-wrap gap-3">
                      {moods.map(m => (
                        <button 
                          key={m}
                          onClick={() => setFormData({...formData, mood: m})}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${formData.mood === m ? 'border-secondary bg-secondary/10 text-secondary' : 'border-border hover:border-secondary/50'}`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center py-8">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Smile className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-3xl font-bold mb-4">Ready for takeoff!</h2>
                <p className="text-muted-foreground mb-6">We'll craft a {formData.days}-day {formData.budget.toLowerCase()} trip to {formData.destination || 'your destination'} with a {formData.mood.toLowerCase()} vibe.</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex justify-between">
            {step > 1 ? (
              <button onClick={handleBack} className="px-6 py-2 rounded-xl font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                Back
              </button>
            ) : <div />}

            {step < 3 ? (
              <button onClick={handleNext} className="px-6 py-2 rounded-xl bg-primary text-white font-medium shadow-md flex items-center gap-2 hover:bg-primary-dark transition-colors">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} className="px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold shadow-lg hover:shadow-xl transition-all scale-100 hover:scale-105 active:scale-95">
                Generate Itinerary
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
