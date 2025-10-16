import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ControlPanel } from './components/ControlPanel';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Gallery } from './components/Gallery';
import type { GeneratedImage, ControlSettings } from './types';
import { generateImages as editImage } from './services/geminiService'; // Renamed for clarity

const App: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<File | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [editedImages, setEditedImages] = useState<GeneratedImage[]>([]);
  const [settings, setSettings] = useState<ControlSettings>({
    prompt: '',
    consentGiven: false,
    numberOfImages: 1,
  });

  const handleImageUpload = (file: File) => {
    setSourceImage(file);
    setSourceImageUrl(URL.createObjectURL(file));
    setEditedImages([]);
    setError(null);
  };
  
  const performEdit = useCallback(async (generationSettings: ControlSettings) => {
    if (!sourceImage) {
      setError('Vui lòng tải lên một ảnh trước khi chỉnh sửa.');
      return;
    }
    if (!generationSettings.consentGiven) {
      setError('Bạn phải đồng ý với điều khoản sử dụng để tiếp tục.');
      return;
    }
    if (!generationSettings.prompt.trim()) {
        setError('Vui lòng nhập yêu cầu chỉnh sửa vào ô prompt.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImages([]);

    try {
      const results = await editImage(sourceImage, generationSettings);
      if (results.length > 0) {
        setEditedImages(results);
      } else {
        throw new Error("Không thể tạo ảnh đã chỉnh sửa. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không mong muốn khi chỉnh sửa ảnh.');
    } finally {
      setIsLoading(false);
    }
  }, [sourceImage]);

  const handleGenerate = useCallback(async () => {
    await performEdit(settings);
  }, [settings, performEdit]);

  const handleQuickGenerate = useCallback(async (prompt: string) => {
    const newSettings = { ...settings, prompt };
    setSettings(newSettings);
    await performEdit(newSettings);
  }, [settings, performEdit]);

  const handleReset = () => {
    if (!isLoading) {
      setEditedImages([]);
    }
  };

  const ResultPlaceholder: React.FC = () => (
     <div className="flex flex-col items-center justify-center h-full bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700 p-8 min-h-[60vh]">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <p className="text-xl font-semibold mt-4 text-gray-300">Ảnh đã sửa sẽ xuất hiện ở đây</p>
        <p className="text-gray-400 mt-2 text-center">Sử dụng bảng điều khiển để áp dụng chỉnh sửa.</p>
    </div>
  );

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-8 space-y-6">
              <ImageUploader onImageUpload={handleImageUpload} sourceImageUrl={sourceImageUrl} />
              <ControlPanel 
                settings={settings} 
                setSettings={setSettings} 
                onGenerate={handleGenerate} 
                onQuickGenerate={handleQuickGenerate}
                onReset={handleReset}
                isDisabled={isLoading || !sourceImage} 
                canReset={editedImages.length > 0 && !isLoading}
              />
            </div>
          </aside>
          
          <section className="lg:col-span-8 xl:col-span-9">
            {error && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6" role="alert">
                <strong className="font-bold">Lỗi: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}
            
            {/* Edited Images Section */}
             <div className="space-y-3">
                <h2 className="text-2xl font-bold text-center text-gray-300">Kết Quả Chỉnh Sửa</h2>
                <div className="relative">
                     {isLoading && (
                        <div className="absolute inset-0 bg-gray-800/80 backdrop-blur-sm flex flex-col items-center justify-center z-10 rounded-lg min-h-[60vh]">
                            <LoadingSpinner />
                            <p className="text-xl font-semibold mt-4 text-gray-300">Đang tạo {settings.numberOfImages} ảnh...</p>
                            <p className="text-gray-400 mt-2">Việc này có thể mất một chút thời gian.</p>
                        </div>
                    )}
                    {!isLoading && editedImages.length > 0 ? (
                         <Gallery images={editedImages} />
                    ) : !isLoading && (
                       <ResultPlaceholder />
                    )}
                </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;