import React, { useState, useCallback, useEffect } from 'react';
import { ClothingItem, AppView, ChatMessage, SavedOutfit, UserProfile } from './types';
import Sidebar from './components/Sidebar';
import Home from './components/Home';
import VirtualWardrobe from './components/VirtualWardrobe';
import AiStylist from './components/AiStylist';
import SketchToOutfit from './components/SketchToOutfit';
import SavedOutfits from './components/SavedOutfits';
import Planner from './components/Planner';
import PersonalizationModal from './components/PersonalizationModal';
import { useUserProfile } from './hooks/useUserProfile';
import MobileHeader from './components/MobileHeader';

const App: React.FC = () => {
  const { userProfile, setUserProfile, isProfileLoading } = useUserProfile();
  const [activeView, setActiveView] = useState<AppView>(AppView.Home);
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const addClothingItem = useCallback((item: ClothingItem) => {
    setWardrobe((prev) => [item, ...prev]);
  }, []);

  const removeClothingItem = useCallback((idToRemove: string) => {
    setWardrobe((prev) => prev.filter(item => item.id !== idToRemove));
  }, []);

  const saveOutfit = useCallback((outfit: SavedOutfit) => {
    setSavedOutfits((prev) => [...prev, outfit]);
  }, []);
  
  const handleSetView = (view: AppView) => {
    setActiveView(view);
    setIsSidebarOpen(false); // Close sidebar on navigation
  }

  if (isProfileLoading) {
    return <div className="min-h-screen bg-[#F8F7FA]" />; // Render a blank loading screen
  }

  if (!userProfile) {
    return <PersonalizationModal onSave={setUserProfile} />;
  }

  const renderActiveView = () => {
    switch (activeView) {
      case AppView.Stylist:
        return <AiStylist 
                    wardrobe={wardrobe} 
                    messages={messages} 
                    setMessages={setMessages}
                    saveOutfit={saveOutfit}
                    userProfile={userProfile}
                />;
      case AppView.Sketch:
        return <SketchToOutfit />;
      case AppView.Wardrobe:
         return <VirtualWardrobe 
                    wardrobe={wardrobe} 
                    addClothingItem={addClothingItem} 
                    removeClothingItem={removeClothingItem}
                />;
      case AppView.Saved:
        return <SavedOutfits savedOutfits={savedOutfits} />;
      case AppView.Planner:
        return <Planner wardrobe={wardrobe} userProfile={userProfile} />;
      case AppView.Home:
      default:
        return <Home 
                    setActiveView={handleSetView} 
                    wardrobe={wardrobe} 
                    userProfile={userProfile} 
                />;
    }
  };
  
  return (
    <div className="min-h-screen bg-[#F8F7FA] text-gray-800 font-sans">
        <div className="relative min-h-screen md:flex">
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/40 z-30 md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            ></div>
          )}
          <Sidebar 
            activeView={activeView} 
            setActiveView={handleSetView} 
            isPrivacyMode={isPrivacyMode}
            setIsPrivacyMode={setIsPrivacyMode}
            isOpen={isSidebarOpen}
            setIsOpen={setIsSidebarOpen}
            />
          <MobileHeader onMenuClick={() => setIsSidebarOpen(true)} />
          <main className="flex-grow p-4 sm:p-8 md:p-10 md:ml-[250px] pt-20 md:pt-10">
            {renderActiveView()}
          </main>
        </div>
    </div>
  );
};

export default App;