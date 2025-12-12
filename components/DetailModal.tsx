
import React, { useState, useEffect } from 'react';
import { PetPost, UserProfile } from '../types';

interface DetailModalProps {
  post: PetPost | null;
  onClose: () => void;
  onContactAuthor: (authorName: string, authorAvatar: string) => void;
  onConsultWithContext?: (text: string) => void;
  userProfile?: UserProfile;
  onContinueConsult?: (post: PetPost) => void;
  onReplyUpdate?: (post: PetPost) => void;
  onReplyDM?: () => void;
  onInteract?: (postId: string, type: 'useful' | 'not_useful') => void;
}

const DetailModal: React.FC<DetailModalProps> = ({ 
  post, 
  onClose, 
  onContactAuthor, 
  onConsultWithContext,
  userProfile,
  onContinueConsult,
  onReplyUpdate,
  onReplyDM,
  onInteract
}) => {
  const [isUseful, setIsUseful] = useState<boolean | null>(null);
  const [reminded, setReminded] = useState(false);

  useEffect(() => {
    setReminded(false);
    
    // Initialize interaction state from LocalStorage to persist between opens
    if (post) {
       try {
           const interactions = JSON.parse(localStorage.getItem('user_interactions') || '{}');
           const status = interactions[post.id];
           if (status === 'useful') setIsUseful(true);
           else if (status === 'not_useful') setIsUseful(false);
           else setIsUseful(null);
       } catch (e) {
           setIsUseful(null);
       }
    } else {
        setIsUseful(null);
    }
  }, [post]);

  if (!post) return null;

  const isAuthor = userProfile?.name === post.author;

  const handleRemindUpdate = () => {
    if (reminded) return;
    setReminded(true);
    const toast = document.createElement('div');
    toast.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/70 text-white px-4 py-2 rounded-lg text-sm z-[60] animate-fade-in-up';
    toast.innerText = '已发送催更提醒 ⏰';
    document.body.appendChild(toast);
    setTimeout(() => document.body.removeChild(toast), 2000);
  };

  const handleInteraction = (type: 'useful' | 'not_useful') => {
      // Optimistic update
      if (type === 'useful') {
          setIsUseful(isUseful === true ? null : true);
      } else {
          setIsUseful(isUseful === false ? null : false);
      }
      
      // Notify Parent
      if (onInteract) {
          onInteract(post.id, type);
      }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        
        <div className="fixed inset-0 bg-black bg-opacity-80 transition-opacity backdrop-blur-sm" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-middle bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-5xl w-full">
          <div className="flex flex-col md:flex-row h-full max-h-[85vh]">
            
            {/* Left Side: Media */}
            <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center relative">
               {post.videoUri ? (
                 <video src={post.videoUri} controls className="max-h-[60vh] md:max-h-full w-full h-full object-contain" />
               ) : (
                 <img src={post.imageUri} alt={post.title} className="max-h-[60vh] md:max-h-full w-full h-full object-contain" />
               )}
               <button onClick={onClose} className="absolute top-4 left-4 md:hidden bg-white/80 text-gray-700 p-2 rounded-full shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
               </button>
            </div>

            {/* Right Side: Details */}
            <div className="w-full md:w-1/2 flex flex-col h-full bg-white overflow-y-auto no-scrollbar relative">
               
               {/* Header */}
               <div className="p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                 <div className="flex justify-between items-start">
                   <div className="flex items-center space-x-3">
                     <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full border border-gray-200 object-cover" />
                     <div>
                       <h3 className="text-sm font-bold text-gray-900">{post.author}</h3>
                       <p className="text-xs text-gray-500">{new Date(post.timestamp).toLocaleDateString()}</p>
                     </div>
                   </div>
                   <button onClick={onClose} className="hidden md:block text-gray-400 hover:text-gray-500">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                     </svg>
                   </button>
                 </div>
                 <h2 className="mt-4 text-xl font-bold text-gray-900">{post.title}</h2>
                 <p className="mt-2 text-gray-600 text-sm leading-relaxed">{post.description}</p>
                 {post.updates && post.updates.length > 0 && (
                     <div className="mt-4 space-y-2">
                        {post.updates.map((update, idx) => (
                            <div key={idx} className="bg-orange-50 p-3 rounded-lg text-xs text-gray-700 border-l-2 border-orange-400">
                                <span className="font-bold block mb-1">📅 {new Date(update.timestamp).toLocaleDateString()} 状态更新：</span>
                                {update.content}
                            </div>
                        ))}
                     </div>
                 )}
               </div>

               {/* AI Diagnosis Section */}
               {post.diagnosis && (
                 <div className="p-6 bg-orange-50/50 flex-1">
                    <div className="flex items-center mb-4">
                      <div className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider shadow-sm flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                        </svg>
                        AI 智能诊断
                      </div>
                      <span className={`ml-3 text-xs font-semibold px-2 py-0.5 rounded-full border
                        ${post.diagnosis.severity === 'low' ? 'bg-green-100 text-green-700 border-green-200' : 
                          post.diagnosis.severity === 'medium' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                          post.diagnosis.severity === 'high' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                          'bg-red-100 text-red-700 border-red-200'}`}>
                        严重程度: {
                          post.diagnosis.severity === 'low' ? '轻微' : 
                          post.diagnosis.severity === 'medium' ? '中等' :
                          post.diagnosis.severity === 'high' ? '严重' : '紧急'
                        }
                      </span>
                    </div>

                    <h4 className="font-bold text-gray-800 mb-2">分析总结</h4>
                    <p className="text-gray-700 text-sm mb-4">{post.diagnosis.summary}</p>

                    <h4 className="font-bold text-gray-800 mb-2">建议方案</h4>
                    <ul className="list-disc pl-5 space-y-1 mb-4">
                      {post.diagnosis.treatment_steps.map((step, idx) => (
                        <li key={idx} className="text-sm text-gray-700">{step}</li>
                      ))}
                    </ul>

                    {/* Buttons - Only show for non-authors */}
                    {!isAuthor && (
                        <div className="flex items-center space-x-4 mt-6 border-t border-orange-100 pt-4">
                           <button onClick={() => handleInteraction('useful')} className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors ${isUseful === true ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                              <svg className="w-4 h-4 mr-1.5" fill={isUseful === true ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>有用
                           </button>
                           <button onClick={() => handleInteraction('not_useful')} className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors ${isUseful === false ? 'bg-gray-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                              <svg className="w-4 h-4 mr-1.5" fill={isUseful === false ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" /></svg>没用
                           </button>
                        </div>
                    )}
                 </div>
               )}

               {/* Interaction Footer */}
               <div className="p-4 mt-auto border-t border-gray-100 bg-white sticky bottom-0 z-20 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] space-y-3">
                  {isAuthor ? (
                      // AUTHOR VIEW ACTIONS
                      <div className="space-y-3">
                        {onContinueConsult && (
                            <button onClick={() => onContinueConsult(post)} className="w-full py-3 bg-indigo-50 text-indigo-700 rounded-xl font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center border border-indigo-200">
                                <span className="mr-2 text-xl">🩺</span> 继续问诊
                            </button>
                        )}
                        <div className="flex space-x-3">
                            <button onClick={() => onReplyUpdate && onReplyUpdate(post)} className="flex-1 py-3 bg-gray-100 text-gray-800 rounded-xl font-bold hover:bg-gray-200 transition-colors flex items-center justify-center">
                                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg> 回复催更 {post.updates?.length ? `(${post.updates.length})` : ''}
                            </button>
                            <button onClick={onReplyDM} className="flex-1 py-3 bg-white border border-gray-300 text-gray-800 rounded-xl font-bold hover:bg-gray-50 transition-colors flex items-center justify-center shadow-sm">
                                <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> 回复私信
                            </button>
                        </div>
                      </div>
                  ) : (
                      // VIEWER VIEW ACTIONS
                      <div className="space-y-3">
                          {onConsultWithContext && (
                             <button onClick={() => onConsultWithContext(post.description)} className="w-full py-3 bg-indigo-50 text-indigo-700 rounded-xl font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center border border-indigo-200">
                                <span className="mr-2 text-xl">🩺</span> 引用此症状，为我的爱宠问诊
                             </button>
                          )}
                          <div className="flex space-x-3">
                            <button onClick={handleRemindUpdate} disabled={reminded} className={`flex-1 py-3 rounded-xl font-bold transition-colors flex items-center justify-center ${reminded ? 'bg-gray-100 text-gray-400 cursor-default' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>
                              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              {reminded ? '已催更' : '催更后续'}
                            </button>
                            <button onClick={() => onContactAuthor(post.author, post.avatar)} className="flex-1 py-3 bg-white border border-gray-300 text-gray-800 rounded-xl font-bold hover:bg-gray-50 transition-colors flex items-center justify-center shadow-sm">
                              <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.013 8.013 0 01-5.45-2.125L3 19l.75-3.054A7.998 7.998 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" /></svg>
                              联系博主
                            </button>
                          </div>
                      </div>
                  )}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailModal;
