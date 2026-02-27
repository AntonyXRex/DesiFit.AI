import React from 'react';
import { SavedOutfit } from '../types';
import Card from './common/Card';

interface SavedOutfitsProps {
  savedOutfits: SavedOutfit[];
}

const SavedOutfits: React.FC<SavedOutfitsProps> = ({ savedOutfits }) => {
  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">Saved Outfits 💖</h1>
      <p className="text-gray-500">{savedOutfits.length} combos saved</p>

      {savedOutfits.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {savedOutfits.map((outfit) => (
            <Card key={outfit.id} className="animate-scale-in">
              <div className="p-4">
                <h3 className="font-bold text-gray-800">{outfit.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{outfit.explanation}</p>
                <div className="flex -space-x-4 mt-4">
                    {outfit.items.map(item => (
                        <img 
                            key={item.id}
                            src={item.imageDataUrl} 
                            alt={item.name} 
                            className="w-16 h-16 rounded-full object-cover border-2 border-white"
                        />
                    ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-white rounded-xl border-2 border-dashed border-gray-200 mt-8">
          <p className="text-gray-500 text-lg">You haven't saved any outfits yet!</p>
          <p className="text-gray-400 mt-2">Go to the AI Stylist to find and save looks you love.</p>
        </div>
      )}
    </div>
  );
};

export default SavedOutfits;
