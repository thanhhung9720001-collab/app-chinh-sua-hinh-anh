
import React, { useState } from 'react';
import {
  UndoIcon, RedoIcon, EraserIcon, BackgroundIcon, GrayscaleIcon, FlipIcon, RotateLeftIcon, RotateRightIcon, ResetIcon, FaceIcon, SparklesIcon, CropIcon, EffectsIcon, TextIcon, StickerIcon, CubeIcon, HairIcon, BlurIcon, HdIcon, ShirtIcon
} from './icons';
import { EditState, TextLayer } from '../types';
import { ActiveTool } from '../App';

interface SidebarProps {
  edits: EditState;
  updateEdits: (changes: Partial<EditState>) => void;
  handleResetAll: () => void;
  handleNewImage: () => void;
  handleRemoveBackground: () => void;
  handleChangeBackground: (prompt: string) => void;
  handleChangeFaceToAnimation: (prompt: string) => void;
  handleBeautyEnhancement: (prompt: string) => void;
  handleApplyEffect: (prompt: string) => void;
  handle3DTransform: (prompt: string) => void;
  handleChangeHairstyle: (prompt: string) => void;
  handleBlurBackground: (prompt: string) => void;
  handleEnhanceImage: (prompt: string) => void;
  handleChangeOutfit: (prompt: string) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  activeTool: ActiveTool;
  setActiveTool: (tool: ActiveTool) => void;
  handleAddText: () => void;
  handleUpdateTextLayer: (id: string, changes: Partial<TextLayer>) => void;
  handleDeleteTextLayer: (id: string) => void;
  handleAddSticker: (svg: string, width: number, height: number) => void;
  isDarkMode: boolean;
}

// === STATIC DATA ===

const fontOptions = [
    { name: 'Cơ bản (Arial)', value: 'Arial' },
    { name: 'Roboto (Hiện đại)', value: 'Roboto' },
    { name: 'Mềm mại (Script)', value: 'Dancing Script' },
    { name: 'Bay bổng (Vibes)', value: 'Great Vibes' },
    { name: 'Đậm đà (Pacifico)', value: 'Pacifico' },
    { name: 'Cổ điển (Playfair)', value: 'Playfair Display' },
    { name: 'Viết tay (Patrick)', value: 'Patrick Hand' },
];

const presets = [
  { name: 'Van Gogh', prompt: 'Change background to a starry night style painting by Van Gogh', color: 'from-blue-900 to-yellow-700' },
  { name: 'Bãi biển', prompt: 'Change background to a beautiful sunny beach with white sand and blue ocean', color: 'from-cyan-800 to-blue-900' },
  { name: 'Đà Lạt', prompt: 'Change background to Da Lat city Vietnam scenic view with pine trees and lake in fog', color: 'from-green-900 to-teal-800' },
];

const facePresets = [
  { name: '3D Hoạt hình', prompt: '3D Pixar style animated character', color: 'from-blue-800 to-purple-900' },
  { name: 'Anime', prompt: 'Japanese anime style character', color: 'from-pink-800 to-red-900' },
  { name: 'Truyện tranh', prompt: 'American comic book style', color: 'from-yellow-800 to-orange-900' },
];

const beautyPresets = [
  { name: 'Làm sáng da', prompt: 'Make the skin brighter, smoother and remove blemishes, natural look', color: 'from-rose-900 to-pink-900' },
  { name: 'Mắt to', prompt: 'Slightly enlarge the eyes to make them look more attractive and awake', color: 'from-blue-900 to-purple-900' },
  { name: 'Môi đỏ', prompt: 'Make the lips slightly redder and fuller, lipstick effect', color: 'from-red-900 to-pink-900' },
];

const effectPresets = [
  { name: 'RGB/Glitch', prompt: 'Apply an RGB glitch effect, digital distortion, color separation, modern aesthetic', color: 'from-pink-900 to-cyan-900' },
  { name: 'Sơn dầu', prompt: 'Oil painting style, thick brushstrokes, artistic, textured canvas', color: 'from-yellow-900 to-red-900' },
  { name: 'Shimmer', prompt: 'Shimmer effect, sparkling particles, glowing lights, magical and ethereal atmosphere', color: 'from-yellow-800 to-amber-900' },
  { name: 'Synergy', prompt: 'Synergy art style, glowing energy lines, futuristic geometric patterns connecting elements', color: 'from-blue-990 to-purple-900' },
  { name: 'Doodle Mosaic', prompt: 'Doodle mosaic art style, intricate composition made of small colorful hand-drawn sketches and tiles', color: 'from-green-900 to-blue-900' },
  { name: 'Smoke Portrait', prompt: 'Artistic smoke portrait effect, subject forming from or dissolving into elegant smoke swirls, dramatic lighting', color: 'from-gray-800 to-gray-950' },
  { name: 'Poster Cartoon', prompt: 'Poster cartoon style, bold black outlines, flat vibrant colors, pop art poster aesthetic', color: 'from-red-900 to-yellow-900' },
  { name: 'Genuine Cartoon', prompt: 'High quality genuine cartoon look, smooth shading, expressive, detailed character design style', color: 'from-orange-900 to-pink-900' },
];

const threeDPresets = [
    { name: 'Đất nặn (Clay)', prompt: 'Transform entire image into Stop-motion claymation style, cute plasticine texture, fingerprints, soft lighting, rounded edges', color: 'from-orange-800 to-yellow-800' },
    { name: 'Isometric', prompt: '3D isometric view miniature world, diorama style, clean vector look, orthographic projection, toy-like', color: 'from-blue-800 to-indigo-900' },
    { name: 'Low Poly', prompt: 'Low poly 3D art style, composed of triangular mesh, sharp facets, geometric shapes, minimal details, flat shading', color: 'from-green-800 to-emerald-900' },
    { name: 'Thủy tinh', prompt: 'Transform subject into 3D glass material, translucent, refraction, glossy, crystal clear, subsurface scattering', color: 'from-cyan-800 to-blue-900' },
    { name: 'Giấy gấp (Origami)', prompt: '3D origami paper craft style, visible folded paper creases, paper texture, layered paper art', color: 'from-pink-800 to-rose-900' },
    { name: 'Voxel (Minecraft)', prompt: 'Transform this image into a stunning, high-resolution 3D Voxel Art masterpiece. The subject should be constructed from thousands of tiny, glossy, distinct 3D cubes (voxels), resembling high-end LEGO art or professional MagicaVoxel rendering. Detailed texture, sharp edges, realistic lighting, global illumination. Not a simple low-res pixelation, but a complex 3D structure made of cubes.', color: 'from-purple-800 to-violet-900' },
];

const hairPresets = [
    { name: 'Layer Nam', prompt: 'Trendy men\'s layered haircut, textured and natural look, stylish', color: 'from-cyan-800 to-blue-900' },
    { name: 'Side Part Xoăn', prompt: 'Men\'s side part hairstyle with loose curly fringe (comma hair), Korean style, romantic look', color: 'from-indigo-800 to-purple-900' },
    { name: 'Sport', prompt: 'Men\'s Sport hairstyle, short sides, spiked/textured top, energetic and clean cut', color: 'from-emerald-800 to-teal-900' },
    { name: 'Undercut Hàn', prompt: 'Korean style Undercut (Two-block) for men, disconnected sides, long top, modern K-pop look', color: 'from-rose-800 to-orange-900' },
    { name: 'Ivy League', prompt: 'Classic Ivy League haircut for men, short back and sides, longer crew cut length on top, preppy style', color: 'from-blue-900 to-indigo-900' },
    { name: 'Mohican', prompt: 'Men\'s Mohican hairstyle (modern Faux Hawk), skin fade sides, textured crest on top, edgy look', color: 'from-slate-700 to-zinc-900' },
];

const blurPresets = [
    { name: 'Làm mờ nhẹ', prompt: 'Slightly blur the background to separate subject, soft bokeh', color: 'from-slate-700 to-slate-800' },
    { name: 'DSLR Chuyên Nghiệp', prompt: 'High quality DSLR portrait mode background blur, shallow depth of field, creamy bokeh', color: 'from-blue-800 to-blue-900' },
    { name: 'Mờ Chuyển Động', prompt: 'Motion blur effect on the background, as if the subject is moving fast', color: 'from-indigo-800 to-violet-900' },
    { name: 'Bokeh Đốm Sáng', prompt: 'Background blur with prominent round light bokeh circles, dreamy night atmosphere', color: 'from-purple-800 to-pink-900' },
];

const enhancePresets = [
  { name: 'HD Rõ nét', prompt: 'Upscale this image to high definition, improve sharpness, clarity and lighting', color: 'from-blue-800 to-cyan-800' },
  { name: 'Phục hồi ảnh cũ', prompt: 'Restore this old photo, remove scratches, denoise, sharpen faces and fix color fading', color: 'from-amber-800 to-orange-900' },
  { name: 'Khử nhiễu', prompt: 'Denoise this image, smooth out grain while keeping details sharp', color: 'from-teal-800 to-green-900' },
  { name: 'Siêu phân giải 4K', prompt: 'Enhance image to 4K quality, ultra-sharp details, vibrant colors, professional photography look', color: 'from-violet-800 to-fuchsia-900' },
];

const outfitPresets = [
  { name: 'Iron Man', prompt: 'Iron Man armor suit, red and gold metallic, high tech, glowing arc reactor', color: 'from-red-800 to-yellow-800' },
  { name: 'Spider-Man', prompt: 'Spider-Man superhero suit, red and blue spandex with web pattern', color: 'from-red-800 to-blue-900' },
  { name: 'Batman', prompt: 'Batman dark knight armor suit, black and grey tactical gear, cape', color: 'from-gray-800 to-black' },
  { name: 'Vest Lịch Lãm', prompt: 'Formal business suit, navy blue blazer, white shirt, tie, professional look', color: 'from-slate-700 to-slate-900' },
  { name: 'Áo Dài VN', prompt: 'Traditional Vietnamese Ao Dai dress, elegant silk, cultural pattern', color: 'from-pink-800 to-rose-900' },
  { name: 'Cyberpunk', prompt: 'Futuristic cyberpunk street fashion, neon glowing accents, techwear jacket', color: 'from-purple-900 to-cyan-800' },
];

const colorFilters = [
  { name: 'Nguyên bản', edits: { brightness: 100, contrast: 100, saturate: 100, warmth: 0, sharpen: 0, denoise: 0 } },
  { name: 'Rực rỡ', edits: { brightness: 105, contrast: 110, saturate: 108, warmth: 0, sharpen: 15, denoise: 4 } },
  { name: 'Mát rực rỡ', edits: { brightness: 105, contrast: 105, saturate: 85, warmth: 8, sharpen: 15, denoise: 4 } },
  { name: 'Kịch tính', edits: { brightness: 105, contrast: 137, saturate: 115, warmth: 0, sharpen: 20, denoise: 0 } },
  { name: 'Mát kịch tính', edits: { brightness: 100, contrast: 137, saturate: 95, warmth: 15, sharpen: 20, denoise: 0 } },
];

// === STICKER ASSETS ===
const getClockSticker = () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="80" viewBox="0 0 200 80">
      <rect x="5" y="5" width="190" height="70" rx="15" fill="rgba(0,0,0,0.6)" stroke="white" stroke-width="3"/>
      <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="45" font-weight="bold">${timeString}</text>
    </svg>`;
};

const stickerCollections = [
    {
        id: 'heart',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ef4444" stroke="white" stroke-width="1"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" /></svg>`,
        name: 'Tim',
        w: 100, h: 100
    },
    {
        id: 'like',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" stroke="white" stroke-width="1"><path d="M7.493 18.75c-.425 0-.82-.236-.975-.632A7.48 7.48 0 016 15.375c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75 2.25 2.25 0 012.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23H7.494zM4.5 19.162A6.003 6.003 0 0112 15c.662 0 1.217-.469 1.366-1.113a4.502 4.502 0 00-2.331-5.194 4.498 4.498 0 00-2.666-.84V6a4.5 4.5 0 00-4.5 4.5v4.162c0 1.56.834 3 2.131 3.802z" fill-rule="evenodd" /></svg>`,
        name: 'Like',
        w: 100, h: 100
    },
    {
        id: 'star',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#eab308" stroke="white" stroke-width="1"><path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" /></svg>`,
        name: 'Sao',
        w: 100, h: 100
    },
    {
        id: 'smile',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fcd34d" stroke="#854d0e" stroke-width="1.5"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="#854d0e" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="9" r="1.5" fill="#854d0e"/><circle cx="15" cy="9" r="1.5" fill="#854d0e"/></svg>`,
        name: 'Cười',
        w: 100, h: 100
    },
    {
        id: 'fire',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#f97316" stroke="white" stroke-width="1"><path fill-rule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177 7.547 7.547 0 01-1.705-1.715.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clip-rule="evenodd" /></svg>`,
        name: 'Lửa',
        w: 90, h: 100
    },
    {
        id: 'glasses',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black" stroke="white" stroke-width="1"><path d="M2.25 9.75l.75 5.25c.15.9.9 1.5 1.8 1.5h3.6c.9 0 1.65-.6 1.8-1.5l.75-5.25H2.25zm9.75 0h9.75l-.75 5.25c-.15.9-.9 1.5-1.8 1.5h-3.6c-.9 0-1.65-.6-1.8-1.5l-.75-5.25H12zm-1.5 0h3v-1.5a1.5 1.5 0 00-3 0v1.5z" /></svg>`,
        name: 'Kính',
        w: 140, h: 60
    },
    {
        id: 'clock',
        isDynamic: true,
        name: 'Giờ',
        w: 200, h: 80
    }
];

// === COMPONENTS ===

// Button for the main grid (AI tools, etc)
const IconButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; className?: string; disabled?: boolean; isDarkMode: boolean }> = ({ icon, label, onClick, className = '', disabled = false, isDarkMode }) => (
  <button 
    onClick={onClick} 
    disabled={disabled}
    className={`flex flex-col items-center justify-center space-y-2 p-3 rounded-xl shadow-sm transition-all duration-200 w-full aspect-square border hover:border-purple-500/50 group ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${isDarkMode ? 'bg-[#252525] hover:bg-[#333] border-[#333]' : 'bg-white hover:bg-gray-50 border-gray-200 hover:shadow-md'} ${className}`}
  >
    <div className={`transition-colors group-hover:scale-110 transform duration-200 ${isDarkMode ? 'text-gray-400 group-hover:text-purple-400' : 'text-gray-500 group-hover:text-purple-600'}`}>
        {icon}
    </div>
    <span className={`text-[10px] text-center font-medium leading-tight ${isDarkMode ? 'text-gray-400 group-hover:text-gray-200' : 'text-gray-600 group-hover:text-gray-900'}`}>{label}</span>
  </button>
);

// New Button for the vertical strip
const StripButton: React.FC<{ icon: React.ReactNode; tooltip: string; onClick: () => void; disabled?: boolean; active?: boolean; isDarkMode: boolean }> = ({ icon, tooltip, onClick, disabled = false, active = false, isDarkMode }) => (
  <div className="group relative flex items-center justify-center w-full">
    <button 
        onClick={onClick}
        disabled={disabled}
        className={`p-3 rounded-xl transition-all duration-200 w-10 h-10 flex items-center justify-center ${
            active 
                ? (isDarkMode ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' : 'bg-purple-100 text-purple-600 border border-purple-200')
                : (isDarkMode ? 'text-gray-500 hover:bg-[#2C2C2C] hover:text-gray-300' : 'text-gray-400 hover:bg-white hover:text-gray-700 hover:shadow-sm')
        } ${disabled ? 'opacity-30 cursor-not-allowed' : ''}`}
    >
        {icon}
    </button>
    {/* Tooltip */}
    <span className={`absolute left-full ml-4 px-3 py-1.5 text-xs rounded-md border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl ${isDarkMode ? 'bg-[#2C2C2C] text-white border-[#444]' : 'bg-white text-gray-800 border-gray-200'}`}>
        {tooltip}
    </span>
  </div>
);

const Slider: React.FC<{ label: string; value: number; min: number; max: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; displayValue: number | string; isDarkMode: boolean }> = ({ label, value, min, max, onChange, displayValue, isDarkMode }) => (
    <div className="w-full">
        <div className="flex justify-between items-center mb-2">
            <label className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{label}</label>
            <span className={`text-[10px] font-mono text-purple-500 px-1.5 py-0.5 rounded border ${isDarkMode ? 'bg-purple-900/20 border-purple-500/20' : 'bg-purple-50 border-purple-200'}`}>{displayValue}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={onChange}
            className={`w-full h-1 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400 ${isDarkMode ? 'bg-[#333]' : 'bg-gray-300'}`}
        />
    </div>
);

// Modal Helper
const RenderModal = ({
    title, 
    isOpen, 
    setIsOpen, 
    presetsData,
    handler,
    customPromptVal,
    setCustomPromptVal,
    isDarkMode
}: {
    title: string,
    isOpen: boolean,
    setIsOpen: (b: boolean) => void,
    presetsData: { name: string, prompt: string, color: string }[],
    handler: (p: string) => void,
    customPromptVal: string,
    setCustomPromptVal: (s: string) => void,
    isDarkMode: boolean
}) => {
    if (!isOpen) return null;

    const handlePresetClick = (prompt: string) => {
        handler(prompt);
        setIsOpen(false);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-md animate-fade-in">
            <div className={`${isDarkMode ? 'bg-[#1E1E1E] border-[#333]' : 'bg-white border-gray-200'} rounded-2xl shadow-2xl p-6 w-96 border relative transform transition-all scale-100`}>
                <button 
                    onClick={() => setIsOpen(false)} 
                    className={`absolute top-4 right-4 p-1 rounded-full transition-colors ${isDarkMode ? 'text-gray-500 hover:text-white hover:bg-[#333]' : 'text-gray-400 hover:text-gray-800 hover:bg-gray-100'}`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                
                <h3 className={`text-lg font-bold mb-1 ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>{title}</h3>
                <p className={`text-xs mb-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>Chọn một phong cách hoặc nhập mô tả</p>

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    <div className="grid grid-cols-2 gap-3">
                        {presetsData.map((preset, idx) => (
                            <button
                                key={idx}
                                onClick={() => handlePresetClick(preset.prompt)}
                                className={`p-4 rounded-xl text-sm font-bold transition-all hover:scale-105 active:scale-95 bg-gradient-to-br ${preset.color} text-white shadow-lg border border-white/5 flex flex-col items-center justify-center text-center min-h-[80px]`}
                            >
                                {preset.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className={`mt-6 pt-4 border-t ${isDarkMode ? 'border-[#333]' : 'border-gray-200'}`}>
                    <label className={`text-[10px] font-bold uppercase mb-2 block ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Tùy chỉnh</label>
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={customPromptVal}
                            onChange={(e) => setCustomPromptVal(e.target.value)}
                            placeholder="Mô tả ý tưởng..."
                            className={`flex-1 px-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all ${isDarkMode ? 'bg-[#121212] border-[#333] text-gray-200 placeholder-gray-600' : 'bg-gray-50 border-gray-300 text-gray-800 placeholder-gray-400'}`}
                        />
                        <button
                            onClick={() => handlePresetClick(customPromptVal)}
                            disabled={!customPromptVal.trim()}
                            className="px-4 py-2 bg-purple-600 text-white font-medium rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-900/20 transition-all"
                        >
                            Tạo
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Specific Modal for Stickers
const RenderStickerModal = ({
    isOpen,
    setIsOpen,
    onSelectSticker,
    isDarkMode
}: {
    isOpen: boolean,
    setIsOpen: (b: boolean) => void,
    onSelectSticker: (svg: string, w: number, h: number) => void,
    isDarkMode: boolean
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-md animate-fade-in">
            <div className={`${isDarkMode ? 'bg-[#1E1E1E] border-[#333]' : 'bg-white border-gray-200'} rounded-2xl shadow-2xl p-6 w-96 border relative transform transition-all scale-100`}>
                <button 
                    onClick={() => setIsOpen(false)} 
                    className={`absolute top-4 right-4 p-1 rounded-full transition-colors ${isDarkMode ? 'text-gray-500 hover:text-white hover:bg-[#333]' : 'text-gray-400 hover:text-gray-800 hover:bg-gray-100'}`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                
                <h3 className={`text-lg font-bold mb-1 ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>Thêm Nhãn Dán</h3>
                <p className="text-xs text-gray-500 mb-5">Chọn nhãn dán để trang trí ảnh</p>

                <div className="grid grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {stickerCollections.map((sticker) => (
                        <button
                            key={sticker.id}
                            onClick={() => {
                                if (sticker.isDynamic) {
                                    onSelectSticker(getClockSticker(), sticker.w, sticker.h);
                                } else if (sticker.svg) {
                                    onSelectSticker(sticker.svg, sticker.w, sticker.h);
                                }
                                setIsOpen(false);
                            }}
                            className={`aspect-square border rounded-xl flex flex-col items-center justify-center p-2 transition-all group ${isDarkMode ? 'bg-[#252525] hover:bg-[#333] border-[#333] hover:border-purple-500/50' : 'bg-gray-50 hover:bg-white border-gray-200 hover:border-purple-400 hover:shadow-md'}`}
                        >
                             {sticker.isDynamic ? (
                                <div className="text-white font-bold text-sm border border-white rounded px-2 py-1 bg-black/40">
                                    12:00
                                </div>
                            ) : (
                                <img 
                                    src={`data:image/svg+xml;base64,${btoa(sticker.svg || '')}`} 
                                    className="w-10 h-10 object-contain group-hover:scale-110 transition-transform" 
                                    alt={sticker.name}
                                />
                            )}
                            <span className={`text-[10px] mt-2 ${isDarkMode ? 'text-gray-400 group-hover:text-gray-200' : 'text-gray-500 group-hover:text-gray-900'}`}>{sticker.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const Sidebar: React.FC<SidebarProps> = ({ edits, updateEdits, handleResetAll, handleNewImage, handleRemoveBackground, handleChangeBackground, handleChangeFaceToAnimation, handleBeautyEnhancement, handleApplyEffect, handle3DTransform, handleChangeHairstyle, handleBlurBackground, handleEnhanceImage, handleChangeOutfit, handleUndo, handleRedo, canUndo, canRedo, activeTool, setActiveTool, handleAddText, handleUpdateTextLayer, handleDeleteTextLayer, handleAddSticker, isDarkMode }) => {
  const [showBgModal, setShowBgModal] = useState(false);
  const [showFaceModal, setShowFaceModal] = useState(false);
  const [showBeautyModal, setShowBeautyModal] = useState(false);
  const [showEffectModal, setShowEffectModal] = useState(false);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const [show3DModal, setShow3DModal] = useState(false);
  const [showHairModal, setShowHairModal] = useState(false);
  const [showBlurModal, setShowBlurModal] = useState(false);
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [showOutfitModal, setShowOutfitModal] = useState(false);

  const [customPrompt, setCustomPrompt] = useState('');
  const [customFacePrompt, setCustomFacePrompt] = useState('');
  const [customBeautyPrompt, setCustomBeautyPrompt] = useState('');
  const [customEffectPrompt, setCustomEffectPrompt] = useState('');
  const [custom3DPrompt, setCustom3DPrompt] = useState('');
  const [customHairPrompt, setCustomHairPrompt] = useState('');
  const [customBlurPrompt, setCustomBlurPrompt] = useState('');
  const [customEnhancePrompt, setCustomEnhancePrompt] = useState('');
  const [customOutfitPrompt, setCustomOutfitPrompt] = useState('');

  const handleGrayscale = () => updateEdits({ grayscale: edits.grayscale === 0 ? 100 : 0 });
  const handleFlip = () => updateEdits({ scaleX: edits.scaleX * -1 });
  const handleRotateLeft = () => updateEdits({ rotate: (edits.rotate - 90) % 360 });
  const handleRotateRight = () => updateEdits({ rotate: (edits.rotate + 90) % 360 });

  const handleApplyFilter = (edits: Partial<EditState>) => {
      updateEdits(edits);
  };

  const sidebarClass = isDarkMode 
      ? "bg-[#1E1E1E] border-[#333]" 
      : "bg-white border-gray-200";
  
  const stripClass = isDarkMode
      ? "bg-[#161616] border-[#333]"
      : "bg-gray-50 border-gray-200";

  const headerTextClass = isDarkMode ? "text-gray-100" : "text-gray-800";
  const subTextClass = "text-gray-500";

  return (
    <aside className={`w-80 border-l flex flex-shrink-0 z-40 shadow-xl transition-colors duration-300 ${sidebarClass}`}>
      {/* Left Strip: Tools & Actions */}
      <div className={`w-16 flex flex-col items-center py-6 border-r space-y-4 ${stripClass}`}>
        <StripButton 
            icon={<CropIcon className="w-5 h-5" />} 
            tooltip="Cắt ảnh" 
            onClick={() => setActiveTool('crop')} 
            active={activeTool === 'crop'}
            isDarkMode={isDarkMode}
        />
        <StripButton 
            icon={<TextIcon className="w-5 h-5" />} 
            tooltip="Văn bản" 
            onClick={() => {
                setActiveTool('text');
            }} 
            active={activeTool === 'text'}
            isDarkMode={isDarkMode}
        />
        <StripButton 
            icon={<StickerIcon className="w-5 h-5" />} 
            tooltip="Nhãn dán" 
            onClick={() => setShowStickerModal(true)} 
            isDarkMode={isDarkMode}
        />
        <RenderStickerModal 
            isOpen={showStickerModal} 
            setIsOpen={setShowStickerModal} 
            onSelectSticker={handleAddSticker}
            isDarkMode={isDarkMode}
        />
        
        <div className={`w-8 h-px my-2 ${isDarkMode ? 'bg-[#333]' : 'bg-gray-300'}`}></div>

        <StripButton icon={<UndoIcon className="w-5 h-5" />} tooltip="Hoàn tác" onClick={handleUndo} disabled={!canUndo} isDarkMode={isDarkMode} />
        <StripButton icon={<RedoIcon className="w-5 h-5" />} tooltip="Làm lại" onClick={handleRedo} disabled={!canRedo} isDarkMode={isDarkMode} />
        <StripButton icon={<ResetIcon className="w-5 h-5" />} tooltip="Đặt lại" onClick={handleResetAll} isDarkMode={isDarkMode} />
      </div>

      {/* Main Panel: Settings */}
      <div className={`flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar relative ${isDarkMode ? 'bg-[#1E1E1E]' : 'bg-white'}`}>
        
        {activeTool === 'text' ? (
            // Text Tool Panel
            <div className="p-5">
                 <div className="flex items-center mb-6">
                    <div className={`p-2 rounded-lg mr-3 text-purple-500 border ${isDarkMode ? 'bg-[#2C2C2C] border-[#333]' : 'bg-purple-50 border-purple-100'}`}>
                        <TextIcon className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className={`font-bold ${headerTextClass}`}>Công cụ Văn bản</h3>
                        <p className={`text-xs ${subTextClass}`}>Thêm chữ và kéo thả trên hình</p>
                    </div>
                </div>

                <button 
                    onClick={handleAddText}
                    className={`w-full py-3 border rounded-xl font-medium shadow-lg transition-all mb-6 flex items-center justify-center group ${isDarkMode ? 'bg-[#2C2C2C] border-[#444] text-white hover:bg-[#353535]' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                    <span className="text-xl mr-2 text-purple-500 group-hover:scale-110 transition-transform">+</span> Thêm văn bản mới
                </button>

                {edits.textLayers.length > 0 ? (
                    <div className="space-y-4">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Layers</h4>
                        {edits.textLayers.map((layer, index) => (
                            <div key={layer.id} className={`p-4 rounded-xl border group hover:border-purple-500/30 transition-colors ${isDarkMode ? 'bg-[#121212] border-[#333]' : 'bg-gray-50 border-gray-200'}`}>
                                <div className="flex justify-between items-start mb-3">
                                    <span className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Lớp {index + 1}</span>
                                    <button onClick={() => handleDeleteTextLayer(layer.id)} className="text-red-400/70 hover:text-red-500 p-1">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                                <input 
                                    type="text" 
                                    value={layer.text} 
                                    onChange={(e) => handleUpdateTextLayer(layer.id, { text: e.target.value })}
                                    className={`w-full mb-3 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-purple-500 focus:border-purple-500 focus:outline-none ${isDarkMode ? 'bg-[#252525] border-[#333] text-gray-200 placeholder-gray-600' : 'bg-white border-gray-300 text-gray-800 placeholder-gray-400'}`}
                                />
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    <div className="relative h-10 w-full">
                                        <input 
                                            type="color" 
                                            value={layer.color}
                                            onChange={(e) => handleUpdateTextLayer(layer.id, { color: e.target.value })}
                                            className="absolute inset-0 w-full h-full rounded-lg cursor-pointer border p-0 opacity-0 z-10" 
                                        />
                                        <div className={`w-full h-full rounded-lg border flex items-center justify-center ${isDarkMode ? 'border-[#333]' : 'border-gray-300'}`} style={{ backgroundColor: layer.color }}>
                                            <span className="text-[10px] font-mono bg-black/50 px-1 rounded text-white mix-blend-difference">{layer.color}</span>
                                        </div>
                                    </div>
                                    <select
                                        value={layer.fontFamily || 'Arial'}
                                        onChange={(e) => handleUpdateTextLayer(layer.id, { fontFamily: e.target.value })}
                                        className={`w-full h-10 rounded-lg border text-xs px-2 focus:outline-none ${isDarkMode ? 'border-[#333] bg-[#252525] text-gray-300' : 'border-gray-300 bg-white text-gray-800'}`}
                                    >
                                        {fontOptions.map(font => (
                                            <option key={font.value} value={font.value}>{font.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <span className="text-[10px] text-gray-500 w-6">Size</span>
                                    <input 
                                        type="range" 
                                        min="10" 
                                        max="200" 
                                        value={layer.fontSize} 
                                        onChange={(e) => handleUpdateTextLayer(layer.id, { fontSize: Number(e.target.value) })}
                                        className={`flex-1 h-1 rounded-lg appearance-none cursor-pointer accent-purple-500 ${isDarkMode ? 'bg-[#333]' : 'bg-gray-300'}`}
                                    />
                                    <span className="text-[10px] text-gray-500 w-6 text-right">{layer.fontSize}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={`text-center py-10 border-2 border-dashed rounded-xl ${isDarkMode ? 'border-[#333] bg-[#181818]' : 'border-gray-200 bg-gray-50'}`}>
                        <p className="text-gray-500 text-xs">Chưa có lớp văn bản</p>
                    </div>
                )}
            </div>
        ) : (
            // Standard Edit Panel
            <div className="p-5 space-y-8 pb-20">
                {/* Adjustments Section */}
                <div className="space-y-4">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-4">Điều chỉnh thủ công</h3>
                    <Slider label="Làm mờ" value={edits.blur} min={0} max={20} onChange={(e) => updateEdits({ blur: Number(e.target.value) })} displayValue={edits.blur} isDarkMode={isDarkMode} />
                    <Slider label="Độ sáng" value={edits.brightness} min={0} max={200} onChange={(e) => updateEdits({ brightness: Number(e.target.value) })} displayValue={edits.brightness} isDarkMode={isDarkMode} />
                    <Slider label="Độ tương phản" value={edits.contrast} min={0} max={200} onChange={(e) => updateEdits({ contrast: Number(e.target.value) })} displayValue={edits.contrast} isDarkMode={isDarkMode} />
                    <Slider label="Độ bão hòa" value={edits.saturate} min={0} max={200} onChange={(e) => updateEdits({ saturate: Number(e.target.value) })} displayValue={edits.saturate} isDarkMode={isDarkMode} />
                    <Slider label="Độ ấm" value={edits.warmth} min={0} max={100} onChange={(e) => updateEdits({ warmth: Number(e.target.value) })} displayValue={edits.warmth} isDarkMode={isDarkMode} />
                    <Slider label="Độ nét" value={edits.sharpen} min={0} max={100} onChange={(e) => updateEdits({ sharpen: Number(e.target.value) })} displayValue={edits.sharpen} isDarkMode={isDarkMode} />
                    <Slider label="Khử nhiễu" value={edits.denoise} min={0} max={100} onChange={(e) => updateEdits({ denoise: Number(e.target.value) })} displayValue={edits.denoise} isDarkMode={isDarkMode} />
                </div>

                {/* Color Filters */}
                <div>
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Bộ lọc màu</h3>
                    <div className="flex flex-wrap gap-2">
                        {colorFilters.map((filter) => (
                            <button
                                key={filter.name}
                                onClick={() => handleApplyFilter(filter.edits)}
                                className={`px-3 py-1.5 border rounded-full text-[10px] font-medium transition-colors ${isDarkMode ? 'bg-[#252525] border-[#333] hover:bg-[#333] hover:text-purple-400 text-gray-400' : 'bg-white border-gray-200 hover:bg-gray-50 hover:text-purple-600 text-gray-600'}`}
                            >
                                {filter.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* AI Magic Grid */}
                <div>
                    <h3 className={`text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                        <SparklesIcon className="w-3 h-3 mr-1.5 text-purple-500" />
                        AI Generative Tools
                    </h3>
                    <div className="grid grid-cols-3 gap-3 relative">
                        <IconButton isDarkMode={isDarkMode} icon={<EraserIcon className="w-6 h-6" />} label="Xóa nền" onClick={handleRemoveBackground} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<BackgroundIcon className="w-6 h-6" />} label="Đổi cảnh" onClick={() => setShowBgModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Đổi Bối Cảnh" isOpen={showBgModal} setIsOpen={setShowBgModal} presetsData={presets} handler={handleChangeBackground} customPromptVal={customPrompt} setCustomPromptVal={setCustomPrompt} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<FaceIcon className="w-6 h-6" />} label="Đổi mặt" onClick={() => setShowFaceModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Biến Hóa Khuôn Mặt" isOpen={showFaceModal} setIsOpen={setShowFaceModal} presetsData={facePresets} handler={handleChangeFaceToAnimation} customPromptVal={customFacePrompt} setCustomPromptVal={setCustomFacePrompt} />

                        <IconButton isDarkMode={isDarkMode} icon={<SparklesIcon className="w-6 h-6" />} label="Làm đẹp" onClick={() => setShowBeautyModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Làm Đẹp AI" isOpen={showBeautyModal} setIsOpen={setShowBeautyModal} presetsData={beautyPresets} handler={handleBeautyEnhancement} customPromptVal={customBeautyPrompt} setCustomPromptVal={setCustomBeautyPrompt} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<EffectsIcon className="w-6 h-6" />} label="Hiệu ứng" onClick={() => setShowEffectModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Hiệu Ứng Nghệ Thuật" isOpen={showEffectModal} setIsOpen={setShowEffectModal} presetsData={effectPresets} handler={handleApplyEffect} customPromptVal={customEffectPrompt} setCustomPromptVal={setCustomEffectPrompt} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<CubeIcon className="w-6 h-6" />} label="3D Hóa" onClick={() => setShow3DModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Biến Đổi 3D" isOpen={show3DModal} setIsOpen={setShow3DModal} presetsData={threeDPresets} handler={handle3DTransform} customPromptVal={custom3DPrompt} setCustomPromptVal={setCustom3DPrompt} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<HairIcon className="w-6 h-6" />} label="Kiểu Tóc" onClick={() => setShowHairModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Thử Kiểu Tóc Mới" isOpen={showHairModal} setIsOpen={setShowHairModal} presetsData={hairPresets} handler={handleChangeHairstyle} customPromptVal={customHairPrompt} setCustomPromptVal={setCustomHairPrompt} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<BlurIcon className="w-6 h-6" />} label="Làm mờ" onClick={() => setShowBlurModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Làm mờ & Xóa Phông" isOpen={showBlurModal} setIsOpen={setShowBlurModal} presetsData={blurPresets} handler={handleBlurBackground} customPromptVal={customBlurPrompt} setCustomPromptVal={setCustomBlurPrompt} />
                        
                        <IconButton isDarkMode={isDarkMode} icon={<HdIcon className="w-6 h-6" />} label="Nét ảnh" onClick={() => setShowEnhanceModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Làm Nét & Phục Hồi" isOpen={showEnhanceModal} setIsOpen={setShowEnhanceModal} presetsData={enhancePresets} handler={handleEnhanceImage} customPromptVal={customEnhancePrompt} setCustomPromptVal={setCustomEnhancePrompt} />

                        <IconButton isDarkMode={isDarkMode} icon={<ShirtIcon className="w-6 h-6" />} label="Trang phục" onClick={() => setShowOutfitModal(true)} />
                        <RenderModal isDarkMode={isDarkMode} title="Thay Đổi Trang Phục" isOpen={showOutfitModal} setIsOpen={setShowOutfitModal} presetsData={outfitPresets} handler={handleChangeOutfit} customPromptVal={customOutfitPrompt} setCustomPromptVal={setCustomOutfitPrompt} />
                    </div>
                </div>

                 {/* Basic Transforms */}
                 <div>
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Xoay & Lật</h3>
                    <div className="flex space-x-2">
                        <button onClick={handleRotateLeft} className={`flex-1 p-2 rounded-lg border transition-colors ${isDarkMode ? 'bg-[#252525] hover:bg-[#333] border-[#333] text-gray-400 hover:text-white' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-900'}`}><RotateLeftIcon className="w-4 h-4 mx-auto" /></button>
                        <button onClick={handleRotateRight} className={`flex-1 p-2 rounded-lg border transition-colors ${isDarkMode ? 'bg-[#252525] hover:bg-[#333] border-[#333] text-gray-400 hover:text-white' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-900'}`}><RotateRightIcon className="w-4 h-4 mx-auto" /></button>
                        <button onClick={handleFlip} className={`flex-1 p-2 rounded-lg border transition-colors ${isDarkMode ? 'bg-[#252525] hover:bg-[#333] border-[#333] text-gray-400 hover:text-white' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-900'}`}><FlipIcon className="w-4 h-4 mx-auto" /></button>
                        <button onClick={handleGrayscale} className={`flex-1 p-2 rounded-lg border transition-colors ${edits.grayscale > 0 ? (isDarkMode ? 'bg-purple-900/30 text-purple-400 border-purple-500/30' : 'bg-purple-50 text-purple-600 border-purple-200') : (isDarkMode ? 'bg-[#252525] hover:bg-[#333] text-gray-400 hover:text-white border-[#333]' : 'bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-900 border-gray-200')}`}><GrayscaleIcon className="w-4 h-4 mx-auto" /></button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
