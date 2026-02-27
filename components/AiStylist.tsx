import React, { useState, useRef, useEffect, FormEvent } from 'react';
import type { ClothingItem, ChatMessage, SavedOutfit, OutfitSuggestion, UserProfile } from '../types';
import { geminiService, handleGeminiError } from '../services/geminiService';
import Button from './common/Button';
import Card from './common/Card';

interface AiStylistProps {
  wardrobe: ClothingItem[];
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  saveOutfit: (outfit: SavedOutfit) => void;
  userProfile: UserProfile;
}

const CLOTHING_TYPES = [
    't-shirt', 'shirt', 'jeans', 'pants', 'chinos', 'cargo', 'sneakers', 'kurti', 'saree', 'jacket', 'hoodie', 'skirt', 'dress', 'trousers', 'henley', 'polo', 'tee', 'kurta', 'lehenga', 'chudidar', 'dhoti', 'sherwani', 'anarkali', 'palazzo'
];

const CLOTHING_COLORS = [
    'black', 'white', 'blue', 'green', 'red', 'beige', 'grey', 'gray', 'olive', 'navy', 'brown', 'pink', 'yellow', 'emerald', 'maroon', 'gold', 'silver', 'mustard', 'teal', 'charcoal', 'ivory', 'cream', 'tan', 'khaki'
];

const COLOR_GROUPS: Record<string, string> = {
    'emerald': 'green',
    'olive': 'green',
    'mint': 'green',
    'maroon': 'red',
    'crimson': 'red',
    'burgundy': 'red',
    'navy': 'blue',
    'sky': 'blue',
    'teal': 'blue',
    'charcoal': 'black',
    'ivory': 'white',
    'cream': 'white',
    'tan': 'beige',
    'khaki': 'beige',
    'mustard': 'yellow',
    'gold': 'yellow',
    'silver': 'grey',
    'gray': 'grey',
};

const CLOTHING_IMAGE_MAP: Record<string, string> = {
    // T-Shirts
    'black t-shirt': 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=400&h=400',
    'white t-shirt': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&h=400',
    'red t-shirt': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=400&h=400',
    'blue t-shirt': 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=400&h=400',
    'green t-shirt': 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=400&h=400',
    'yellow t-shirt': 'https://images.unsplash.com/photo-1564859228273-274232fdb516?auto=format&fit=crop&w=400&h=400',
    'pink t-shirt': 'https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&w=400&h=400',
    'grey t-shirt': 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=400&h=400',
    'beige t-shirt': 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=400&h=400',

    // Shirts
    'white shirt': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&h=400',
    'black shirt': 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=400&h=400',
    'blue shirt': 'https://images.unsplash.com/photo-1598033129183-c4f50c7176c8?auto=format&fit=crop&w=400&h=400',
    'pink shirt': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&h=400',
    'green shirt': 'https://images.unsplash.com/photo-1604691815944-68bb3ce44f3f?auto=format&fit=crop&w=400&h=400',

    // Bottoms
    'blue jeans': 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&h=400',
    'black jeans': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=400&h=400',
    'beige chinos': 'https://images.unsplash.com/photo-1473966968600-fa804b86807b?auto=format&fit=crop&w=400&h=400',
    'beige pants': 'https://images.unsplash.com/photo-1473966968600-fa804b86807b?auto=format&fit=crop&w=400&h=400',
    'olive cargo': 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&h=400',
    'black pants': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=400&h=400',

    // Shoes
    'white sneakers': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&h=400',
    'black sneakers': 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=400&h=400',
    'grey sneakers': 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=400&h=400',
    'red sneakers': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&h=400',

    // Desi
    'red kurti': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&h=400',
    'yellow kurti': 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=400&h=400',
    'blue saree': 'https://images.unsplash.com/photo-1610030469668-92508ec1328a?auto=format&fit=crop&w=400&h=400',
    'pink saree': 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&h=400',
    'white kurta': 'https://images.unsplash.com/photo-1597983073492-bc24159b4c03?auto=format&fit=crop&w=400&h=400',
    
    // Base Fallbacks
    't-shirt': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&h=400',
    'shirt': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&h=400',
    'jeans': 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&h=400',
    'pants': 'https://images.unsplash.com/photo-1473966968600-fa804b86807b?auto=format&fit=crop&w=400&h=400',
    'sneakers': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&h=400',
    'kurti': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&h=400',
    'kurta': 'https://images.unsplash.com/photo-1597983073492-bc24159b4c03?auto=format&fit=crop&w=400&h=400',
    'saree': 'https://images.unsplash.com/photo-1610030469668-92508ec1328a?auto=format&fit=crop&w=400&h=400',
    'jacket': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&h=400',
    'hoodie': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&h=400',
};

const getPlaceholderImage = (name: string) => {
    const lowerName = name.toLowerCase();
    
    // 1. Identify base color and type
    let foundColor = CLOTHING_COLORS.find(color => lowerName.includes(color));
    const foundType = CLOTHING_TYPES.find(type => lowerName.includes(type));
    
    // 2. Always try to get the base color group for broader matching
    const shade = Object.keys(COLOR_GROUPS).find(s => lowerName.includes(s));
    const baseColor = shade ? COLOR_GROUPS[shade] : foundColor;
    
    if (foundType) {
        // Normalize type
        let normalizedType = foundType;
        if (['henley', 'polo', 'tee'].includes(foundType)) normalizedType = 't-shirt';
        if (['trousers', 'chinos', 'cargo'].includes(foundType)) {
             // Try specific type first
             const specificTypeKey = foundColor ? `${foundColor} ${foundType}` : foundType;
             if (CLOTHING_IMAGE_MAP[specificTypeKey]) return CLOTHING_IMAGE_MAP[specificTypeKey];
             normalizedType = 'pants';
        }
        
        // Try Specific Color + Normalized Type
        if (foundColor) {
            const comboKey = `${foundColor} ${normalizedType}`;
            if (CLOTHING_IMAGE_MAP[comboKey]) return CLOTHING_IMAGE_MAP[comboKey];
        }

        // Try Base Color + Normalized Type (e.g., navy kurta -> blue kurta)
        if (baseColor) {
            const baseComboKey = `${baseColor} ${normalizedType}`;
            if (CLOTHING_IMAGE_MAP[baseComboKey]) return CLOTHING_IMAGE_MAP[baseComboKey];
        }
        
        // Try just Normalized Type
        if (CLOTHING_IMAGE_MAP[normalizedType]) return CLOTHING_IMAGE_MAP[normalizedType];
    }
    
    // 3. Last resort
    for (const [key, value] of Object.entries(CLOTHING_IMAGE_MAP)) {
        if (lowerName.includes(key)) return value;
    }
    
    return null;
};

const SuggestionCard: React.FC<{ suggestion: OutfitSuggestion; onSave: () => void; wardrobe: ClothingItem[] }> = ({ suggestion, onSave, wardrobe }) => {
    const [imageErrors, setImageErrors] = React.useState<Record<string, boolean>>({});

    const handleImageError = (id: string) => {
        setImageErrors(prev => ({ ...prev, [id]: true }));
    };

    return (
        <Card className="mt-4 !border-pink-200 overflow-hidden">
            <div className="p-3 sm:p-4">
                <h4 className="font-bold text-gray-800 text-sm sm:text-base">✨ {suggestion.title}</h4>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">{suggestion.explanation}</p>
                <div className="flex gap-2 overflow-x-auto py-2 mt-2 scrollbar-hide">
                    {suggestion.wardrobeItems.map(item => {
                        const actualItem = wardrobe.find(w => w.id === item.id);
                        const displayImage = actualItem?.imageDataUrl || item.imageDataUrl;
                        const hasError = imageErrors[item.id];
                        
                        return (
                            <div key={item.id} className="flex-shrink-0 w-24 sm:w-28 text-center">
                               <div className="w-full aspect-square overflow-hidden rounded-lg border bg-gray-50">
                                   {displayImage && !hasError ? (
                                       <img 
                                            src={displayImage} 
                                            alt={item.name} 
                                            className="w-full h-full object-cover" 
                                            onError={() => handleImageError(item.id)}
                                        />
                                   ) : (
                                       <div className="w-full h-full flex items-center justify-center bg-violet-50 text-[9px] sm:text-[10px] text-violet-400 p-2 font-bold uppercase text-center leading-tight">
                                           {item.name}
                                       </div>
                                   )}
                               </div>
                               <p className="text-[10px] sm:text-xs mt-1 text-gray-700 truncate font-medium">{item.name}</p>
                            </div>
                        );
                    })}
                    {suggestion.newItems.map((item, idx) => {
                        const itemId = `new-${idx}`;
                        const imageUrl = getPlaceholderImage(item.name);
                        const hasError = imageErrors[itemId];

                        return (
                         <a href={item.link} target="_blank" rel="noopener noreferrer" key={idx} className="flex-shrink-0 w-24 sm:w-28 text-center block group">
                           <div className="relative w-full aspect-square overflow-hidden rounded-lg border bg-gray-50">
                            {imageUrl && !hasError ? (
                                <img 
                                    src={imageUrl} 
                                    alt={item.name} 
                                    className="w-full h-full object-cover" 
                                    onError={() => handleImageError(itemId)}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-pink-50 text-[9px] sm:text-[10px] text-pink-400 p-2 font-bold uppercase text-center leading-tight">
                                    {item.name}
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-white text-[10px] font-bold">Shop</p>
                            </div>
                           </div>
                           <p className="text-[10px] sm:text-xs mt-1 text-violet-600 truncate font-medium group-hover:underline">{item.name}</p>
                        </a>
                        );
                    })}
                </div>
                <div className="mt-2 text-right">
                    <button onClick={onSave} className="text-[10px] sm:text-xs bg-pink-100 text-pink-700 font-bold py-1 px-3 rounded-full hover:bg-pink-200 transition-colors">
                        Save Outfit
                    </button>
                </div>
            </div>
        </Card>
    );
}


const MessageRenderer: React.FC<{ msg: ChatMessage; wardrobe: ClothingItem[]; onSave: (outfit: SavedOutfit) => void; onFeedback: (id: string, feedback: 'like' | 'dislike') => void; }> = ({ msg, wardrobe, onSave, onFeedback }) => {
    return (
        <div>
            <p>{msg.text}</p>
            {msg.suggestions?.map((s, index) => (
                <SuggestionCard
                    key={index}
                    suggestion={s}
                    wardrobe={wardrobe}
                    onSave={() => onSave({ id: new Date().toISOString(), title: s.title, explanation: s.explanation, items: s.wardrobeItems })}
                />
            ))}
            {msg.role === 'model' && msg.suggestions && msg.suggestions.length > 0 && (
                 <div className="flex gap-2 mt-3">
                    <button onClick={() => onFeedback(msg.id, 'like')} className={`p-1.5 rounded-full transition-colors ${msg.feedback === 'like' ? 'bg-green-200' : 'bg-gray-200 hover:bg-green-200'}`}>👍</button>
                    <button onClick={() => onFeedback(msg.id, 'dislike')} className={`p-1.5 rounded-full transition-colors ${msg.feedback === 'dislike' ? 'bg-red-200' : 'bg-gray-200 hover:bg-red-200'}`}>👎</button>
                </div>
            )}
        </div>
    );
};


const AiStylist: React.FC<AiStylistProps> = ({ wardrobe, messages, setMessages, saveOutfit, userProfile }) => {
  const [input, setInput] = useState('');
  const [mood, setMood] = useState('Casual');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  const handleFeedback = (id: string, feedback: 'like' | 'dislike') => {
    setMessages(prev => prev.map(m => m.id === id ? {...m, feedback} : m));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const sendMessage = async (messageText: string) => {
    if ((!messageText.trim() && !selectedImage) || isLoading) return;

    const userMessage: ChatMessage = { 
        id: Date.now().toString(), 
        role: 'user', 
        text: messageText || "Analyze my look and give suggestions! ✨",
        imageData: selectedImage || undefined
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    const currentImage = selectedImage;
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const base64Image = currentImage ? currentImage.split(',')[1] : undefined;
      const { responseText, outfits } = await geminiService.getStylistSuggestion(messageText, wardrobe, userProfile, mood, messages, base64Image);
      const modelMessage: ChatMessage = { 
          id: (Date.now() + 1).toString(), 
          role: 'model', 
          text: responseText,
          suggestions: outfits,
        };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error("Error getting stylist suggestion:", error);
      const errorMessage: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: handleGeminiError(error) };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] md:h-full max-w-4xl mx-auto bg-white rounded-xl border border-gray-200 shadow-sm animate-fade-in overflow-hidden">
        <div className="p-3 sm:p-4 border-b border-gray-200 flex flex-wrap justify-between items-center gap-2 sm:gap-4">
            <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-800">AI Fashion Stylist</h2>
                <p className="text-xs sm:text-sm text-gray-500">Your personal style bestie ✨</p>
            </div>
             <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-medium">Mood:</span>
                <select value={mood} onChange={e => setMood(e.target.value)} className="bg-gray-100 border-gray-200 rounded-lg py-1 px-2 text-xs sm:text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none transition">
                    <option>Casual</option>
                    <option>Party</option>
                    <option>Formal</option>
                    <option>Edgy</option>
                    <option>Vintage</option>
                </select>
            </div>
        </div>
      <div className="flex-grow p-3 sm:p-4 overflow-y-auto bg-gray-50/30">
        <div className="flex flex-col gap-4">
          {messages.length === 0 && (
             <div className="flex justify-start gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 flex-shrink-0"></div>
                 <div className="max-w-[85%] sm:max-w-md p-3 sm:p-4 rounded-2xl rounded-tl-none bg-white border border-gray-100 text-gray-700 shadow-sm text-sm sm:text-base">
                    <p>Hey {userProfile.name}! Ready to create some fire fits? 🔥 Spill the tea! What's the occasion? Tell me what's up, or upload a photo of yourself for personalized advice! ✨</p>
                </div>
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2 sm:gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'model' && <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 flex-shrink-0"></div>}
              <div
                className={`max-w-[85%] sm:max-w-xl p-3 sm:p-4 rounded-2xl break-words shadow-sm text-sm sm:text-base ${
                  msg.role === 'user'
                    ? 'bg-violet-600 text-white rounded-br-none'
                    : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none'
                }`}
              >
                   {msg.role === 'user' && msg.imageData && (
                       <img src={msg.imageData} alt="Uploaded look" className="w-full max-w-[200px] sm:max-w-xs h-auto rounded-lg mb-2 border border-white/20" />
                   )}
                   {msg.role === 'model' ? (
                       <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-p:my-1">
                          <MessageRenderer msg={msg} wardrobe={wardrobe} onSave={saveOutfit} onFeedback={handleFeedback} />
                       </div>
                    ) : (
                      msg.text
                    )}
              </div>
            </div>
          ))}
           {isLoading && (
            <div className="flex justify-start gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 flex-shrink-0"></div>
              <div className="max-w-[85%] sm:max-w-md p-3 sm:p-4 rounded-2xl bg-white border border-gray-100 text-gray-700 rounded-bl-none flex items-center shadow-sm">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.15s] mx-1"></div>
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-pink-400 rounded-full animate-bounce"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      {selectedImage && (
          <div className="px-3 sm:px-4 py-2 border-t border-gray-100 flex items-center gap-3 bg-white">
              <div className="relative">
                  <img src={selectedImage} alt="Preview" className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg border border-gray-200" />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-sm hover:bg-red-600 transition"
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                  </button>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-500 italic">Image ready to analyze! ✨</p>
          </div>
      )}

      <form onSubmit={handleFormSubmit} className="p-2.5 sm:p-4 border-t border-gray-200 flex items-center gap-1.5 sm:gap-2 bg-white rounded-b-xl">
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
            accept="image/*" 
            className="hidden" 
        />
        <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 sm:p-2.5 rounded-full bg-gray-100 text-gray-600 hover:bg-pink-100 hover:text-pink-600 transition-colors"
            disabled={isLoading}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-grow min-w-0 bg-gray-100 border-gray-200 rounded-full py-2 sm:py-2.5 px-3 sm:px-5 text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
          disabled={isLoading}
        />
        <Button type="submit" disabled={isLoading || (!input.trim() && !selectedImage)} className="rounded-full !p-2 sm:!p-3 flex-shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
          </svg>
        </Button>
      </form>
    </div>
  );
};

export default AiStylist;
