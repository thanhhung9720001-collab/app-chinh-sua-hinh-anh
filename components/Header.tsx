
import React, { useState, useRef, useEffect } from 'react';
import { UndoIcon, RedoIcon, EditIcon, AddPhotoIcon, SunIcon, MoonIcon } from './icons';
import { EditState } from '../types';

interface HeaderProps {
  edits: EditState;
  updateEdits: (changes: Partial<EditState>) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  handleDownload: (format: 'png' | 'jpeg') => void;
  handleNewImage: () => void;
  handleAddImageLayer: (file: File) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ edits, updateEdits, handleUndo, handleRedo, canUndo, canRedo, handleDownload, handleNewImage, handleAddImageLayer, isDarkMode, toggleTheme }) => {
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowSaveMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSaveClick = (format: 'png' | 'jpeg') => {
      handleDownload(format);
      setShowSaveMenu(false);
  };

  const onAddImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleAddImageLayer(e.target.files[0]);
      // Reset input so same file can be added again if needed
      e.target.value = '';
    }
  };

  const themeClass = isDarkMode 
    ? "bg-[#1E1E1E] border-[#333] text-gray-100" 
    : "bg-white border-gray-200 text-gray-800";
  
  const buttonClass = isDarkMode
    ? "text-gray-400 hover:bg-[#333] hover:text-white"
    : "text-gray-500 hover:bg-gray-100 hover:text-gray-900";

  const actionButtonClass = isDarkMode
    ? "bg-[#2C2C2C] border-[#444] text-gray-300 hover:text-white hover:bg-[#3A3A3A]"
    : "bg-white border-gray-300 text-gray-700 hover:text-black hover:bg-gray-50";

  return (
    <header className={`${themeClass} border-b px-6 py-3 flex items-center justify-between shadow-sm flex-shrink-0 relative z-50 transition-colors duration-300`}>
      <div className="flex items-center">
        <div className="flex items-center text-xl font-bold">
          <div className="p-1.5 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg mr-2 shadow-lg shadow-purple-900/20">
             <EditIcon className="w-5 h-5 text-white" />
          </div>
          <span>Editor <span className="font-light text-purple-500 text-sm ml-1">Pro</span></span>
        </div>
        <div className={`ml-8 flex items-center space-x-2 border-l ${isDarkMode ? 'border-[#333]' : 'border-gray-200'} pl-6`}>
            <button onClick={handleUndo} disabled={!canUndo} className={`p-2 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors ${buttonClass}`}>
              <UndoIcon className="w-5 h-5" />
            </button>
            <button onClick={handleRedo} disabled={!canRedo} className={`p-2 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors ${buttonClass}`}>
              <RedoIcon className="w-5 h-5" />
            </button>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <button 
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${buttonClass}`}
            title={isDarkMode ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
        >
            {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
        </button>

        <button onClick={handleNewImage} className={`px-4 py-2 text-xs font-medium border rounded-lg focus:outline-none transition-all ${actionButtonClass}`}>
            Mới
        </button>
        
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
        />
        <button onClick={onAddImageClick} className={`px-4 py-2 text-xs font-medium border rounded-lg focus:outline-none transition-all flex items-center ${actionButtonClass}`}>
            <AddPhotoIcon className="w-4 h-4 mr-2" />
            Thêm ảnh
        </button>

        <div className="relative" ref={menuRef}>
            <button 
                onClick={() => setShowSaveMenu(!showSaveMenu)}
                className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 border border-purple-500/30 rounded-lg shadow-lg shadow-purple-900/30 hover:shadow-purple-600/20 hover:from-purple-500 hover:to-indigo-500 focus:outline-none flex items-center transition-all"
            >
                Xuất ảnh
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-2 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {showSaveMenu && (
                <div className={`absolute right-0 mt-2 w-48 rounded-xl shadow-2xl border overflow-hidden animate-fade-in-up transform origin-top-right z-[60] ${isDarkMode ? 'bg-[#1E1E1E] border-[#333]' : 'bg-white border-gray-200'}`}>
                    <div className="py-1">
                        <button 
                            onClick={() => handleSaveClick('png')}
                            className={`w-full text-left px-4 py-3 text-sm flex items-center transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-[#2C2C2C] hover:text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                        >
                            <span className="font-bold mr-2">PNG</span> 
                            <span className="text-xs text-gray-500">Chất lượng cao</span>
                        </button>
                        <div className={`h-px mx-2 ${isDarkMode ? 'bg-[#333]' : 'bg-gray-200'}`}></div>
                        <button 
                            onClick={() => handleSaveClick('jpeg')}
                            className={`w-full text-left px-4 py-3 text-sm flex items-center transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-[#2C2C2C] hover:text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                        >
                            <span className="font-bold mr-2">JPG</span>
                            <span className="text-xs text-gray-500">File nhẹ</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;
