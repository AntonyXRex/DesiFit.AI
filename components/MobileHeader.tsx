import React from 'react';
import MenuIcon from './icons/MenuIcon';

interface MobileHeaderProps {
  onMenuClick: () => void;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({ onMenuClick }) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-sm border-b border-gray-200 flex items-center justify-between px-4 z-20 md:hidden">
      <h1 className="text-xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-600">
        DesiFit.AI
      </h1>
      <button onClick={onMenuClick} className="p-2">
        <MenuIcon />
      </button>
    </header>
  );
};

export default MobileHeader;