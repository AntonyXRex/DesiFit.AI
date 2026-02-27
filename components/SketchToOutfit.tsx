import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { ThriftedItem } from '../types';
import { geminiService, handleGeminiError } from '../services/geminiService';
import Button from './common/Button';
import Card from './common/Card';
import Spinner from './common/Spinner';
import FillIcon from './icons/FillIcon';

const COLORS = ['#FFFFFF', '#000000', '#EF4444', '#3B82F6', '#22C55E', '#F97316'];
const BACKGROUNDS = ['#1F2937', '#FFFFFF', '#F3F4F6'];
const BRUSH_SIZES = [3, 6, 12];

type Tool = 'pen' | 'eraser' | 'fill';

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

const SketchToOutfit: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [results, setResults] = useState<ThriftedItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});
  
  const [strokeColor, setStrokeColor] = useState('#FFFFFF');
  const [backgroundColor, setBackgroundColor] = useState('#1F2937');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [tool, setTool] = useState<Tool>('pen');

  const handleImageError = (index: number) => {
    setImageErrors(prev => ({ ...prev, [index]: true }));
  };

const getClothingImage = (name: string) => {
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

  const getCtx = () => canvasRef.current?.getContext('2d', { willReadFrequently: true });

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.scale(dpr, dpr);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(0, 0, rect.width, rect.height);
        }
    }
  }, [backgroundColor]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => setupCanvas();
    
    // Use ResizeObserver for more robust resize handling, fixing alignment issues.
    const observer = new ResizeObserver(handleResize);
    observer.observe(canvas);
    
    // Initial setup
    handleResize();

    return () => {
      observer.disconnect();
    };
  }, [setupCanvas]);

  const getCoords = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      
      const touchEvent = event as React.TouchEvent<HTMLCanvasElement>;
      const mouseEvent = event as React.MouseEvent<HTMLCanvasElement>;

      if (touchEvent.touches && touchEvent.touches.length > 0) {
        return {
          x: touchEvent.touches[0].clientX - rect.left,
          y: touchEvent.touches[0].clientY - rect.top,
        };
      }
      
      return {
        x: mouseEvent.clientX - rect.left,
        y: mouseEvent.clientY - rect.top,
      };
  };

  const startDrawing = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (event.nativeEvent instanceof TouchEvent) {
      event.preventDefault();
    }
    const { x, y } = getCoords(event);
    const ctx = getCtx();
    if (!ctx) return;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (event.nativeEvent instanceof TouchEvent) {
      event.preventDefault();
    }
    const { x, y } = getCoords(event);
    const ctx = getCtx();
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    const ctx = getCtx();
    if (!ctx) return;
    ctx.closePath();
    setIsDrawing(false);
  };

  const handleDrawStart = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (tool === 'fill') {
      floodFill(event);
    } else {
      startDrawing(event);
    }
  };
  
   const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const floodFill = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return;
    
    const { x: startX, y: startY } = getCoords(event);
    const dpr = window.devicePixelRatio || 1;
    const scaledX = Math.floor(startX * dpr);
    const scaledY = Math.floor(startY * dpr);

    const targetColor = ctx.getImageData(scaledX, scaledY, 1, 1).data;
    const fillColorRgb = hexToRgb(strokeColor);
    if (!fillColorRgb) return;

    const fillColor = [fillColorRgb.r, fillColorRgb.g, fillColorRgb.b, 255];
    if (targetColor.every((val, i) => val === fillColor[i])) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { width, height } = imageData;
    const stack = [[scaledX, scaledY]];
    
    while (stack.length) {
      const [x, y] = stack.pop()!;
      if (x < 0 || x >= width || y < 0 || y >= height) continue;

      const offset = (y * width + x) * 4;
      if (imageData.data[offset] === fillColor[0] &&
          imageData.data[offset + 1] === fillColor[1] &&
          imageData.data[offset + 2] === fillColor[2] &&
          imageData.data[offset + 3] === fillColor[3]) {
        continue;
      }

      if (imageData.data[offset] === targetColor[0] &&
          imageData.data[offset + 1] === targetColor[1] &&
          imageData.data[offset + 2] === targetColor[2] &&
          imageData.data[offset + 3] === targetColor[3]) {
        
        imageData.data[offset] = fillColor[0];
        imageData.data[offset + 1] = fillColor[1];
        imageData.data[offset + 2] = fillColor[2];
        imageData.data[offset + 3] = fillColor[3];

        stack.push([x + 1, y]);
        stack.push([x - 1, y]);
        stack.push([x, y + 1]);
        stack.push([x, y - 1]);
      }
    }
    ctx.putImageData(imageData, 0, 0);
  };

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        if (ctx) {
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(0, 0, rect.width, rect.height);
        }
    }
    setResults([]);
    setError(null);
  }, [backgroundColor]);
  
  const findFits = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Create a temporary canvas to export with a transparent background
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    
    if(!tempCtx) return;

    // Draw the original canvas content onto the temporary one
    tempCtx.drawImage(canvas, 0, 0);

    // This part is a bit tricky: we need to make the background transparent
    const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    const data = imageData.data;
    const bgRgb = hexToRgb(backgroundColor);
    if(bgRgb){
        for (let i = 0; i < data.length; i += 4) {
            if (data[i] === bgRgb.r && data[i + 1] === bgRgb.g && data[i + 2] === bgRgb.b) {
                data[i + 3] = 0; // Set alpha to 0
            }
        }
    }
    tempCtx.putImageData(imageData, 0, 0);


    setIsLoading(true);
    setError(null);
    setResults([]);
    
    const dataUrl = tempCanvas.toDataURL('image/png');
    const base64Image = dataUrl.split(',')[1];
    
    try {
      const foundItems = await geminiService.findOutfitsFromSketch(base64Image);
      setResults(foundItems);
    } catch (err) {
      console.error("Failed to find fits from sketch:", err);
      setError(handleGeminiError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 animate-fade-in h-full">
      <div className="lg:w-1/2 flex flex-col gap-4">
        <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Sketch-a-Fit</h1>
            <p className="text-sm text-gray-500">Draw your dream outfit, and we'll find it for you!</p>
        </div>
         <div className="bg-white p-2 sm:p-3 rounded-xl border border-gray-200 flex items-center justify-between gap-2 sm:gap-4 shadow-sm flex-wrap">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-medium text-gray-600">Color:</span>
                {COLORS.map(color => (
                    <button key={color} onClick={() => { setTool('pen'); setStrokeColor(color); }} className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 ${strokeColor === color && (tool === 'pen' || tool === 'fill') ? 'border-pink-500' : 'border-white'}`} style={{backgroundColor: color}}></button>
                ))}
            </div>
             <div className="flex items-center gap-1.5 sm:gap-2">
                <button onClick={() => setTool('fill')} className={`p-1.5 sm:p-2 rounded-lg ${tool === 'fill' ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700'}`}><FillIcon/></button>
                <button onClick={() => setTool('eraser')} className={`p-1.5 sm:p-2 rounded-lg ${tool === 'eraser' ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m5.231 13.481L15 17.25m-4.5-1.5l-2.625 2.625a3.375 3.375 0 01-4.773 0l-1.148-1.147a3.375 3.375 0 010-4.772l6.839-6.84a3.375 3.375 0 014.773 0l2.625 2.625m0 0l-2.625 2.625m2.625-2.625l-2.625-2.625" /></svg>
                </button>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-sm font-medium text-gray-600">Size:</span>
                {BRUSH_SIZES.map(size => (
                    <button key={size} onClick={() => setStrokeWidth(size)} className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-sm ${strokeWidth === size ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700'}`}>{size}px</button>
                ))}
            </div>
        </div>
        <canvas
          ref={canvasRef}
          onMouseDown={handleDrawStart}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          onTouchStart={handleDrawStart}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-64 sm:h-80 md:h-96 rounded-lg border-2 border-dashed border-gray-300 cursor-crosshair touch-none"
          style={{backgroundColor}}
        />
        <div className="bg-white p-2 rounded-xl border border-gray-200 flex items-center justify-center gap-2 shadow-sm">
             <span className="text-xs sm:text-sm font-medium text-gray-600">BG:</span>
             {BACKGROUNDS.map(color => (
                <button key={color} onClick={() => setBackgroundColor(color)} className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 ${backgroundColor === color ? 'border-pink-500' : 'border-transparent'}`} style={{backgroundColor: color}}></button>
            ))}
        </div>
        <div className="flex gap-3 sm:gap-4">
          <Button onClick={clearCanvas} disabled={isLoading} className="w-full !bg-gray-600 hover:!bg-gray-700 text-sm sm:text-base">
            Clear
          </Button>
          <Button onClick={findFits} disabled={isLoading} className="w-full text-sm sm:text-base">
            {isLoading ? <Spinner /> : 'Find My Fits'}
          </Button>
        </div>
      </div>
      <div className="lg:w-1/2 flex flex-col mt-4 lg:mt-0">
        <h3 className="text-xl sm:text-2xl font-bold mb-4 text-left">Found for you 👀</h3>
        {error && <p className="text-red-500 text-center">{error}</p>}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((item, index) => {
              const imageUrl = getClothingImage(item.name);
              const hasError = imageErrors[index];
              return (
              <Card key={index} className="animate-scale-in">
                <div className="w-full aspect-square overflow-hidden rounded-t-lg bg-gray-50">
                    {imageUrl && !hasError ? (
                        <img 
                            src={imageUrl} 
                            alt={item.name} 
                            className="w-full h-full object-cover" 
                            onError={() => handleImageError(index)}
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-pink-50 text-sm text-pink-400 p-4 font-bold uppercase text-center leading-tight">
                            {item.name}
                        </div>
                    )}
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-gray-800 truncate">{item.name}</h4>
                  <p className="text-sm text-gray-500 mb-2 line-clamp-2">{item.description}</p>
                  <div className="flex justify-between items-center mt-4">
                    <span className="font-bold text-pink-600">{item.price}</span>
                    <a href={item.storeLink} target="_blank" rel="noopener noreferrer" className="text-xs bg-violet-600 hover:bg-violet-700 text-white font-bold py-1.5 px-3 rounded-full transition-colors">
                      View Store
                    </a>
                  </div>
                </div>
              </Card>
              );
            })}
          </div>
        ) : !isLoading && (
          <div className="text-center py-16 px-6 bg-white rounded-xl border-2 border-dashed border-gray-200 h-full flex flex-col justify-center">
              <p className="text-gray-500">Your results will appear here!</p>
              <p className="text-gray-400 mt-2">Just draw something and hit "Find My Fits".</p>
          </div>
        )}
         {isLoading && (
          <div className="flex justify-center items-center h-full">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
};

export default SketchToOutfit;
