
import React from 'react';
import { PetPost } from '../types';

interface PostCardProps {
  post: PetPost;
  onClick: (post: PetPost) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onClick }) => {
  return (
    <div 
      className="break-inside-avoid mb-4 bg-white rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 cursor-pointer overflow-hidden border border-gray-100 group"
      onClick={() => onClick(post)}
    >
      <div className="relative bg-gray-100 min-h-[150px]">
        <img 
          src={post.imageUri || "https://placehold.co/400x400?text=Pet+Care"} 
          alt={post.title} 
          className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500 ease-out" 
          loading="lazy"
        />
        {post.videoUri && (
          <div className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">{post.title}</h3>
        <p className="text-gray-500 text-xs mb-3 line-clamp-2">{post.description}</p>
        
        {post.diagnosis && (
          <div className={`mb-3 inline-block px-2 py-1 rounded text-xs font-medium 
            ${post.diagnosis.severity === 'low' ? 'bg-green-100 text-green-700' : 
              post.diagnosis.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              post.diagnosis.severity === 'high' ? 'bg-orange-100 text-orange-700' :
              'bg-red-100 text-red-700'}`}>
            {post.diagnosis.condition}
          </div>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-2">
            <img src={post.avatar || "https://placehold.co/50x50"} alt={post.author} className="w-5 h-5 rounded-full" />
            <span className="text-xs text-gray-500 truncate max-w-[80px]">{post.author}</span>
          </div>
          <div className="flex items-center text-gray-400 space-x-1" title="认为有用">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
            </svg>
            <span className="text-xs">{post.usefulCount !== undefined ? post.usefulCount : post.likes} 有用</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
