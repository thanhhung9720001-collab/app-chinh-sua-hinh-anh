
import React, { useRef, useEffect, useState, WheelEvent, MouseEvent, ChangeEvent } from 'react';
import { EditState, TextLayer, StickerLayer, ImageLayer } from '../types';
import { CheckIcon, CloseIcon, TrashIcon } from './icons';
import { ActiveTool } from '../App';

interface ImagePreviewProps {
  src: string;
  edits: EditState;
  activeTool: ActiveTool;
  onApplyCrop?: (blob: Blob) => void;
  onCancelCrop?: () => void;
  onUpdateTextLayer?: (id: string, changes: Partial<TextLayer>) => void;
  onDeleteTextLayer?: (id: string) => void;
  setActiveTool?: (tool: ActiveTool) => void;
  onUpdateStickerLayer?: (id: string, changes: Partial<StickerLayer>) => void;
  onDeleteStickerLayer?: (id: string) => void;
  onUpdateImageLayer?: (id: string, changes: Partial<ImageLayer>) => void;
  onDeleteImageLayer?: (id: string) => void;
  isDarkMode: boolean;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ src, edits, activeTool, onApplyCrop, onCancelCrop, onUpdateTextLayer, onDeleteTextLayer, setActiveTool, onUpdateStickerLayer, onDeleteStickerLayer, onUpdateImageLayer, onDeleteImageLayer, isDarkMode }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<any>(null);
  const trashRef = useRef<HTMLDivElement>(null);

  const [viewTransform, setViewTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  
  // Selection State
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [selectedImageLayerId, setSelectedImageLayerId] = useState<string | null>(null);

  // Dragging State
  const [draggingItem, setDraggingItem] = useState<{ id: string, type: 'text' | 'sticker' | 'image' } | null>(null);
  const [isOverTrash, setIsOverTrash] = useState(false);

  // Resizing State
  const [resizingItem, setResizingItem] = useState<{ 
      id: string, 
      type: 'sticker' | 'image',
      startX: number, 
      startY: number, 
      startWidth: number, 
      startHeight: number 
  } | null>(null);

  // State to track which text ID is currently being typed into
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  // Ref to track previous length to detect new additions
  const prevTextLayersLen = useRef(edits.textLayers.length);

  // Aspect Ratio State for UI feedback
  const [aspectRatio, setAspectRatio] = useState<number>(NaN);

  const isCropping = activeTool === 'crop';
  const isTextMode = activeTool === 'text';

  // Reset view when source changes
  useEffect(() => {
    setViewTransform({ scale: 1, x: 0, y: 0 });
  }, [src]);

  // --- Auto-focus new text layers ---
  useEffect(() => {
      if (edits.textLayers.length > prevTextLayersLen.current) {
          // A new layer was added! Set it to edit mode immediately
          const lastLayer = edits.textLayers[edits.textLayers.length - 1];
          setEditingTextId(lastLayer.id);
          setSelectedTextId(lastLayer.id);
      }
      prevTextLayersLen.current = edits.textLayers.length;
  }, [edits.textLayers]);

  // --- Cropper Logic ---
  useEffect(() => {
    if (isCropping && imageRef.current) {
        const Cropper = (window as any).Cropper;
        if (!Cropper) return;

        cropperRef.current = new Cropper(imageRef.current, {
            dragMode: 'move',
            viewMode: 1,
            autoCrop: true,
            autoCropArea: 0.8,
            movable: true,
            zoomable: true,
            rotatable: true,
            scalable: true,
            checkOrientation: false, // Disable auto-rotation based on Exif
            aspectRatio: NaN, // Explicitly set to Free
            toggleDragModeOnDblclick: false,
            ready() {
                if (this.cropper) {
                    this.cropper.rotateTo(edits.rotate);
                }
            }
        });
        setAspectRatio(NaN);
    }

    return () => {
        if (cropperRef.current) {
            cropperRef.current.destroy();
            cropperRef.current = null;
        }
    };
  }, [isCropping, src]);

  const handleSetCropAspectRatio = (ratio: number) => {
      if (cropperRef.current) {
          cropperRef.current.setAspectRatio(ratio);
          setAspectRatio(ratio);
      }
  };

  const handleConfirmCrop = () => {
      if (cropperRef.current && onApplyCrop) {
          const canvas = cropperRef.current.getCroppedCanvas();
          if (canvas) {
              canvas.toBlob((blob: Blob | null) => {
                  if (blob) onApplyCrop(blob);
              }, 'image/png');
          }
      }
  };

  // --- Panning & Zooming Logic ---
  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (isCropping) return;
    e.preventDefault();
    const scaleAmount = -e.deltaY * 0.001;
    setViewTransform(prev => ({
      ...prev,
      scale: Math.min(Math.max(0.1, prev.scale + scaleAmount), 10),
    }));
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (isCropping || editingTextId || resizingItem) return; // Don't pan if busy
    
    // If clicking on items, don't pan
    if (draggingItem) return;

    // Clicking on empty space deselects everything
    setSelectedStickerId(null);
    setSelectedTextId(null);
    setSelectedImageLayerId(null);
    setEditingTextId(null);

    setIsPanning(true);
    setStartPos({ x: e.clientX - viewTransform.x, y: e.clientY - viewTransform.y });
  };
  
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isCropping) return;

    // Handle Resizing
    if (resizingItem) {
        const deltaX = (e.clientX - resizingItem.startX) / viewTransform.scale;
        const deltaY = (e.clientY - resizingItem.startY) / viewTransform.scale;

        const newWidth = Math.max(20, resizingItem.startWidth + (deltaX * 2));
        const newHeight = Math.max(20, resizingItem.startHeight + (deltaY * 2));

        if (resizingItem.type === 'sticker' && onUpdateStickerLayer) {
            onUpdateStickerLayer(resizingItem.id, {
                width: newWidth,
                height: newHeight
            });
        } else if (resizingItem.type === 'image' && onUpdateImageLayer) {
            onUpdateImageLayer(resizingItem.id, {
                width: newWidth,
                height: newHeight
            });
        }
        return;
    }
    
    // Handle Item Dragging
    if (draggingItem && imageRef.current) {
        // Trash detection
        if (trashRef.current) {
            const trashRect = trashRef.current.getBoundingClientRect();
            const isOver = (
                e.clientX >= trashRect.left &&
                e.clientX <= trashRect.right &&
                e.clientY >= trashRect.top &&
                e.clientY <= trashRect.bottom
            );
            setIsOverTrash(isOver);
        }

        const rect = imageRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        if (draggingItem.type === 'text' && onUpdateTextLayer) {
            onUpdateTextLayer(draggingItem.id, { x, y });
        } else if (draggingItem.type === 'sticker' && onUpdateStickerLayer) {
            onUpdateStickerLayer(draggingItem.id, { x, y });
        } else if (draggingItem.type === 'image' && onUpdateImageLayer) {
            onUpdateImageLayer(draggingItem.id, { x, y });
        }
        return;
    }

    // Handle Panning
    if (isPanning) {
      setViewTransform(prev => ({
        ...prev,
        x: e.clientX - startPos.x,
        y: e.clientY - startPos.y
      }));
    }
  };

  const handleMouseUp = () => {
    // Check if we dropped an item on the trash
    if (draggingItem && isOverTrash) {
        if (draggingItem.type === 'sticker' && onDeleteStickerLayer) {
            onDeleteStickerLayer(draggingItem.id);
            setSelectedStickerId(null);
        } else if (draggingItem.type === 'text' && onDeleteTextLayer) {
            onDeleteTextLayer(draggingItem.id);
            setEditingTextId(null);
            setSelectedTextId(null);
        } else if (draggingItem.type === 'image' && onDeleteImageLayer) {
            onDeleteImageLayer(draggingItem.id);
            setSelectedImageLayerId(null);
        }
    }

    setIsPanning(false);
    setDraggingItem(null);
    setResizingItem(null);
    setIsOverTrash(false);
  };

  // --- Text Handlers ---
  const handleTextMouseDown = (e: MouseEvent<HTMLDivElement | HTMLTextAreaElement>, id: string) => {
      e.stopPropagation(); // Prevent panning start

      // If we are already editing this text, don't trigger drag
      if (editingTextId === id) return;

      if (!isTextMode) {
          if (setActiveTool) setActiveTool('text');
      }
      
      setDraggingItem({ id, type: 'text' });
      setSelectedTextId(id);
      setSelectedStickerId(null);
      setSelectedImageLayerId(null);
  };

  const handleTextDoubleClick = (id: string) => {
      setEditingTextId(id);
      setDraggingItem(null); // Stop dragging if we enter edit mode
  };

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>, id: string) => {
      if (onUpdateTextLayer) {
          onUpdateTextLayer(id, { text: e.target.value });
      }
  };

  const handleTextBlur = () => {
      setEditingTextId(null);
  };

  // --- Sticker Handlers ---
  const handleStickerMouseDown = (e: MouseEvent<HTMLImageElement>, id: string) => {
      e.stopPropagation();
      setDraggingItem({ id, type: 'sticker' });
      setSelectedStickerId(id);
      setSelectedTextId(null);
      setSelectedImageLayerId(null);
      setEditingTextId(null);
  };

  // --- Image Layer Handlers ---
  const handleImageLayerMouseDown = (e: MouseEvent<HTMLImageElement>, id: string) => {
      e.stopPropagation();
      setDraggingItem({ id, type: 'image' });
      setSelectedImageLayerId(id);
      setSelectedStickerId(null);
      setSelectedTextId(null);
      setEditingTextId(null);
  };


  const handleResizeMouseDown = (e: MouseEvent<HTMLDivElement>, id: string, type: 'sticker' | 'image', w: number, h: number) => {
      e.stopPropagation();
      setResizingItem({
          id,
          type,
          startX: e.clientX,
          startY: e.clientY,
          startWidth: w,
          startHeight: h
      });
  };

  // Calculate Filters
  const sharpenAmount = edits.sharpen / 100;
  const k = sharpenAmount;
  const center = 1 + 4 * k;
  const neg = -k;
  const sharpenMatrix = `0 ${neg} 0 ${neg} ${center} ${neg} 0 ${neg} 0`;
  
  const totalBlur = edits.blur + (edits.denoise * 0.03);

  const transformStyle: React.CSSProperties = {
    // When cropping, disable transform but enable full width/height to center
    transform: !isCropping ? `rotate(${edits.rotate}deg) scaleX(${edits.scaleX}) scaleY(${edits.scaleY})` : undefined,
    transition: !isCropping ? 'transform 0.2s ease-out' : undefined,
    transformOrigin: 'center center',
    display: isCropping ? 'flex' : 'inline-block',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    width: isCropping ? '100%' : undefined,
    height: isCropping ? '100%' : undefined,
  };

  const imageFilterStyle: React.CSSProperties = {
    filter: `
      blur(${totalBlur}px) 
      brightness(${edits.brightness}%) 
      contrast(${edits.contrast}%) 
      grayscale(${edits.grayscale}%) 
      saturate(${edits.saturate}%)
      sepia(${edits.warmth * 0.5}%)
      ${edits.sharpen > 0 ? 'url(#sharpen-filter)' : ''}
    `,
    maxWidth: '100%',
    // Limit height when cropping to ensure controls are visible (100vh - header - bottom bar)
    maxHeight: isCropping ? 'calc(100vh - 220px)' : '100%',
    objectFit: 'contain',
    display: 'block',
    pointerEvents: 'none', // Let clicks pass through image to container
  };

  const containerStyle: React.CSSProperties = {
    transform: !isCropping ? `scale(${viewTransform.scale}) translateX(${viewTransform.x}px) translateY(${viewTransform.y}px)` : undefined,
    cursor: isCropping ? 'default' : (draggingItem || resizingItem ? 'grabbing' : (isPanning ? 'grabbing' : 'grab')),
    transition: (isPanning || draggingItem || resizingItem) ? 'none' : 'transform 0.1s ease-out',
    position: 'relative',
    width: '100%',
    height: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  };

  return (
    <div
      className={`w-full h-full flex items-center justify-center overflow-hidden relative ${isDarkMode ? 'bg-[#000000]' : 'bg-[#E5E5E5] border border-gray-300 rounded-lg'}`}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <filter id="sharpen-filter">
            <feConvolveMatrix order="3" kernelMatrix={sharpenMatrix} preserveAlpha="true" />
          </filter>
        </defs>
      </svg>

      {/* Viewport Container (Pan/Zoom) */}
      <div style={containerStyle}>
          
          {/* Transform Container (Rotate/Flip) - Holds Image & Text */}
          <div style={transformStyle} className="relative shadow-2xl">
            <img
                ref={imageRef}
                src={src}
                alt="Preview"
                style={imageFilterStyle}
                className="select-none"
            />

             {/* Image Layers Overlay (Overlays the main image but under text/stickers usually, or same level) */}
             {!isCropping && edits.imageLayers.map(layer => {
                const isSelected = selectedImageLayerId === layer.id;
                return (
                    <div
                        key={layer.id}
                        style={{
                            position: 'absolute',
                            left: `${layer.x}%`,
                            top: `${layer.y}%`,
                            transform: 'translate(-50%, -50%)',
                            width: `${layer.width}px`,
                            height: `${layer.height}px`,
                            zIndex: 15, // Below stickers (20)
                        }}
                    >
                        <img 
                            src={layer.url}
                            alt="overlay"
                            onMouseDown={(e) => handleImageLayerMouseDown(e, layer.id)}
                            style={{
                                width: '100%',
                                height: '100%',
                                cursor: 'move',
                                border: (draggingItem?.id === layer.id || isSelected) ? '2px dashed #A855F7' : '1px dashed transparent',
                                opacity: (draggingItem?.id === layer.id && isOverTrash) ? 0.5 : 1,
                                transition: 'opacity 0.2s',
                                pointerEvents: 'auto',
                                objectFit: 'contain'
                            }}
                            draggable={false}
                        />
                         {/* Resize Handle */}
                         {isSelected && (
                            <div
                                onMouseDown={(e) => handleResizeMouseDown(e, layer.id, 'image', layer.width, layer.height)}
                                className="absolute -bottom-2 -right-2 w-5 h-5 bg-[#1E1E1E] border-2 border-purple-500 rounded-full cursor-nwse-resize z-30 shadow-sm hover:scale-110 transition-transform"
                            />
                        )}
                    </div>
                )
             })}


            {/* Sticker Layers Overlay */}
            {!isCropping && edits.stickerLayers.map(layer => {
                const isSelected = selectedStickerId === layer.id;
                return (
                    <div
                        key={layer.id}
                        style={{
                            position: 'absolute',
                            left: `${layer.x}%`,
                            top: `${layer.y}%`,
                            transform: 'translate(-50%, -50%)',
                            width: `${layer.width}px`,
                            height: `${layer.height}px`,
                            zIndex: 20,
                        }}
                    >
                        <img 
                            src={`data:image/svg+xml;base64,${btoa(layer.svg)}`}
                            alt="sticker"
                            onMouseDown={(e) => handleStickerMouseDown(e, layer.id)}
                            style={{
                                width: '100%',
                                height: '100%',
                                cursor: 'move',
                                border: (draggingItem?.id === layer.id || isSelected) ? '1px dashed #A855F7' : '1px dashed transparent',
                                opacity: (draggingItem?.id === layer.id && isOverTrash) ? 0.5 : 1,
                                transition: 'opacity 0.2s',
                                pointerEvents: 'auto'
                            }}
                            draggable={false}
                        />
                        
                        {/* Resize Handle */}
                        {isSelected && (
                            <div
                                onMouseDown={(e) => handleResizeMouseDown(e, layer.id, 'sticker', layer.width, layer.height)}
                                className="absolute -bottom-2 -right-2 w-5 h-5 bg-[#1E1E1E] border-2 border-purple-500 rounded-full cursor-nwse-resize z-30 shadow-sm hover:scale-110 transition-transform"
                            />
                        )}
                    </div>
                );
            })}

            {/* Text Layers Overlay */}
            {!isCropping && edits.textLayers.map(layer => {
                const isEditing = editingTextId === layer.id;
                const isDraggingThis = draggingItem?.id === layer.id && draggingItem?.type === 'text';
                const isSelected = selectedTextId === layer.id;
                
                const commonStyle: React.CSSProperties = {
                    position: 'absolute',
                    left: `${layer.x}%`,
                    top: `${layer.y}%`,
                    transform: 'translate(-50%, -50%)',
                    color: layer.color,
                    fontSize: `${layer.fontSize}px`,
                    fontFamily: layer.fontFamily || 'Arial', // Use selected font
                    fontWeight: 'bold',
                    textAlign: 'center',
                    lineHeight: 1.2,
                };

                if (isEditing) {
                    return (
                        <textarea
                            key={layer.id}
                            autoFocus
                            value={layer.text}
                            onChange={(e) => handleTextChange(e, layer.id)}
                            onBlur={handleTextBlur}
                            onMouseDown={(e) => e.stopPropagation()} // Allow interaction with textarea
                            onFocus={(e) => e.target.select()} // Auto-select all text for easy replacement
                            style={{
                                ...commonStyle,
                                background: 'transparent',
                                border: '1px dashed rgba(255,255,255,0.5)',
                                outline: 'none',
                                resize: 'none',
                                overflow: 'hidden',
                                whiteSpace: 'pre',
                                minWidth: '100px',
                                width: `${Math.max(100, layer.text.length * layer.fontSize * 0.6)}px`,
                                height: `${layer.fontSize * 1.5}px`,
                                zIndex: 50
                            }}
                        />
                    );
                }

                return (
                    <div
                        key={layer.id}
                        onMouseDown={(e) => handleTextMouseDown(e, layer.id)}
                        onDoubleClick={() => handleTextDoubleClick(layer.id)}
                        style={{
                            ...commonStyle,
                            cursor: 'move',
                            userSelect: 'none',
                            textShadow: '0px 0px 2px rgba(0,0,0,0.5), 0px 0px 4px rgba(0,0,0,0.3)',
                            whiteSpace: 'nowrap',
                            border: (isSelected || isDraggingThis) ? '1px dashed rgba(255, 255, 255, 0.8)' : 'none',
                            padding: '4px',
                            zIndex: 10,
                            opacity: (isDraggingThis && isOverTrash) ? 0.5 : 1,
                            transition: 'opacity 0.2s',
                        }}
                    >
                        {layer.text}
                    </div>
                );
            })}
          </div>
      </div>

      {/* Crop Actions Overlay */}
      {isCropping && (
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center z-50 gap-3 w-full px-4 pointer-events-auto">
               {/* Aspect Ratio Controls */}
              <div className="flex bg-[#1E1E1E]/90 backdrop-blur-md rounded-full p-1 shadow-2xl border border-[#333] overflow-x-auto max-w-full scrollbar-hide">
                  <button 
                    onClick={() => handleSetCropAspectRatio(NaN)} 
                    className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${isNaN(aspectRatio) ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-[#333] hover:text-white'}`}
                  >
                    Tự do
                  </button>
                  <button 
                    onClick={() => handleSetCropAspectRatio(1)} 
                    className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${aspectRatio === 1 ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-[#333] hover:text-white'}`}
                  >
                    1:1
                  </button>
                  <button 
                    onClick={() => handleSetCropAspectRatio(4/3)} 
                    className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${aspectRatio === 4/3 ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-[#333] hover:text-white'}`}
                  >
                    4:3
                  </button>
                  <button 
                    onClick={() => handleSetCropAspectRatio(16/9)} 
                    className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${aspectRatio === 16/9 ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-[#333] hover:text-white'}`}
                  >
                    16:9
                  </button>
              </div>

              <div className="flex space-x-4">
                  <button 
                    onClick={onCancelCrop}
                    className="flex items-center px-5 py-2 bg-[#1E1E1E] text-red-400 rounded-full shadow-lg hover:bg-[#2C2C2C] transition-transform hover:scale-105 border border-[#333] font-medium text-sm"
                  >
                      <CloseIcon className="w-4 h-4 mr-2" />
                      Hủy
                  </button>
                  <button 
                    onClick={handleConfirmCrop}
                    className="flex items-center px-6 py-2 bg-purple-600 text-white rounded-full shadow-lg shadow-purple-900/40 hover:bg-purple-700 transition-transform hover:scale-105 font-medium text-sm"
                  >
                      <CheckIcon className="w-4 h-4 mr-2" />
                      Áp dụng
                  </button>
              </div>
          </div>
      )}

      {/* Trash Can Drop Zone */}
      {(draggingItem?.type === 'sticker' || draggingItem?.type === 'text' || draggingItem?.type === 'image') && (
          <div 
            ref={trashRef}
            className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 flex flex-col items-center justify-center
                ${isOverTrash ? 'scale-125' : 'scale-100 opacity-80'}`}
          >
              <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl border-2 transition-colors
                  ${isOverTrash ? 'bg-red-600 border-red-400 text-white' : 'bg-[#1E1E1E] border-[#333] text-gray-400'}`}>
                  <TrashIcon className="w-8 h-8" />
              </div>
              <span className={`mt-2 text-xs font-bold px-3 py-1 rounded-full shadow-sm
                   ${isOverTrash ? 'bg-red-600 text-white' : 'bg-[#1E1E1E] text-gray-400 border border-[#333]'}`}>
                  Kéo vào đây để xóa
              </span>
          </div>
      )}
    </div>
  );
};

export default ImagePreview;
