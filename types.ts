export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  vibe: string;
}

export interface ClothingItem {
  id: string;
  imageDataUrl: string;
  name: string;
  color: string;
  type: string;
  category: string;
  remark?: string;
}

export interface OutfitSuggestion {
    title: string;
    explanation: string;
    wardrobeItems: ClothingItem[];
    newItems: { name: string; link: string }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  imageData?: string;
  suggestions?: OutfitSuggestion[];
  feedback?: 'like' | 'dislike';
}

export interface SavedOutfit {
    id: string;
    title: string;
    explanation: string;
    items: ClothingItem[];
}

export interface ThriftedItem {
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  storeLink: string;
}

export enum AppView {
  Home = 'HOME',
  Wardrobe = 'WARDROBE',
  Stylist = 'STYLIST',
  Sketch = 'SKETCH',
  Saved = 'SAVED',
  Planner = 'PLANNER',
}