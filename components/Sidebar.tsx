import React from 'react';
import { AppView } from '../types';
import HomeIcon from './icons/HomeIcon';
import WardrobeIcon from './icons/WardrobeIcon';
import StylistIcon from './icons/StylistIcon';
import SavedIcon from './icons/SavedIcon';
import SketchIcon from './icons/SketchIcon';
import PlannerIcon from './icons/PlannerIcon';

interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  isPrivacyMode: boolean;
  setIsPrivacyMode: (value: boolean) => void;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isPrivacyMode, setIsPrivacyMode, isOpen }) => {
  const navItems = [
    { view: AppView.Home, label: 'Home', icon: <HomeIcon /> },
    { view: AppView.Wardrobe, label: 'My Wardrobe', icon: <WardrobeIcon /> },
    { view: AppView.Stylist, label: 'AI Stylist', icon: <StylistIcon /> },
    { view: AppView.Sketch, label: 'Sketch-a-Fit', icon: <SketchIcon /> }, 
    { view: AppView.Planner, label: 'Planner', icon: <PlannerIcon /> },
    { view: AppView.Saved, label: 'Saved Outfits', icon: <SavedIcon /> },
  ];

  return (
    <aside className={`w-[250px] bg-white h-screen fixed top-0 left-0 border-r border-gray-200 flex flex-col p-4 shadow-lg md:shadow-sm z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
      <div>
        <div className="px-4 py-2">
            <h1 className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-600">
                DesiFit.AI
            </h1>
            <p className="text-xs text-gray-500">Your Fashion BFF ✨</p>
        </div>
        <nav className="mt-8 flex flex-col gap-2">
            {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
                <button
                key={item.view}
                onClick={() => setActiveView(item.view)}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-200 ${
                    isActive
                    ? 'bg-pink-100 text-pink-600'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                >
                {item.icon}
                <span>{item.label}</span>
                </button>
            );
            })}
        </nav>
      </div>
      <div className="mt-auto p-4">
        <label htmlFor="privacy-toggle" className="flex items-center cursor-pointer">
            <div className="relative">
                <input type="checkbox" id="privacy-toggle" className="sr-only" checked={isPrivacyMode} onChange={() => setIsPrivacyMode(!isPrivacyMode)} />
                <div className="block bg-gray-300 w-10 h-6 rounded-full"></div>
                <div className="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform"></div>
            </div>
            <div className="ml-3 text-sm text-gray-600 font-medium">
                Privacy Mode
            </div>
        </label>
        <style>{`
          input:checked ~ .dot {
            transform: translateX(100%);
            background-color: #ec4899;
          }
           input:checked ~ .block {
            background-color: #fce7f3;
          }
        `}</style>
      </div>
    </aside>
  );
};

export default Sidebar;