import React from 'react';
import { AppView, ClothingItem, UserProfile } from '../types';
import Card from './common/Card';
import CameraIcon from './icons/CameraIcon';
import ChatIcon from './icons/ChatIcon';
import WardrobeIcon from './icons/WardrobeIcon';

interface HomeProps {
    setActiveView: (view: AppView) => void;
    wardrobe: ClothingItem[];
    userProfile: UserProfile;
}

const Home: React.FC<HomeProps> = ({setActiveView, wardrobe, userProfile}) => {

    const actionCards = [
        {
            title: 'Upload Clothes',
            description: 'Add your fits to the wardrobe',
            icon: <CameraIcon />,
            view: AppView.Wardrobe, 
            color: 'bg-pink-100 text-pink-600'
        },
        {
            title: 'AI Stylist',
            description: 'Chat with your fashion BFF',
            icon: <ChatIcon />,
            view: AppView.Stylist,
            color: 'bg-violet-100 text-violet-600'
        },
        {
            title: 'My Wardrobe',
            description: 'Browse your collection',
            icon: <WardrobeIcon />,
            view: AppView.Wardrobe,
            color: 'bg-sky-100 text-sky-600'
        },
    ];

    const stats = [
        { label: 'Wardrobe Items', value: wardrobe.length },
        { label: 'Saved Outfits', value: '0' },
        { label: 'Style Combos', value: '∞' },
        { label: 'Vibe Check', value: '💯' },
    ];
    
    const recentItems = wardrobe.slice(0, 4);

  return (
    <div className="animate-fade-in flex flex-col gap-6">
        <div className="p-4 sm:p-6 bg-white rounded-xl border-gray-200 border shadow-sm">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">Hey {userProfile.name}! 👋</h1>
            <p className="text-sm sm:text-base text-gray-500 mt-2 leading-relaxed">Let's slay your style game together! Upload your fits, chat with your AI stylist, and discover amazing outfit combos ✨</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {actionCards.map(card => (
                <Card key={card.title} className="p-4 sm:p-6 hover:cursor-pointer hover:-translate-y-1" onClick={() => setActiveView(card.view)}>
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center ${card.color}`}>
                        {card.icon}
                    </div>
                    <h3 className="font-bold text-base sm:text-lg mt-3 sm:mt-4 text-gray-800">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-500">{card.description}</p>
                </Card>
            ))}
        </div>

        {recentItems.length > 0 && (
            <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Fresh in Your Wardrobe 👀</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
                    {recentItems.map(item => (
                        <Card key={item.id} className="flex flex-col">
                           <img src={item.imageDataUrl} alt={item.name} className="w-full h-32 sm:h-40 object-cover rounded-t-lg" />
                           <div className="p-2 sm:p-3 flex-grow flex flex-col">
                                <h4 className="font-semibold text-xs sm:text-sm text-gray-800 truncate">{item.name}</h4>
                                <p className="text-[10px] sm:text-xs text-gray-500 capitalize">{item.color} {item.type}</p>
                           </div>
                        </Card>
                    ))}
                </div>
            </div>
        )}
        
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {stats.map(stat => (
                <div key={stat.label} className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm text-center">
                    <p className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-600">{stat.value}</p>
                    <p className="text-[10px] sm:text-sm text-gray-500 font-medium mt-1">{stat.label}</p>
                </div>
            ))}
        </div>
    </div>
  );
};

export default Home;
