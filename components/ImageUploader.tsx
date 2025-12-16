
import React, { useRef, useState, DragEvent } from 'react';
import { UploadIcon, EditIcon } from './icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  isDarkMode?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, isDarkMode = true }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };
  
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        if (e.dataTransfer.files[0].type.startsWith('image/')) {
            onImageUpload(e.dataTransfer.files[0]);
        } else {
            alert('Vui lòng chỉ tải lên tệp hình ảnh.');
        }
    }
  };

  const howItWorksSteps = [
    {
      icon: <UploadIcon className="w-8 h-8 text-purple-400 mb-3" />,
      title: '1. Tải ảnh lên',
      description: 'Kéo thả hoặc chọn tệp ảnh từ máy tính của bạn.'
    },
    {
      icon: <EditIcon className="w-8 h-8 text-purple-400 mb-3" />,
      title: '2. Chỉnh sửa',
      description: 'Sử dụng các công cụ để điều chỉnh độ sáng, tương phản, và nhiều hơn nữa.'
    },
    {
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-purple-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
      title: '3. Lưu và chia sẻ',
      description: 'Lưu lại tác phẩm của bạn với chất lượng cao.'
    }
  ];

  const handleStepClick = (index: number) => {
    if (index === 0) {
      handleButtonClick();
    } else {
      alert('Vui lòng tải ảnh lên trước để sử dụng tính năng này.');
    }
  };

  const containerClass = isDarkMode ? 'bg-[#121212]' : 'bg-gray-50';
  const dropZoneClass = isDarkMode 
      ? (isDragging ? 'border-purple-500 bg-[#2a2a2a]' : 'border-[#333] hover:border-gray-500') 
      : (isDragging ? 'border-purple-500 bg-purple-50' : 'border-gray-300 bg-white hover:border-gray-400');
  
  const dropZoneStyle = isDarkMode 
      ? {background: 'linear-gradient(145deg, rgba(30,30,30,0.6), rgba(20,20,20,0.6))', backdropFilter: 'blur(10px)'}
      : {};

  const headingClass = isDarkMode ? 'text-gray-100' : 'text-gray-800';
  const subTextClass = isDarkMode ? 'text-gray-400' : 'text-gray-600';
  const cardClass = isDarkMode ? 'bg-[#1E1E1E] border-[#333] hover:shadow-purple-900/10' : 'bg-white border-gray-200 hover:shadow-lg';

  return (
    <div className={`flex flex-col items-center justify-center min-h-screen p-8 text-center transition-colors duration-300 ${containerClass}`}>
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full max-w-2xl p-10 md:p-16 border-2 border-dashed rounded-3xl transition-all duration-300 shadow-2xl ${dropZoneClass}`}
        style={dropZoneStyle}
      >
        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-inner ring-1 ${isDarkMode ? 'bg-[#333] ring-white/5' : 'bg-purple-50 ring-purple-100'}`}>
           <UploadIcon className="w-10 h-10 text-purple-400" />
        </div>
        <h1 className={`text-3xl font-bold mb-2 ${headingClass}`}>Studio Chỉnh Sửa Ảnh</h1>
        <p className={`mb-8 ${subTextClass}`}>Kéo ảnh vào đây để bắt đầu sáng tạo</p>
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        <button onClick={handleButtonClick} className="px-10 py-3 bg-purple-600 text-white font-semibold rounded-full shadow-lg shadow-purple-900/30 hover:bg-purple-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-900/50">
          Chọn từ máy tính
        </button>
      </div>
      
      <div className="mt-20 w-full max-w-5xl">
        <div className="grid md:grid-cols-3 gap-6">
          {howItWorksSteps.map((step, index) => (
            <div 
              key={index}
              onClick={() => handleStepClick(index)}
              className={`${cardClass} p-8 rounded-2xl shadow-lg hover:border-purple-500/30 transition-all duration-300 flex flex-col items-center group ${index === 0 ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
            >
              <div className="transform group-hover:scale-110 transition-transform duration-300">
                {step.icon}
              </div>
              <h3 className={`text-lg font-semibold mb-2 ${headingClass}`}>{step.title}</h3>
              <p className={`text-sm ${subTextClass}`}>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;
