import { motion } from 'framer-motion';
import { Map, Clock, CloudRain, Utensils, Navigation, AlertTriangle, CreditCard, Bed, Train, Loader2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import React, { useEffect, useState, Fragment } from 'react';
import axios from 'axios';
import MapWidget from '../components/MapWidget';

export default function DashboardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialTrip = location.state?.trip;
  
  const [trip, setTrip] = useState(initialTrip);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });
  const [mapsApiKey, setMapsApiKey] = useState('');

  useEffect(() => {
    if (!initialTrip) {
      navigate('/planner');
    } else if (!trip) {
      setTrip(initialTrip);
    }
  }, [initialTrip, navigate, trip]);

  useEffect(() => {
    axios.get('https://api.exchangerate-api.com/v4/latest/INR')
      .then(res => setExchangeRates(res.data.rates))
      .catch(err => console.error("Failed to fetch exchange rates", err));

    const fetchKeys = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await axios.get(`${apiUrl}/api/config/keys`);
        if (response.data && response.data.googleMaps) {
          setMapsApiKey(response.data.googleMaps);
        }
      } catch (error) {
        console.error("Failed to fetch API keys", error);
      }
    };
    fetchKeys();
  }, []);

  if (!trip) return null;

  const formatCurrency = (amount) => {
    const rate = exchangeRates[currency] || 1;
    const converted = (amount * rate).toFixed(2);
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency }).format(converted);
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    setToastMessage('');
    try {
      const oldCost = trip.itineraryItems.reduce((acc, item) => acc + (item.cost || 0), 0);
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await axios.post(`${apiUrl}/api/trips/${trip.id}/optimize`);
      
      const newTrip = response.data;
      const newCost = newTrip.itineraryItems.reduce((acc, item) => acc + (item.cost || 0), 0);
      
      if (newCost >= oldCost) {
        setToastMessage("Cannot be optimized further as there are no non-essential activities/experiences that can be missed.");
        setTimeout(() => setToastMessage(''), 5000);
      }
      
      setTrip(newTrip);
    } catch (error) {
      console.error('Failed to optimize trip:', error);
      alert('Failed to optimize costs. Please try again.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const itineraryItems = trip.itineraryItems || [];

  const getIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'food': return <Utensils className="w-5 h-5 text-orange-500"/>;
      case 'hotel': return <Bed className="w-5 h-5 text-purple-500"/>;
      case 'transport': return <Train className="w-5 h-5 text-green-500"/>;
      default: return <Navigation className="w-5 h-5 text-blue-500"/>;
    }
  };

  const totalCost = itineraryItems.reduce((acc, item) => acc + (item.cost || 0), 0);
  const calculatedDays = trip.days || (trip.startDate && trip.endDate ? Math.round((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)) : 0);
  const daysText = calculatedDays === 1 ? 'Day' : 'Days';

  return (
    <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full relative">
      {/* Toast Message */}
      {toastMessage && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-lg z-50 text-sm font-medium">
          {toastMessage}
        </div>
      )}

      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {trip.sourceLocation ? `${trip.sourceLocation} to ` : ''}{trip.destination} Explorer
          </h1>
          <p className="text-muted-foreground flex items-center gap-2"><Clock className="w-4 h-4" /> {calculatedDays} {daysText} • {trip.mood} Vibe</p>
        </div>
        
        {/* Live Weather / Alert Pill */}
        <motion.div 
          animate={{ scale: [1, 1.02, 1] }} 
          transition={{ repeat: Infinity, duration: 2 }}
          className="glass-panel px-4 py-2 rounded-full flex items-center gap-3 border-orange-500/30"
        >
          <CloudRain className="w-5 h-5 text-blue-400" />
          <span className="text-sm font-medium">Weather fetched dynamically</span>
          <button className="text-xs bg-primary text-white px-2 py-1 rounded-md ml-2 hover:bg-primary-dark">Replan AI</button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold mb-4">Your AI Itinerary</h2>
          
          <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 dark:before:via-slate-700 before:to-transparent">
            {itineraryItems.length > 0 ? itineraryItems.map((item, idx) => {
              const showDayHeader = idx === 0 || item.dayNumber !== itineraryItems[idx - 1].dayNumber;
              return (
              <Fragment key={item.id || idx}>
                {showDayHeader && (
                  <div className="flex items-center justify-start md:justify-center my-8 z-10 relative">
                    <div className="bg-primary text-white px-4 py-1 rounded-full font-bold text-sm shadow-md md:ml-0 ml-1">
                      Day {item.dayNumber}
                    </div>
                  </div>
                )}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                >
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-slate-100 dark:bg-slate-800 text-slate-500 group-[.is-active]:bg-primary/10 group-[.is-active]:text-primary group-[.is-active]:border-primary/20 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                    {getIcon(item.category)}
                  </div>
                  
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-panel p-5 rounded-2xl relative">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-primary">{item.startTime} - {item.endTime}</span>
                    </div>
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-sm font-semibold mb-2">{item.location} • {formatCurrency(item.cost || 0)}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </motion.div>
              </Fragment>
            )}) : (
              <div className="text-center p-8 glass-panel rounded-2xl">
                <p>No itinerary items generated yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Widgets */}
        <div className="space-y-6">
          {/* Interactive Map Widget */}
          {mapsApiKey ? (
            <MapWidget 
              apiKey={mapsApiKey} 
              source={trip.sourceLocation} 
              destination={trip.destination} 
              transportType={trip.transportType} 
            />
          ) : (
            <div className="glass-panel rounded-3xl p-4 h-64 flex flex-col items-center justify-center relative overflow-hidden group">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
              <span className="font-medium relative z-10 text-sm text-muted-foreground">Loading Map...</span>
            </div>
          )}

          {/* Budget Widget */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold flex items-center gap-2"><CreditCard className="w-5 h-5 text-green-500" /> Budget ({trip.budget})</h3>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 text-sm rounded-md px-2 py-1 outline-none border border-slate-200 dark:border-slate-700"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="JPY">JPY</option>
                <option value="INR">INR</option>
                <option value="CAD">CAD</option>
                <option value="AUD">AUD</option>
              </select>
            </div>
            
            <div className="mb-2 flex justify-between items-end">
              <span className="text-3xl font-black">{formatCurrency(totalCost)}</span>
              <span className="text-sm text-muted-foreground"> estimated total</span>
            </div>
            
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 mb-6 overflow-hidden">
              <div className="bg-gradient-to-r from-green-400 to-green-500 h-3 rounded-full" style={{ width: '100%' }}></div>
            </div>
            
            <button 
              onClick={handleOptimize}
              disabled={isOptimizing}
              className="w-full py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isOptimizing && <Loader2 className="w-4 h-4 animate-spin" />}
              {isOptimizing ? 'Optimizing...' : 'Optimize Costs'}
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}
