import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Map, Compass, Sun, Wind, Sparkles, PlaneTakeoff, Heart, Coffee, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    { icon: <Map className="w-6 h-6 text-primary" />, title: 'Dynamic Itineraries', desc: 'Real-time adjustments based on weather and delays.' },
    { icon: <Heart className="w-6 h-6 text-secondary" />, title: 'Mood-Based', desc: 'Chill, Romantic, Adventurous - we tailor it all.' },
    { icon: <ShieldCheck className="w-6 h-6 text-green-500" />, title: 'Budget Optimizer', desc: 'Smart tracking and cheaper alternative suggestions.' },
  ];

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/20 blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center px-4 py-20 text-center min-h-[90vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto z-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-8 border-primary/30">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Next-Gen Travel Planning</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
            Travel <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-secondary">Smarter</span>,<br />
            Not Harder.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Your adaptive AI travel copilot that dynamically generates, tracks, and replans your trips based on mood, budget, and real-time events.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/planner')}
              className="px-8 py-4 rounded-xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/30 flex items-center gap-2 w-full sm:w-auto"
            >
              <PlaneTakeoff className="w-5 h-5" />
              Start Planning
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/dashboard')}
              className="px-8 py-4 rounded-xl glass-panel font-bold text-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-full sm:w-auto"
            >
              View Dashboard
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 relative z-10 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why choose AI Copilot?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Experience travel planning that adapts to you, not the other way around.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.2 }}
                className="p-8 rounded-2xl glass-panel hover:-translate-y-2 transition-transform duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6 shadow-inner">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
