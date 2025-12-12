
import React from 'react';
import { PetPost } from '../types';

interface SidePostItemProps {
  post: PetPost;
  onClick: () => void;
}

const SidePostItem: React.FC<SidePostItemProps> = ({ post, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:border-orange-300 transition-all hover:shadow-md flex group"
    >
      <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden relative">
         <img src={post.imageUri} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
         {post.videoUri && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
               <div className="bg-white/90 rounded-full p-1">
                 <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
               </div>
            </div>
         )}
      </div>
      <div className="ml-3 flex-1 flex flex-col justify-between py-0.5 min-w-0">
         <div>
            <div className="flex justify-between items-start mb-1">
               <h4 className="font-bold text-gray-800 text-sm line-clamp-2 leading-tight flex-1 mr-1">{post.title}</h4>
               {post.matchScore && (
                 <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ml-1 flex-shrink-0
                   ${post.matchScore > 80 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
                   {post.matchScore}%
                 </span>
               )}
            </div>
            
            <p className="text-xs text-gray-500 line-clamp-1">{post.description}</p>
         </div>
         
         <div className="flex items-center justify-between mt-2">
            <div className="flex items-center space-x-1">
              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                 post.diagnosis?.severity === 'high' || post.diagnosis?.severity === 'critical' 
                 ? 'border-red-200 text-red-600 bg-red-50' 
                 : 'border-green-200 text-green-600 bg-green-50'
              }`}>
                {post.diagnosis?.condition || '待确诊'}
              </span>
            </div>
            <span className="text-[10px] text-gray-400">{new Date(post.timestamp).toLocaleDateString()}</span>
         </div>
      </div>
    </div>
  );
};

export default SidePostItem;
