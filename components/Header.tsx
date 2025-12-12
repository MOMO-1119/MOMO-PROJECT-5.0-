
import React from 'react';
import { UserProfile } from '../types';

interface HeaderProps {
  onConsultClick: () => void;
  onHomeClick: () => void;
  onProfileClick: () => void;
  showSearch: boolean;
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
  onSearchSubmit?: () => void;
  userProfile?: UserProfile;
}

const Header: React.FC<HeaderProps> = ({ 
  onConsultClick, 
  onHomeClick, 
  onProfileClick,
  showSearch,
  searchTerm = '',
  onSearchChange,
  onSearchSubmit,
  userProfile
}) => {
  const avatarUrl = userProfile?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix";
  const userName = userProfile?.name || "我的";

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 transition-all duration-300 shadow-sm h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full">
          
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer group" onClick={onHomeClick}>
            <div className="bg-gradient-to-tr from-yellow-400 to-orange-500 p-2 rounded-lg mr-2 group-hover:scale-105 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900 hidden sm:block">萌宠<span className="text-orange-500">AI</span>问诊</span>
          </div>

          {/* Center: Search & Actions (Conditional) */}
          <div className={`flex-1 max-w-2xl mx-4 transition-all duration-300 transform ${showSearch ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none hidden md:block'}`}>
             {showSearch && (
               <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                     </div>
                     <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-1.5 border border-gray-300 rounded-full leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                        placeholder="搜索症状或品种..."
                        value={searchTerm}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && onSearchSubmit?.()}
                     />
                  </div>
                  <button
                     onClick={onSearchSubmit}
                     className="hidden sm:inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none"
                  >
                     搜索
                  </button>
                  <button
                     onClick={onConsultClick}
                     className="inline-flex items-center px-4 py-1.5 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-gray-900 hover:bg-gray-800 focus:outline-none transition-all hover:shadow-md whitespace-nowrap"
                  >
                     <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                     </svg>
                     AI 问诊
                  </button>
               </div>
             )}
          </div>

          {/* Right: User Profile */}
          <div className="flex-shrink-0 flex items-center">
             {/* Mobile Sticky Action Substitute */}
             <div className={`mr-2 md:hidden transition-opacity duration-300 ${showSearch ? 'opacity-100' : 'opacity-0'}`}>
               <button
                  onClick={onConsultClick}
                  className="p-2 text-orange-600 bg-orange-50 rounded-full"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                 </svg>
               </button>
             </div>

             <div className="flex flex-col items-center cursor-pointer group" onClick={onProfileClick}>
                <div className="h-9 w-9 rounded-full bg-gray-200 border border-gray-300 overflow-hidden group-hover:ring-2 group-hover:ring-orange-200 transition-all">
                  <img 
                    src={avatarUrl} 
                    alt="User" 
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="text-[10px] text-gray-500 group-hover:text-orange-600 mt-0.5 font-medium max-w-[60px] truncate">
                   {userName}
                </span>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
