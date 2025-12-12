import React, { useState, useRef } from 'react';
import { analyzePetHealth, generatePetImage } from '../services/geminiService';
import { DiagnosisResult, PetPost } from '../types';
import { generateId } from '../services/utils';

interface ConsultModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newPost: PetPost) => void;
}

const ConsultModal: React.FC<ConsultModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('AI 正在诊断中...');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreviewUri(ev.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async () => {
    if (!description) return;

    setIsAnalyzing(true);
    setStatusMessage('AI 正在分析症状...');

    try {
      // 1. If no file, generate one
      let finalImageUri = previewUri;
      let finalFile = file;

      if (!finalFile) {
        setStatusMessage('正在根据描述生成 AI 封面图...');
        finalImageUri = await generatePetImage(description);
      }

      setStatusMessage('AI 正在生成诊断报告...');
      // 2. Call Gemini API for analysis
      const diagnosis: DiagnosisResult = await analyzePetHealth(description, finalFile || undefined);

      // Create a new post object
      const newPost: PetPost = {
        id: generateId(),
        title: diagnosis.condition || "未命名诊断",
        description: description,
        imageUri: finalImageUri || "https://placehold.co/400x400",
        videoUri: finalFile?.type.startsWith('video') ? finalImageUri || "" : undefined,
        author: "当前用户",
        avatar: "https://picsum.photos/seed/user/50/50",
        likes: 0,
        timestamp: Date.now(),
        diagnosis: diagnosis,
        tags: [diagnosis.severity, diagnosis.condition]
      };

      onSuccess(newPost);
      onClose();
      // Reset state
      setFile(null);
      setPreviewUri(null);
      setDescription('');
    } catch (error) {
      alert("AI 分析失败，请重试。" + error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop */}
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
          
          {isAnalyzing ? (
            <div className="p-12 flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500 mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900">{statusMessage}</h3>
              <p className="text-sm text-gray-500 mt-2">请耐心等待...</p>
            </div>
          ) : (
            <>
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                      发起 AI 问诊
                    </h3>
                    
                    {/* File Upload Area */}
                    <div className="mt-4">
                      <div 
                        className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer hover:border-orange-400 transition-colors ${previewUri ? 'border-solid border-none p-0' : ''}`}
                        onClick={() => !previewUri && fileInputRef.current?.click()}
                      >
                         {previewUri ? (
                           <div className="relative w-full">
                             {file?.type.startsWith('video') ? (
                               <video src={previewUri} className="w-full h-48 object-cover rounded-lg" controls />
                             ) : (
                               <img src={previewUri} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                             )}
                             <button 
                               onClick={(e) => { e.stopPropagation(); setFile(null); setPreviewUri(null); }}
                               className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full shadow-lg hover:bg-red-600"
                             >
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                               </svg>
                             </button>
                           </div>
                         ) : (
                          <div className="space-y-1 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <div className="flex text-sm text-gray-600 justify-center">
                              <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-orange-600 hover:text-orange-500 focus-within:outline-none">
                                <span>上传照片或视频</span>
                              </label>
                            </div>
                            <p className="text-xs text-gray-500">支持 PNG, JPG, MP4, MOV</p>
                          </div>
                         )}
                      </div>
                      <input 
                        id="file-upload" 
                        name="file-upload" 
                        type="file" 
                        className="sr-only" 
                        ref={fileInputRef}
                        accept="image/*,video/*"
                        onChange={handleFileChange}
                      />
                    </div>
                     {/* Text hint if no file */}
                    {!file && <p className="text-xs text-gray-400 mt-1 pl-1">未上传图片时，AI 将根据描述生成示意图。</p>}

                    {/* Description Input */}
                    <div className="mt-4">
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                        症状描述
                      </label>
                      <div className="mt-1">
                        <textarea
                          id="description"
                          name="description"
                          rows={3}
                          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 mt-1 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
                          placeholder="请描述宠物的症状，例如：不吃东西、精神萎靡、皮肤红肿..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:ml-3 sm:w-auto sm:text-sm ${(!description) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={handleSubmit}
                  disabled={!description}
                >
                  开始分析
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={onClose}
                >
                  取消
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConsultModal;