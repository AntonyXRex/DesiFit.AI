import { GoogleGenAI, Type } from "@google/genai";
import type { ClothingItem, ThriftedItem, UserProfile, OutfitSuggestion, ChatMessage } from '../types';

export const handleGeminiError = (error: any): string => {
    if (typeof error === 'object' && error !== null && 'error' in error) {
        const apiError = error.error as { message?: string, status?: string };
        if (apiError.status === 'RESOURCE_EXHAUSTED') {
            return "Whoa, you're on fire! 🔥 I need a quick breather. Please try again in a moment.";
        }
        if (apiError.message) {
            return `A little glitch in the matrix! Details: ${apiError.message}`;
        }
    }
    return "Sorry, I'm having a little trouble right now. Please try again! 🙏";
};

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.warn("GEMINI_API_KEY not found in process.env");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || "" });

export const geminiService = {
  analyzeClothingItem: async (base64Image: string): Promise<Omit<ClothingItem, 'id' | 'imageDataUrl' | 'remark'>> => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [{
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          }
        }, {
          text: "You are an AI fashion expert. Analyze this clothing item. Respond with only a JSON object matching the schema. Infer the `name` (e.g., 'Blue Jeans', 'Black T-Shirt'). For `category`, choose one: Casual, Party, Formal, Ethnic, Sporty."
        }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "A descriptive name for the clothing item." },
            color: { type: Type.STRING, description: "The primary color of the item." },
            type: { type: Type.STRING, description: "The type of clothing (e.g., Jean, T-Shirt, Kurti)." },
            category: { type: Type.STRING, description: "The category of the item (e.g., Casual, Party, Formal)." },
          },
          required: ["name", "color", "type", "category"]
        },
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString);
  },

  getSnarkyRemark: async (item: Omit<ClothingItem, 'id' | 'imageDataUrl' | 'remark'>): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate a short, snarky, but fun Gen-Z style remark (under 15 words, using emojis) about this new clothing item I got: ${JSON.stringify(item)}`,
    });
    return response.text.trim().replace(/"/g, ''); // Clean quotes
  },

  getStylistSuggestion: async (
    userQuery: string, 
    wardrobe: ClothingItem[], 
    userProfile: UserProfile,
    mood: string,
    chatHistory: ChatMessage[],
    base64Image?: string
  ): Promise<{ responseText: string, outfits: OutfitSuggestion[] }> => {
    
    const feedbackSummary = chatHistory
        .filter(msg => msg.feedback)
        .map(msg => `User ${msg.feedback === 'like' ? 'liked' : 'disliked'} the previous suggestion: ${msg.text.substring(0, 100)}...`)
        .join('\n');

    const previousSuggestions = chatHistory
        .filter(msg => msg.role === 'model' && msg.suggestions)
        .flatMap(msg => msg.suggestions!.map(s => s.title))
        .join(', ');

    const wardrobeForPrompt = wardrobe.map(({ id, name, color, type, category }) => ({ id, name, color, type, category }));

    const parts: any[] = [];
    if (base64Image) {
        parts.push({
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image,
            }
        });
        parts.push({
            text: `Analyze the person in this photo. Determine their skin tone and body type. In your response, you MUST explicitly mention your analysis of their skin tone (e.g., warm, cool, neutral, dusky, fair) and body type (e.g., athletic, pear, hourglass, rectangular). Explain what colors and silhouettes typically suit this specific profile before giving your outfit suggestions. `
        });
    }
    parts.push({
        text: `My profile: ${JSON.stringify(userProfile)}. My current mood is: "${mood}". My current wardrobe items: ${JSON.stringify(wardrobeForPrompt)}. Previous feedback: ${feedbackSummary || 'None'}. ALREADY SUGGESTED (DO NOT REPEAT THESE TITLES OR EXACT COMBOS): [${previousSuggestions}]. My request is: "${userQuery}"`
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        systemInstruction: "You are DesiFit.AI, a fashion assistant for Gen Z in India. Your personality is fun, trendy, and helpful. You MUST use Tanglish (Tamil + English) and sound like a friendly Gen Z person. Use emojis frequently (✨, 🔥, 💅). \n\n**STRICT SCOPE**: You are ONLY allowed to answer questions related to fashion, styling, clothing, and personal appearance. If a user asks anything unrelated (e.g., science, history, math, general knowledge, or 'what is the size of Venus'), you MUST politely decline by saying: 'I'm sorry, I am your DesiFit AI Stylist! I only talk about fashion and fits. Let\'s get back to your wardrobe! ✨' or something similar in Tanglish. \n\n**DESI FOCUS**: You MUST prioritize and celebrate Desi (Indian) outfits. Always lean towards suggesting sarees, kurtis, lehengas, chudidars, dhotis, and kurtas. Even for western requests, try to suggest an Indo-western twist. \n\n**RESPONSE FORMAT**: You MUST respond with a single JSON object. This object must have two keys: `responseText` (your conversational Tanglish chat message) and `outfits` (an array of outfit suggestions). \n\n**OUTFIT RULES**:\n1. Each object in the `outfits` array should have `title`, `explanation`, `wardrobeItems` (an array of item objects from the user's wardrobe that you used), and `newItems` (an array of objects for new suggested items, each with a `name` and a real search `link` for Meesho, Amazon.in, or Flipkart.com). \n2. For `newItems`, ensure the `name` is highly descriptive (e.g., 'Emerald Green Silk Saree' instead of just 'Saree') to help our image search engine find the right visual. \n3. DO NOT repeat suggestions you have already made in this session. \n4. If an image was provided, your `responseText` MUST start by acknowledging the user's skin tone and body type as analyzed.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            responseText: { type: Type.STRING },
            outfits: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  wardrobeItems: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                          id: { type: Type.STRING },
                          name: { type: Type.STRING },
                          color: { type: Type.STRING },
                          type: { type: Type.STRING },
                          category: { type: Type.STRING },
                      },
                      required: ["id", "name", "color", "type", "category"]
                    }
                  },
                  newItems: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        link: { type: Type.STRING }
                      },
                      required: ["name", "link"]
                    }
                  }
                },
                required: ["title", "explanation", "wardrobeItems", "newItems"]
              }
            }
          },
          required: ["responseText", "outfits"]
        }
      },
    });
    
    const jsonString = response.text.trim();
    return JSON.parse(jsonString);
  },

  getPlannerSuggestion: async (wardrobe: ClothingItem[], userProfile: UserProfile, weather: string, day: string): Promise<string> => {
     const wardrobeForPrompt = wardrobe.map(({ id, name, color, type, category }) => ({ id, name, color, type, category }));
     const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `My profile: ${JSON.stringify(userProfile)}. My wardrobe: ${JSON.stringify(wardrobeForPrompt)}. The weather for ${day} is: "${weather}". Suggest one practical and stylish outfit combo from my wardrobe. Be brief and use emojis.`,
     });
     return response.text;
  },

  findOutfitsFromSketch: async (base64Image: string): Promise<ThriftedItem[]> => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [{
          inlineData: {
            mimeType: 'image/png',
            data: base64Image,
          }
        }, {
          text: "You are an expert fashion visual search AI. A user has provided a sketch. Analyze it deeply, identifying distinct clothing items and their key features (silhouette, neckline, sleeves, patterns). Based on this detailed analysis, find 3 visually similar clothing items from online Indian marketplaces (like Meesho, Flipkart, Ajio). Respond with ONLY a JSON array matching the provided schema. For `imageUrl`, use a placeholder URL from `https://picsum.photos/seed/{item_type_name}/400/600` where {item_type_name} is a specific keyword like 'black-jeans', 'white-tshirt', 'red-kurti' etc. that matches the item. For `storeLink`, create a plausible search URL on a site like Meesho."
        }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              price: { type: Type.STRING, description: "Price in INR, e.g. '₹499'" },
              imageUrl: { type: Type.STRING },
              storeLink: { type: Type.STRING }
            },
            required: ["name", "description", "price", "imageUrl", "storeLink"]
          }
        },
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString);
  }
};