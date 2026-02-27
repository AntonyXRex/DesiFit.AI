import React, { useState, useCallback } from 'react';
import { ClothingItem, UserProfile } from '../types';
import { geminiService } from '../services/geminiService';
import Card from './common/Card';
import Spinner from './common/Spinner';

interface PlannerProps {
    wardrobe: ClothingItem[];
    userProfile: UserProfile;
}

const getNext7Days = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        result.push({
            dayName: i === 0 ? 'Today' : days[date.getDay()],
            date: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        });
    }
    return result;
};

// Simulated weather data for Bengaluru
const weatherForecast = [
    { weather: "☀️ Sunny", temp: "32°C" },
    { weather: "🌦️ Partly Cloudy", temp: "30°C" },
    { weather: "☔ Rainy", temp: "26°C" },
    { weather: "☀️ Sunny", temp: "33°C" },
    { weather: "☁️ Overcast", temp: "29°C" },
    { weather: "⛈️ Thunderstorms", temp: "25°C" },
    { weather: "🌦️ Partly Cloudy", temp: "31°C" },
];

const Planner: React.FC<PlannerProps> = ({ wardrobe, userProfile }) => {
    const [suggestions, setSuggestions] = useState<{[key: string]: string}>({});
    const [loadingDay, setLoadingDay] = useState<string | null>(null);
    const days = getNext7Days();

    const getSuggestion = useCallback(async (day: string, weather: string) => {
        if (wardrobe.length === 0) {
            setSuggestions(prev => ({...prev, [day]: "Add items to your wardrobe first!"}));
            return;
        }
        setLoadingDay(day);
        try {
            const result = await geminiService.getPlannerSuggestion(wardrobe, userProfile, weather, day);
            setSuggestions(prev => ({...prev, [day]: result}));
        } catch(e) {
            console.error(e);
            setSuggestions(prev => ({...prev, [day]: "Could not get suggestion. Please try again."}));
        } finally {
            setLoadingDay(null);
        }
    }, [wardrobe, userProfile]);

    return (
        <div className="animate-fade-in">
             <h1 className="text-3xl font-bold text-gray-800">Outfit Planner 🗓️</h1>
             <p className="text-gray-500">Plan your looks for the week ahead (weather for Bengaluru).</p>

             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
                {days.map((dayInfo, index) => {
                    const dayKey = dayInfo.date;
                    const weatherInfo = weatherForecast[index];
                    return (
                        <Card key={dayKey} className="flex flex-col">
                            <div className="p-4 border-b">
                                <p className="font-bold text-lg">{dayInfo.dayName}</p>
                                <p className="text-sm text-gray-500">{dayInfo.date}</p>
                                <p className="text-sm mt-1">{weatherInfo.weather} {weatherInfo.temp}</p>
                            </div>
                            <div className="p-4 flex-grow flex flex-col justify-between">
                               {suggestions[dayKey] ? (
                                   <p className="text-sm text-gray-700">{suggestions[dayKey]}</p>
                               ) : (
                                   <p className="text-sm text-gray-400 italic">No outfit planned yet.</p>
                               )}

                               <button 
                                onClick={() => getSuggestion(dayKey, `${weatherInfo.weather} at ${weatherInfo.temp}`)}
                                disabled={loadingDay === dayKey}
                                className="w-full text-xs bg-violet-100 text-violet-700 font-bold py-2 px-3 rounded-lg hover:bg-violet-200 transition-colors mt-4 disabled:opacity-50 flex justify-center items-center">
                                    {loadingDay === dayKey ? <Spinner /> : 'Suggest an Outfit'}
                               </button>
                            </div>
                        </Card>
                    )
                })}
             </div>
        </div>
    );
};

export default Planner;
