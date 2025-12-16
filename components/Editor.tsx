
import React from 'react';
import Header from './Header';
import ImagePreview from './ImagePreview';
import Sidebar from './Sidebar';
import { EditState, TextLayer, StickerLayer, ImageLayer } from '../types';
import { ActiveTool } from '../App';

interface EditorProps {
  displayUrl: string;
  edits: EditState;
  updateEdits: (changes: Partial<EditState>) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  handleDownload: (format: 'png' | 'jpeg') => void;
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
  activeTool: ActiveTool;
  setActiveTool: (tool: ActiveTool) => void;
  handleApplyCrop: (blob: Blob) => void;
  handleAddText: () => void;
  handleUpdateTextLayer: (id: string, changes: Partial<TextLayer>) => void;
  handleDeleteTextLayer: (id: string) => void;
  handleAddSticker: (svg: string, width: number, height: number) => void;
  handleUpdateStickerLayer: (id: string, changes: Partial<StickerLayer>) => void;
  handleDeleteStickerLayer: (id: string) => void;
  handleAddImageLayer: (file: File) => void;
  handleUpdateImageLayer: (id: string, changes: Partial<ImageLayer>) => void;
  handleDeleteImageLayer: (id: string) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Editor: React.FC<EditorProps> = (props) => {
  return (
    <div className={`flex flex-col h-screen ${props.isDarkMode ? 'bg-[#121212]' : 'bg-gray-100'}`}>
      <Header
        edits={props.edits}
        updateEdits={props.updateEdits}
        handleUndo={props.handleUndo}
        handleRedo={props.handleRedo}
        canUndo={props.canUndo}
        canRedo={props.canRedo}
        handleDownload={props.handleDownload}
        handleNewImage={props.handleNewImage}
        handleAddImageLayer={props.handleAddImageLayer}
        isDarkMode={props.isDarkMode}
        toggleTheme={props.toggleTheme}
      />
      <main className="flex-grow flex overflow-hidden">
        <div className={`flex-grow flex items-center justify-center p-4 lg:p-8 ${props.isDarkMode ? 'bg-[#09090b]' : 'bg-gray-200'}`}>
          <ImagePreview
            src={props.displayUrl}
            edits={props.edits}
            activeTool={props.activeTool}
            onApplyCrop={props.handleApplyCrop}
            onCancelCrop={() => props.setActiveTool('general')}
            onUpdateTextLayer={props.handleUpdateTextLayer}
            onDeleteTextLayer={props.handleDeleteTextLayer}
            setActiveTool={props.setActiveTool}
            onUpdateStickerLayer={props.handleUpdateStickerLayer}
            onDeleteStickerLayer={props.handleDeleteStickerLayer}
            onUpdateImageLayer={props.handleUpdateImageLayer}
            onDeleteImageLayer={props.handleDeleteImageLayer}
            isDarkMode={props.isDarkMode}
          />
        </div>
        <Sidebar
          updateEdits={props.updateEdits}
          edits={props.edits}
          handleResetAll={props.handleResetAll}
          handleNewImage={props.handleNewImage}
          handleRemoveBackground={props.handleRemoveBackground}
          handleChangeBackground={props.handleChangeBackground}
          handleChangeFaceToAnimation={props.handleChangeFaceToAnimation}
          handleBeautyEnhancement={props.handleBeautyEnhancement}
          handleApplyEffect={props.handleApplyEffect}
          handle3DTransform={props.handle3DTransform}
          handleChangeHairstyle={props.handleChangeHairstyle}
          handleBlurBackground={props.handleBlurBackground}
          handleEnhanceImage={props.handleEnhanceImage}
          handleChangeOutfit={props.handleChangeOutfit}
          handleUndo={props.handleUndo}
          handleRedo={props.handleRedo}
          canUndo={props.canUndo}
          canRedo={props.canRedo}
          activeTool={props.activeTool}
          setActiveTool={props.setActiveTool}
          handleAddText={props.handleAddText}
          handleUpdateTextLayer={props.handleUpdateTextLayer}
          handleDeleteTextLayer={props.handleDeleteTextLayer}
          handleAddSticker={props.handleAddSticker}
          isDarkMode={props.isDarkMode}
        />
      </main>
    </div>
  );
};

export default Editor;
