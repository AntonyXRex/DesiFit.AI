import React, { useState, useRef, useCallback } from 'react';
import { ClothingItem } from '../types';
import { geminiService, handleGeminiError } from '../services/geminiService';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';
import TrashIcon from './icons/TrashIcon';

interface VirtualWardrobeProps {
  wardrobe: ClothingItem[];
  addClothingItem: (item: ClothingItem) => void;
  removeClothingItem: (id: string) => void;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const VirtualWardrobe: React.FC<VirtualWardrobeProps> = ({ wardrobe, addClothingItem, removeClothingItem }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const imageDataUrl = URL.createObjectURL(file);
      const base64Image = await fileToBase64(file);
      const itemDetails = await geminiService.analyzeClothingItem(base64Image);
      const remark = await geminiService.getSnarkyRemark(itemDetails);
      
      addClothingItem({
        id: new Date().toISOString() + Math.random(),
        imageDataUrl,
        ...itemDetails,
        remark,
      });

    } catch (err) {
      console.error("Failed to analyze clothing item:", err);
      setError(handleGeminiError(err));
    } finally {
      setIsLoading(false);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [addClothingItem]);
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 animate-fade-in h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">My Wardrobe ✨</h1>
            <p className="text-sm sm:text-base text-gray-500">{wardrobe.length} items in your collection</p>
        </div>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg"
            disabled={isLoading}
        />
        <Button onClick={handleUploadClick} disabled={isLoading} className="w-full sm:w-auto text-sm sm:text-base">
          {isLoading ? <Spinner /> : 'Add New Item'}
        </Button>
      </div>

       {error && <p className="text-red-500 -mt-4 text-center text-sm">{error}</p>}

      <div className="flex flex-wrap items-center gap-2 sm:gap-4 p-3 sm:p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
        <input type="text" placeholder="Search..." className="flex-grow bg-gray-100 border-gray-200 rounded-lg py-1.5 sm:py-2 px-3 sm:px-4 text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none transition min-w-[120px]" />
        <select className="bg-gray-100 border-gray-200 rounded-lg py-1.5 sm:py-2 px-2 sm:px-4 text-xs sm:text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none transition">
            <option>Types</option>
        </select>
        <select className="bg-gray-100 border-gray-200 rounded-lg py-1.5 sm:py-2 px-2 sm:px-4 text-xs sm:text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none transition">
            <option>Categories</option>
        </select>
      </div>

      {wardrobe.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {wardrobe.map((item) => (
            <Card key={item.id} className="animate-scale-in group flex flex-col">
               <div className="relative">
                    <img src={item.imageDataUrl} alt={item.name} className="w-full h-40 sm:h-56 object-cover rounded-t-lg" />
                     <button
                        onClick={() => removeClothingItem(item.id)}
                        aria-label="Remove item"
                        className="absolute top-2 right-2 z-10 p-1 bg-white/80 rounded-full text-gray-600 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all duration-200"
                    >
                        <TrashIcon />
                    </button>
               </div>
              <div className="p-3 sm:p-4 flex flex-col flex-grow">
                <h3 className="font-semibold text-sm sm:text-base text-gray-800 truncate">{item.name}</h3>
                <p className="text-xs sm:text-sm text-gray-500 capitalize">{item.color} {item.type}</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2 sm:mt-3">
                    <span className="text-[10px] sm:text-xs font-medium bg-pink-100 text-pink-700 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full">{item.category}</span>
                </div>
                 {item.remark && <p className="text-[10px] sm:text-xs text-gray-500 mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-100 flex-grow italic">"{item.remark}"</p>}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-white rounded-xl border-2 border-dashed border-gray-200 flex-grow flex flex-col justify-center items-center">
          <p className="text-gray-500 text-lg">Your wardrobe is empty!</p>
          <p className="text-gray-400 mt-2">Click 'Add New Item' to start building your collection.</p>
        </div>
      )}
    </div>
  );
};

export default VirtualWardrobe;
