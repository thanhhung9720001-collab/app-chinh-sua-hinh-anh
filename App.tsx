
import React, { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { EditState, initialEditState, TextLayer, StickerLayer, ImageLayer } from './types';
import { useImageHistory } from './hooks/useImageHistory';
import { fileToBase64 } from './utils/fileUtils';
import ImageUploader from './components/ImageUploader';
import Editor from './components/Editor';

// Define the state structure for history tracking
interface HistoryState {
  file: File | null;
  edits: EditState;
}

export type ActiveTool = 'general' | 'crop' | 'text';

const App: React.FC = () => {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Use a unified history state to track both the File and the EditState
  // This allows undoing AI effects (which change the file) and adjustments (edits)
  const { state: historyState, setState: setHistoryState, undo, redo, canUndo, canRedo, reset } = useImageHistory<HistoryState>({
    file: null,
    edits: initialEditState
  });

  const { file: originalImage, edits } = historyState;

  // Keep track of the absolutely original uploaded file for "Reset All" functionality
  const [firstUpload, setFirstUpload] = useState<File | null>(null);

  const [displayUrl, setDisplayUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Đang xử lý...');
  const [activeTool, setActiveTool] = useState<ActiveTool>('general');

  // Automatically manage the object URL when the file in history changes
  useEffect(() => {
    if (originalImage) {
      const url = URL.createObjectURL(originalImage);
      setDisplayUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setDisplayUrl(null);
    }
  }, [originalImage]);

  const handleImageUpload = useCallback((file: File) => {
    // Start a new history stack
    setFirstUpload(file); // Store the original file
    reset({ file: file, edits: initialEditState });
    setActiveTool('general');
  }, [reset]);

  const handleReset = useCallback(() => {
    if (firstUpload) {
      // Push a new history state with the ORIGINAL file and reset edits
      // This allows the user to "Undo" the Reset All action if they clicked it by mistake
      setHistoryState({ file: firstUpload, edits: initialEditState });
      setActiveTool('general');
    }
  }, [firstUpload, setHistoryState]);

  const handleNewImage = useCallback(() => {
    // Clear everything
    setFirstUpload(null);
    reset({ file: null, edits: initialEditState });
    setActiveTool('general');
  }, [reset]);

  const updateEdits = (changes: Partial<EditState>) => {
    if (originalImage) {
      setHistoryState({
        file: originalImage,
        edits: { ...edits, ...changes }
      });
    }
  };
  
  const handleUndo = useCallback(() => undo(), [undo]);
  const handleRedo = useCallback(() => redo(), [redo]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const processImageWithGemini = async (prompt: string) => {
    if (!originalImage) return;
    
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        alert("Lỗi cấu hình: Chưa tìm thấy API Key. Vui lòng kiểm tra cài đặt.");
        return;
    }

    setIsLoading(true);
    setLoadingMessage('AI đang xử lý ảnh của bạn...');
    
    try {
      const base64Data = await fileToBase64(originalImage);
      const ai = new GoogleGenAI({ apiKey: apiKey });

      let response;
      let retries = 0;
      const maxRetries = 5; // Increased max retries
      let success = false;

      while (retries < maxRetries && !success) {
        try {
          response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [
                { inlineData: { data: base64Data, mimeType: originalImage.type } },
                { text: prompt },
              ],
            },
            config: {
              responseModalities: [Modality.IMAGE],
            },
          });
          success = true;
        } catch (error: any) {
          // Improved error detection for nested error objects from SDK
          const isRateLimit = 
            error.status === 429 || 
            error.status === 503 || 
            error.message?.includes('429') || 
            error.message?.includes('quota') ||
            error.message?.includes('RESOURCE_EXHAUSTED') ||
            (error.error && error.error.code === 429) ||
            (error.error && error.error.status === 'RESOURCE_EXHAUSTED');

          if (isRateLimit) {
            retries++;
            if (retries >= maxRetries) {
              throw error; // Throw the error to the outer catch block if max retries reached
            }
            
            // Exponential backoff: 2s, 4s, 8s, 16s...
            const delay = Math.pow(2, retries) * 1000;
            setLoadingMessage(`Hệ thống đang bận (Quá tải), thử lại sau ${delay/1000}s... (Lần ${retries}/${maxRetries})`);
            await new Promise(resolve => setTimeout(resolve, delay));
          } else {
            throw error; // Throw other errors immediately
          }
        }
      }

      const firstPart = response?.candidates?.[0]?.content?.parts?.[0];
      if (firstPart && firstPart.inlineData) {
        const newBase64 = firstPart.inlineData.data;
        const mimeType = firstPart.inlineData.mimeType;
        const newImageUrl = `data:${mimeType};base64,${newBase64}`;
        
        const responseBlob = await (await fetch(newImageUrl)).blob();
        const newFile = new File([responseBlob], "processed_image.png", { type: mimeType });
        
        // CRITICAL: Push new file to history instead of resetting
        setHistoryState({
            file: newFile,
            edits: initialEditState // Usually reset edits for a new AI generated image
        });

      } else {
        throw new Error('Không thể xử lý ảnh. Phản hồi không hợp lệ.');
      }
    } catch (error: any) {
      console.error("Lỗi khi xử lý ảnh với Gemini:", error);
      let userMessage = "Đã xảy ra lỗi khi cố gắng xử lý ảnh của bạn. Vui lòng thử lại.";
      
      const isQuotaError = 
        error.status === 429 || 
        error.message?.includes('429') || 
        error.message?.includes('quota') ||
        (error.error && error.error.code === 429) ||
        (error.error && error.error.status === 'RESOURCE_EXHAUSTED');

      if (isQuotaError) {
        userMessage = "Bạn đã sử dụng hết hạn mức AI (Quota Exceeded). Vui lòng đợi một lát và thử lại sau.";
      }

      alert(userMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveBackground = () => {
    processImageWithGemini('Remove the background completely and return the subject on a transparent background.');
  };

  const handleChangeBackground = (promptText: string) => {
    if (promptText) {
      processImageWithGemini(`Change the background to: ${promptText}`);
    }
  };

  const handleChangeFaceToAnimation = (promptText: string) => {
    if (promptText) {
      processImageWithGemini(`Change the face of the person in the image to ${promptText} style.`);
    }
  };

  const handleBeautyEnhancement = (promptText: string) => {
    if (promptText) {
      processImageWithGemini(`Retouch the person in this image: ${promptText}. Keep the rest of the image unchanged and natural.`);
    }
  };

  const handleApplyEffect = (promptText: string) => {
    if (promptText) {
      processImageWithGemini(`Apply a ${promptText} artistic style to the entire image. Maintain the original composition and subject matter.`);
    }
  };

  const handle3DTransform = (promptText: string) => {
    if (promptText) {
        processImageWithGemini(`Transform this image into a 3D style: ${promptText}. High quality, detailed 3D render.`);
    }
  };

  const handleChangeHairstyle = (promptText: string) => {
    if (promptText) {
        processImageWithGemini(`Change the hairstyle of the person in this image to: ${promptText}. IMPORTANT: Keep the face and facial features exactly the same, only change the hair. Keep the background unchanged. Realistic hair texture.`);
    }
  };

  const handleBlurBackground = (promptText: string) => {
    if (promptText) {
        processImageWithGemini(`Apply a background blur effect to the image. ${promptText}. Keep the main subject sharp and in focus. Create a depth of field effect.`);
    }
  };

  const handleEnhanceImage = (promptText: string) => {
    if (promptText) {
        processImageWithGemini(`Enhance image quality: ${promptText}. Output a high-resolution, sharp, and clear image. Fix any artifacts or noise.`);
    }
  };

  const handleChangeOutfit = (promptText: string) => {
    if (promptText) {
        processImageWithGemini(`Change the outfit/clothing of the person in this image to: ${promptText}. 
        CRITICAL INSTRUCTION: 
        1. Keep the FACE and HAIR exactly the same (do not change identity). 
        2. If the requested outfit is full-body armor or a suit (like Iron Man, Spiderman), YOU MUST COVER the hands, arms, and neck with the suit's gloves/gauntlets/material. Do not leave bare skin if the suit implies full coverage.
        3. Maintain the original pose and background.
        4. High quality, realistic texture.`);
    }
  };

  // Tool Handlers
  const handleSetActiveTool = (tool: ActiveTool) => {
      setActiveTool(tool);
  };

  const handleApplyCrop = async (croppedBlob: Blob) => {
      const newFile = new File([croppedBlob], "cropped.png", { type: "image/png" });
      
      // Push cropped version to history
      // We must reset rotation/scale since the cropped image is already transformed
      setHistoryState({
          file: newFile,
          edits: {
            ...edits,
            rotate: 0,
            scaleX: 1,
            scaleY: 1
          }
      });
      
      setActiveTool('general');
  };

  // Text Handlers
  const handleAddText = () => {
      const newLayer: TextLayer = {
          id: Date.now().toString(),
          text: 'Nhập văn bản',
          x: 50, // percentage
          y: 50, // percentage
          color: '#ffffff',
          fontSize: 40,
          fontFamily: 'Arial'
      };
      updateEdits({ textLayers: [...edits.textLayers, newLayer] });
  };

  const handleUpdateTextLayer = (id: string, changes: Partial<TextLayer>) => {
      const newLayers = edits.textLayers.map(layer => 
          layer.id === id ? { ...layer, ...changes } : layer
      );
      updateEdits({ textLayers: newLayers });
  };

  const handleDeleteTextLayer = (id: string) => {
      const newLayers = edits.textLayers.filter(layer => layer.id !== id);
      updateEdits({ textLayers: newLayers });
  };

  // Sticker Handlers
  const handleAddSticker = (svgContent: string, width: number, height: number) => {
      const newSticker: StickerLayer = {
          id: Date.now().toString(),
          svg: svgContent,
          x: 50,
          y: 50,
          width,
          height
      };
      updateEdits({ stickerLayers: [...edits.stickerLayers, newSticker] });
  };

  const handleUpdateStickerLayer = (id: string, changes: Partial<StickerLayer>) => {
      const newLayers = edits.stickerLayers.map(layer => 
          layer.id === id ? { ...layer, ...changes } : layer
      );
      updateEdits({ stickerLayers: newLayers });
  };

  const handleDeleteStickerLayer = (id: string) => {
      const newLayers = edits.stickerLayers.filter(layer => layer.id !== id);
      updateEdits({ stickerLayers: newLayers });
  };

  // Image Layer Handlers
  const handleAddImageLayer = (file: File) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      img.onload = () => {
          const aspectRatio = img.width / img.height;
          const newLayer: ImageLayer = {
              id: Date.now().toString(),
              url,
              x: 50,
              y: 50,
              width: 150 * aspectRatio,
              height: 150
          };
          updateEdits({ imageLayers: [...edits.imageLayers, newLayer] });
      };
  };

  const handleUpdateImageLayer = (id: string, changes: Partial<ImageLayer>) => {
      const newLayers = edits.imageLayers.map(layer => 
          layer.id === id ? { ...layer, ...changes } : layer
      );
      updateEdits({ imageLayers: newLayers });
  };

  const handleDeleteImageLayer = (id: string) => {
      const newLayers = edits.imageLayers.filter(layer => layer.id !== id);
      updateEdits({ imageLayers: newLayers });
  };


  const handleDownload = (format: 'png' | 'jpeg') => {
    if (!displayUrl) return;

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = displayUrl;

    image.onload = async () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const width = image.naturalWidth;
        const height = image.naturalHeight;
        
        canvas.width = width;
        canvas.height = height;

        // For JPEG, we might want a white background instead of transparent if the image has transparency
        if (format === 'jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
        }

        // 1. Apply Filters
        const totalBlur = edits.blur + (edits.denoise * 0.03);
        const filters = [
            `blur(${totalBlur}px)`,
            `brightness(${edits.brightness}%)`,
            `contrast(${edits.contrast}%)`,
            `grayscale(${edits.grayscale}%)`,
            `saturate(${edits.saturate}%)`,
            `sepia(${edits.warmth * 0.5}%)`
        ];

        if (edits.sharpen > 0) {
           filters.push(`url(#sharpen-filter)`);
        }

        ctx.filter = filters.join(' ');

        // 2. Draw Image with Transforms
        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.rotate(edits.rotate * Math.PI / 180);
        ctx.scale(edits.scaleX, edits.scaleY);
        ctx.translate(-width / 2, -height / 2);
        
        ctx.drawImage(image, 0, 0);
        ctx.restore();

        // 3. Draw Layers (Images, Stickers, Text) within the same transform context
        ctx.save();
        ctx.filter = 'none';
        ctx.translate(width / 2, height / 2);
        ctx.rotate(edits.rotate * Math.PI / 180);
        ctx.scale(edits.scaleX, edits.scaleY);
        ctx.translate(-width / 2, -height / 2);
        
        const scaleFactor = Math.max(width, height) / 800; 

        // Draw Image Layers (Overlays)
        for (const imgLayer of edits.imageLayers) {
            const x = (imgLayer.x / 100) * width;
            const y = (imgLayer.y / 100) * height;
            const drawWidth = imgLayer.width * scaleFactor;
            const drawHeight = imgLayer.height * scaleFactor;

            const overlayImg = new Image();
            overlayImg.src = imgLayer.url;
            await new Promise<void>((resolve) => {
                overlayImg.onload = () => resolve();
                overlayImg.onerror = () => resolve();
            });
            ctx.drawImage(overlayImg, x - drawWidth/2, y - drawHeight/2, drawWidth, drawHeight);
        }

        // Draw Stickers
        for (const sticker of edits.stickerLayers) {
             const x = (sticker.x / 100) * width;
             const y = (sticker.y / 100) * height;
             const drawWidth = sticker.width * scaleFactor;
             const drawHeight = sticker.height * scaleFactor;

             const img = new Image();
             img.src = `data:image/svg+xml;base64,${btoa(sticker.svg)}`;
             await new Promise<void>((resolve) => {
                 img.onload = () => resolve();
                 img.onerror = () => resolve();
             });
             ctx.drawImage(img, x - drawWidth/2, y - drawHeight/2, drawWidth, drawHeight);
        }

        // Draw Text
        edits.textLayers.forEach(layer => {
            const x = (layer.x / 100) * width;
            const y = (layer.y / 100) * height;
            
            const finalFontSize = layer.fontSize * scaleFactor;

            // Use the selected font family
            ctx.font = `bold ${finalFontSize}px "${layer.fontFamily}", Arial`;
            ctx.fillStyle = layer.color;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(layer.text, x, y);
            
            ctx.strokeStyle = 'black';
            ctx.lineWidth = finalFontSize / 20;
            ctx.strokeText(layer.text, x, y);
        });
        ctx.restore();

        const link = document.createElement('a');
        
        const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
        const ext = format === 'jpeg' ? 'jpg' : 'png';
        const quality = format === 'jpeg' ? 0.9 : 1.0;

        link.download = `edited-image.${ext}`;
        link.href = canvas.toDataURL(mimeType, quality);
        link.click();
    };
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-purple-500 selection:text-white ${isDarkMode ? 'bg-[#121212] text-gray-200' : 'bg-gray-50 text-gray-800'}`}>
      {isLoading && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center z-[60] text-white">
          <svg className="animate-spin -ml-1 mr-3 h-12 w-12 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-6 text-xl font-light tracking-wider">{loadingMessage}</p>
        </div>
      )}

      {!originalImage ? (
        <ImageUploader onImageUpload={handleImageUpload} isDarkMode={isDarkMode} />
      ) : (
        // Ensure displayUrl is ready
        displayUrl ? (
          <Editor
            displayUrl={displayUrl}
            edits={edits}
            updateEdits={updateEdits}
            handleUndo={handleUndo}
            handleRedo={handleRedo}
            canUndo={canUndo}
            canRedo={canRedo}
            handleDownload={handleDownload}
            handleResetAll={handleReset}
            handleNewImage={handleNewImage}
            handleRemoveBackground={handleRemoveBackground}
            handleChangeBackground={handleChangeBackground}
            handleChangeFaceToAnimation={handleChangeFaceToAnimation}
            handleBeautyEnhancement={handleBeautyEnhancement}
            handleApplyEffect={handleApplyEffect}
            handle3DTransform={handle3DTransform}
            handleChangeHairstyle={handleChangeHairstyle}
            handleBlurBackground={handleBlurBackground}
            handleEnhanceImage={handleEnhanceImage}
            handleChangeOutfit={handleChangeOutfit}
            activeTool={activeTool}
            setActiveTool={handleSetActiveTool}
            handleApplyCrop={handleApplyCrop}
            handleAddText={handleAddText}
            handleUpdateTextLayer={handleUpdateTextLayer}
            handleDeleteTextLayer={handleDeleteTextLayer}
            handleAddSticker={handleAddSticker}
            handleUpdateStickerLayer={handleUpdateStickerLayer}
            handleDeleteStickerLayer={handleDeleteStickerLayer}
            handleAddImageLayer={handleAddImageLayer}
            handleUpdateImageLayer={handleUpdateImageLayer}
            handleDeleteImageLayer={handleDeleteImageLayer}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : (
          <div className="flex items-center justify-center h-screen">
            <p className="text-gray-500 animate-pulse">Đang tải ảnh...</p>
          </div>
        )
      )}
    </div>
  );
};

export default App;
