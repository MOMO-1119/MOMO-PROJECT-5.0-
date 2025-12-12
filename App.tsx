
import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import Header from './components/Header';
import PostCard from './components/PostCard';
import ConsultModal from './components/ConsultModal';
import DetailModal from './components/DetailModal';
import ChatInterface from './components/ChatInterface';
import ProfileView from './components/ProfileView';
import PrivateChatModal from './components/PrivateChatModal';
import { PetPost, ViewState, UserProfile, ChatSession, Message, CaseRecord, ChatMessage, DiagnosisResult } from './types';
import { INITIAL_POSTS } from './data/mockData';
import { CATEGORIES } from './data/constants';

const DEFAULT_USER: UserProfile = {
  name: '铲屎官001',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  joinYear: '2024年'
};

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>(ViewState.HOME);
  const [posts, setPosts] = useState<PetPost[]>(INITIAL_POSTS);
  const [filteredPosts, setFilteredPosts] = useState<PetPost[]>(INITIAL_POSTS);
  
  // Search State
  const [inputTerm, setInputTerm] = useState(''); // Raw input
  const [activeSearchTerm, setActiveSearchTerm] = useState(''); // Applied search
  const [showStickySearch, setShowStickySearch] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  
  // Chat State
  const [chatInitialPrompt, setChatInitialPrompt] = useState('');
  const [chatInitialHistory, setChatInitialHistory] = useState<ChatMessage[]>([]);
  const [activeCaseId, setActiveCaseId] = useState<string | undefined>(undefined);

  const [isConsultOpen, setIsConsultOpen] = useState(false); // Legacy modal if needed, or redirect
  const [selectedPost, setSelectedPost] = useState<PetPost | null>(null);

  // Filter States
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeSubCategory, setActiveSubCategory] = useState<string | null>(null);

  // Scroll Memory
  const scrollMemory = useRef<Record<string, number>>({});
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  // User Profile State (Global)
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER);
  const [profileInitialTab, setProfileInitialTab] = useState<'pets' | 'posts' | 'messages' | undefined>(undefined);

  // Chat/Messaging State (Private Messages)
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatSession, setActiveChatSession] = useState<ChatSession | null>(null);

  // Post Generation State
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [updatePostModalOpen, setUpdatePostModalOpen] = useState(false);
  const [postToUpdate, setPostToUpdate] = useState<PetPost | null>(null);

  // Load User Profile on Mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user_profile');
    if (savedUser) {
      try {
        setUserProfile(JSON.parse(savedUser));
      } catch (e) {
        console.error("Failed to load user profile", e);
      }
    }
    // Load Chats (Simulated persistence)
    const savedChats = localStorage.getItem('chat_sessions');
    if (savedChats) {
       try {
         setChatSessions(JSON.parse(savedChats));
       } catch (e) {}
    }
  }, []);

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    localStorage.setItem('user_profile', JSON.stringify(newProfile));
  };

  // --- Private Messaging Logic ---
  const handleOpenPrivateChat = (authorName: string, authorAvatar: string) => {
    // 1. Check if session exists
    let session = chatSessions.find(s => s.id === authorName);
    
    // 2. If not, create new one
    if (!session) {
      session = {
        id: authorName,
        partnerName: authorName,
        partnerAvatar: authorAvatar,
        messages: [],
        unreadCount: 0,
        lastUpdated: Date.now()
      };
      const newSessions = [...chatSessions, session];
      setChatSessions(newSessions);
      localStorage.setItem('chat_sessions', JSON.stringify(newSessions));
    }
    
    // 3. Open Modal
    setActiveChatSession(session);
    // Keep detail modal open behind it if applicable, or close it?
    // Let's keep it open for context.
  };

  const handleSendPrivateMessage = (sessionId: string, text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text,
      timestamp: Date.now()
    };
    
    const updatedSessions = chatSessions.map(s => {
      if (s.id === sessionId) {
        return {
          ...s,
          messages: [...s.messages, newMessage],
          lastUpdated: Date.now()
        };
      }
      return s;
    });
    
    setChatSessions(updatedSessions);
    localStorage.setItem('chat_sessions', JSON.stringify(updatedSessions));
    
    // Update active session view
    const updatedSession = updatedSessions.find(s => s.id === sessionId);
    if (updatedSession) setActiveChatSession(updatedSession);
  };

  const handleReplyDM = () => {
      setViewState(ViewState.PROFILE);
      setProfileInitialTab('messages');
      setSelectedPost(null);
  };

  // --- New Logic: Consult from Post ---
  const handleConsultWithContext = (contextText: string) => {
    setChatInitialPrompt(contextText);
    setChatInitialHistory([]);
    setActiveCaseId(undefined);
    setSelectedPost(null); // Close the detail modal
    setViewState(ViewState.CHAT_CONSULT); // Navigate to chat
  };

  const handleOpenChatWithHistory = (profileId: string, caseRecordId: string, history: ChatMessage[], symptom?: string) => {
      // Store the profile ID in LS so ChatInterface picks it up on mount/reload
      localStorage.setItem('last_active_profile_id', profileId);
      
      setChatInitialHistory(history);
      // If no history exists but we have a symptom, pass it as initial prompt to trigger context
      setChatInitialPrompt(history.length === 0 && symptom ? symptom : ''); 
      setActiveCaseId(caseRecordId);
      setViewState(ViewState.CHAT_CONSULT);
  };

  const handleContinueConsultFromPost = (post: PetPost) => {
      if (!post.caseRecordId) {
          alert("此帖子未关联具体病例记录，无法继续问诊。");
          return;
      }
      
      const savedProfiles = localStorage.getItem('pet_profiles');
      if (savedProfiles) {
          try {
              const profiles = JSON.parse(savedProfiles);
              // Find the profile that owns this record
              // Note: Ideally post should store profileId, but we can search.
              // Assuming user is author, search their profiles.
              // Actually, iterate all is safer.
              for (const p of profiles) {
                  const record = p.records?.find((r: any) => r.id === post.caseRecordId);
                  if (record) {
                      handleOpenChatWithHistory(p.id, record.id, record.chatHistory || [], record.symptom);
                      setSelectedPost(null);
                      return;
                  }
              }
              alert("未找到关联的本地病例记录。");
          } catch(e) {
              console.error(e);
          }
      }
  };

  const handleOpenReplyUpdate = (post: PetPost) => {
      setPostToUpdate(post);
      setUpdatePostModalOpen(true);
  };

  const handlePostUpdate = (postId: string, updateContent: string) => {
      setPosts(prev => prev.map(p => {
          if (p.id === postId) {
              return {
                  ...p,
                  updates: [
                      ...(p.updates || []),
                      { timestamp: Date.now(), content: updateContent }
                  ]
              };
          }
          return p;
      }));
      setUpdatePostModalOpen(false);
      setPostToUpdate(null);
      
      // Update selected post view if open
      if (selectedPost && selectedPost.id === postId) {
          setSelectedPost(prev => prev ? ({
              ...prev,
              updates: [...(prev.updates || []), { timestamp: Date.now(), content: updateContent }]
          }) : null);
      }
  };
  
  // Sync AI diagnosis result from Chat Interface back to the Post
  const handlePostDiagnosisUpdate = (caseId: string, diagnosis: DiagnosisResult, newDescription?: string) => {
      setPosts(prev => prev.map(p => {
          if (p.caseRecordId === caseId) {
              return {
                  ...p,
                  diagnosis: diagnosis,
                  // If we have a new description, update it to reflect the latest state
                  description: newDescription || p.description,
                  tags: Array.from(new Set([...p.tags, diagnosis.condition]))
              };
          }
          return p;
      }));
  };

  // --- POST INTERACTION LOGIC (Useful/Not Useful) ---
  const handlePostInteraction = (postId: string, type: 'useful' | 'not_useful') => {
      const interactionsStr = localStorage.getItem('user_interactions');
      let interactions: Record<string, string> = {};
      try {
          if(interactionsStr) interactions = JSON.parse(interactionsStr);
      } catch(e){}

      const currentStatus = interactions[postId];
      
      // Update Interaction in LS
      if (currentStatus === type) {
          // Toggle off
          delete interactions[postId];
      } else {
          // Set new status
          interactions[postId] = type;
      }
      localStorage.setItem('user_interactions', JSON.stringify(interactions));

      // Update Post Count in Global State
      setPosts(prev => prev.map(p => {
          if (p.id === postId) {
              let newCount = p.usefulCount || p.likes || 0;
              
              if (currentStatus === type) {
                  // Removed vote
                  if (type === 'useful') newCount = Math.max(0, newCount - 1);
              } else {
                  // Changed vote or New vote
                  if (type === 'useful') {
                      newCount += 1;
                  } else if (currentStatus === 'useful' && type === 'not_useful') {
                      // Switching from useful to not_useful, decrement useful count
                      newCount = Math.max(0, newCount - 1);
                  }
              }
              
              // Sync selected post if open
              if (selectedPost && selectedPost.id === postId) {
                  setSelectedPost({ ...p, usefulCount: newCount });
              }

              return { ...p, usefulCount: newCount };
          }
          return p;
      }));
  };

  // Scroll Listener for Sticky Search & Back To Top
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      // Show sticky search bar when scrolled past the hero section (approx 300px)
      if (scrollY > 300) {
        setShowStickySearch(true);
      } else {
        setShowStickySearch(false);
      }

      // Show back to top button
      if (scrollY > 500) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Combined Filtering Logic
  useEffect(() => {
    let result = posts;

    // 1. Category Filter
    if (activeCategory) {
      result = result.filter(post => post.tags.includes(activeCategory));
    }

    // 2. SubCategory Filter
    if (activeSubCategory) {
      result = result.filter(post => post.tags.includes(activeSubCategory));
    }

    // 3. Search Filter (Deep Search)
    if (activeSearchTerm.trim()) {
      const lowerTerm = activeSearchTerm.toLowerCase();
      result = result.filter(post => {
        // Check basic fields
        if (
          post.title.toLowerCase().includes(lowerTerm) || 
          post.description.toLowerCase().includes(lowerTerm) ||
          post.tags.some(tag => tag.toLowerCase().includes(lowerTerm))
        ) {
          return true;
        }
        
        // Check diagnosis fields if they exist
        if (post.diagnosis) {
          if (
            post.diagnosis.condition.toLowerCase().includes(lowerTerm) ||
            post.diagnosis.summary.toLowerCase().includes(lowerTerm)
          ) {
            return true;
          }
        }
        
        return false;
      });
    }

    setFilteredPosts(result);
  }, [activeSearchTerm, posts, activeCategory, activeSubCategory]);

  // Restore Scroll Position when Category Changes
  useLayoutEffect(() => {
    const currentKey = activeCategory || 'all';
    const savedPos = scrollMemory.current[currentKey];

    if (savedPos !== undefined) {
        // If we have memory, restore it
        window.scrollTo({ top: savedPos, behavior: 'instant' });
    } else {
        // If no memory (first visit), determine if we need to align to tabs
        if (tabsContainerRef.current) {
            // 64 is approx header height, we add some buffer
            const tabsTop = tabsContainerRef.current.offsetTop - 80; 
            if (window.scrollY > tabsTop) {
                window.scrollTo({ top: tabsTop, behavior: 'instant' });
            }
        }
    }
  }, [activeCategory]); // Trigger when activeCategory changes

  const handlePostCreationStart = () => {
    setIsGeneratingPost(true);
  };

  const handlePostCreationEnd = () => {
    setIsGeneratingPost(false);
  };

  const handleNewPost = (newPost: PetPost) => {
    // Ensure new post uses current user name if not present
    const postWithUser = { 
        ...newPost, 
        author: newPost.author || userProfile.name, 
        avatar: newPost.avatar || userProfile.avatar 
    };
    setPosts(prev => [postWithUser, ...prev]);
    setIsGeneratingPost(false);
  };

  const handleCategoryClick = (categoryValue: string | null) => {
    // 1. Save current position for the OLD category
    const currentKey = activeCategory || 'all';
    scrollMemory.current[currentKey] = window.scrollY;

    // 2. Switch category (this will trigger the effect above to restore)
    setActiveCategory(categoryValue);
    setActiveSubCategory(null);
  };

  const handleSearchClick = () => {
    setActiveSearchTerm(inputTerm);
    // Scroll to results if needed
    if (!showStickySearch) {
       window.scrollTo({ top: 350, behavior: 'smooth' });
    }
  };

  const handleAIConsultClick = () => {
    setChatInitialPrompt(inputTerm);
    setChatInitialHistory([]);
    setActiveCaseId(undefined);
    setViewState(ViewState.CHAT_CONSULT);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Subcategory helper for hiding empty tabs
  const getCategoryCount = (catValue: string) => {
    return posts.filter(p => p.tags.includes(catValue)).length;
  };

  const getSubCategoryCount = (catValue: string, subValue: string) => {
    return posts.filter(p => p.tags.includes(catValue) && p.tags.includes(subValue)).length;
  };

  const currentCategoryObj = CATEGORIES.find(c => c.value === activeCategory);

  // Routing Views
  if (viewState === ViewState.CHAT_CONSULT) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header 
          onConsultClick={() => setViewState(ViewState.CHAT_CONSULT)}
          onHomeClick={() => setViewState(ViewState.HOME)}
          onProfileClick={() => setViewState(ViewState.PROFILE)}
          showSearch={false} // Chat view handles its own context
          userProfile={userProfile}
        />
        <ChatInterface 
          initialPrompt={chatInitialPrompt} 
          initialHistory={chatInitialHistory}
          activeCaseId={activeCaseId}
          allPosts={posts} 
          categories={CATEGORIES}
          onBack={() => setViewState(ViewState.HOME)}
          onViewPost={setSelectedPost}
          userProfile={userProfile}
          onNewPost={handleNewPost}
          onPostCreationStart={handlePostCreationStart}
          onPostCreationEnd={handlePostCreationEnd}
          onPostDiagnosisUpdate={handlePostDiagnosisUpdate}
        />
        <DetailModal 
          post={selectedPost} 
          onClose={() => setSelectedPost(null)} 
          onContactAuthor={handleOpenPrivateChat}
          onConsultWithContext={handleConsultWithContext}
          userProfile={userProfile}
          onContinueConsult={handleContinueConsultFromPost}
          onReplyUpdate={handleOpenReplyUpdate}
          onReplyDM={handleReplyDM}
          onInteract={handlePostInteraction}
        />
        {/* Chat Modal Layer */}
        {activeChatSession && (
          <PrivateChatModal 
            isOpen={!!activeChatSession} 
            session={activeChatSession} 
            onClose={() => setActiveChatSession(null)}
            onSendMessage={handleSendPrivateMessage}
          />
        )}
      </div>
    );
  }

  if (viewState === ViewState.PROFILE) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header 
          onConsultClick={() => setViewState(ViewState.CHAT_CONSULT)}
          onHomeClick={() => setViewState(ViewState.HOME)}
          onProfileClick={() => setViewState(ViewState.PROFILE)}
          showSearch={false}
          userProfile={userProfile}
        />
        <ProfileView 
          onBack={() => setViewState(ViewState.HOME)}
          onConsultClick={() => setViewState(ViewState.CHAT_CONSULT)}
          userProfile={userProfile}
          onUpdateProfile={handleUpdateProfile}
          allPosts={posts}
          chatSessions={chatSessions}
          onOpenChat={(session) => setActiveChatSession(session)}
          onOpenChatWithHistory={handleOpenChatWithHistory}
          onViewPost={setSelectedPost}
          onPostUpdate={handlePostUpdate}
          isGeneratingPost={isGeneratingPost}
          initialTab={profileInitialTab}
        />
        <DetailModal 
          post={selectedPost} 
          onClose={() => setSelectedPost(null)} 
          onContactAuthor={handleOpenPrivateChat}
          onConsultWithContext={handleConsultWithContext}
          userProfile={userProfile}
          onContinueConsult={handleContinueConsultFromPost}
          onReplyUpdate={handleOpenReplyUpdate}
          onReplyDM={handleReplyDM}
          onInteract={handlePostInteraction}
        />
        {activeChatSession && (
          <PrivateChatModal 
            isOpen={!!activeChatSession} 
            session={activeChatSession} 
            onClose={() => setActiveChatSession(null)}
            onSendMessage={handleSendPrivateMessage}
          />
        )}
        {/* Post Update Modal */}
        {updatePostModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="fixed inset-0 bg-black/50" onClick={() => setUpdatePostModalOpen(false)}></div>
                <div className="bg-white rounded-xl p-6 w-full max-w-md z-10">
                    <h3 className="font-bold mb-4">回复催更 / 更新状态</h3>
                    <textarea 
                        id="update-content" 
                        className="w-full border rounded p-2 mb-4 h-32" 
                        placeholder="输入最新的病情进展..." 
                    />
                    <div className="flex justify-end gap-2">
                        <button onClick={() => setUpdatePostModalOpen(false)} className="px-4 py-2 text-gray-500">取消</button>
                        <button 
                            onClick={() => {
                                const val = (document.getElementById('update-content') as HTMLTextAreaElement).value;
                                if(val && postToUpdate) handlePostUpdate(postToUpdate.id, val);
                            }} 
                            className="px-4 py-2 bg-orange-600 text-white rounded"
                        >
                            提交更新
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    );
  }

  // Home View
  return (
    <div className="min-h-screen bg-[#FDFBF7]">
      <Header 
        onConsultClick={() => setViewState(ViewState.CHAT_CONSULT)}
        onHomeClick={() => {
          setInputTerm('');
          setActiveSearchTerm('');
          setActiveCategory(null);
          setActiveSubCategory(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onProfileClick={() => setViewState(ViewState.PROFILE)}
        showSearch={showStickySearch}
        searchTerm={inputTerm}
        onSearchChange={setInputTerm}
        onSearchSubmit={handleSearchClick}
        userProfile={userProfile}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Central Hero Section */}
        <div className="flex flex-col items-center justify-center pt-8 pb-8 sm:pt-16 sm:pb-12 space-y-8">
           
           {/* Logo / Title Area */}
           <div className="text-center space-y-4 px-4">
              <div className="inline-flex items-center justify-center p-3 bg-orange-100 rounded-2xl mb-2 shadow-sm">
                 <span className="text-4xl">🐾</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
                萌宠 <span className="text-orange-500">AI</span> 问诊平台
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">
                AI 智能分析健康状况，快速匹配相似病例
              </p>
           </div>

           {/* Google-style Search & Action Area */}
           <div className={`w-full max-w-2xl flex flex-col items-center space-y-6 transition-opacity duration-300 ${showStickySearch ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              
              {/* Main Input Box */}
              <div className="w-full relative shadow-md hover:shadow-lg transition-shadow duration-200 rounded-full">
                <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  className="block w-full pl-14 pr-6 py-3.5 border border-gray-200 rounded-full leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-lg"
                  placeholder="描述症状、查找品种或输入疾病..."
                  value={inputTerm}
                  onChange={(e) => setInputTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearchClick();
                  }}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                 <button
                   onClick={handleSearchClick}
                   className="px-6 py-2 bg-gray-50 border border-gray-200 text-gray-700 font-medium rounded-md hover:bg-gray-100 hover:border-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-gray-200"
                 >
                   搜索
                 </button>
                 <button
                   onClick={handleAIConsultClick}
                   className="px-6 py-2 bg-orange-50 border border-orange-200 text-orange-700 font-medium rounded-md hover:bg-orange-100 hover:border-orange-300 transition-colors flex items-center shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-orange-200"
                 >
                   <span className="mr-2">✨</span> AI 智能问诊
                 </button>
              </div>

           </div>
        </div>

        {/* Tab Navigation Section (Sticky) */}
        <div ref={tabsContainerRef} className="mb-8 sticky top-16 z-30 bg-[#fefcf5]/95 backdrop-blur-sm pt-2 -mx-4 px-4 shadow-[0_2px_4px_-2px_rgba(0,0,0,0.05)] transition-all">
          
          {/* Level 1 Tabs (Pet Types) */}
          <div className="border-b border-gray-200 mb-4 overflow-x-auto no-scrollbar">
            <nav className="flex space-x-6 px-2 min-w-max pb-px" aria-label="Pet Types">
              {CATEGORIES.map((category) => {
                const count = getCategoryCount(category.value!);
                if (count === 0) return null; // Hide empty categories
                
                const isActive = activeCategory === category.value;
                return (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryClick(category.value)}
                    className={`
                      whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-base transition-colors duration-200 ease-in-out flex items-center
                      ${isActive 
                        ? 'border-orange-500 text-orange-600' 
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
                    `}
                  >
                    {category.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Level 2 Tabs (Breeds) - Conditional Rendering */}
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${activeCategory && currentCategoryObj && currentCategoryObj.subCategories.length > 0 ? 'max-h-20 opacity-100 mb-4' : 'max-h-0 opacity-0'}`}>
             <div className="flex flex-wrap gap-2 pb-2">
               <button
                  onClick={() => setActiveSubCategory(null)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border
                    ${!activeSubCategory 
                      ? 'bg-orange-100 text-orange-700 border-orange-200' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
               >
                 全部
               </button>
               {currentCategoryObj?.subCategories.map((sub) => {
                 const count = getSubCategoryCount(currentCategoryObj.value!, sub);
                 if (count === 0) return null;
                 
                 return (
                   <button
                     key={sub}
                     onClick={() => setActiveSubCategory(sub)}
                     className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border
                       ${activeSubCategory === sub 
                         ? 'bg-orange-100 text-orange-700 border-orange-200' 
                         : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                   >
                     {sub}
                   </button>
                 );
               })}
             </div>
          </div>
        </div>

        {/* Results Info */}
        {(activeCategory || activeSearchTerm) && (
           <div className="mb-6 flex items-center justify-between">
              <span className="text-gray-500 text-sm">
                找到 {filteredPosts.length} 个相关案例
                {activeCategory && ` · ${activeCategory}`}
                {activeSubCategory && ` · ${activeSubCategory}`}
                {activeSearchTerm && ` · 搜索 "${activeSearchTerm}"`}
              </span>
              <button 
                onClick={() => {
                  setInputTerm('');
                  setActiveSearchTerm('');
                  setActiveCategory(null);
                  setActiveSubCategory(null);
                }}
                className="text-sm text-orange-600 hover:text-orange-700 hover:underline"
              >
                清除筛选
              </button>
           </div>
        )}

        {/* Waterfall Grid */}
        {filteredPosts.length > 0 ? (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {filteredPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onClick={(p) => setSelectedPost(p)} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <div className="inline-block p-4 rounded-full bg-gray-50 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900">未找到相关案例</h3>
            <p className="text-gray-500 mt-1">换个分类或关键词试试，或者尝试 AI 问诊。</p>
            <div className="mt-6 flex justify-center space-x-4">
              <button 
                  onClick={() => {
                    setInputTerm('');
                    setActiveSearchTerm('');
                    setActiveCategory(null);
                    setActiveSubCategory(null);
                  }}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  查看全部案例
              </button>
              <button 
                  onClick={handleAIConsultClick}
                  className="px-4 py-2 bg-orange-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-orange-700"
                >
                  前往 AI 问诊
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Legacy Modal (Still used for 'AI Consult' header button if needed, or redirect) */}
      <ConsultModal 
        isOpen={isConsultOpen} 
        onClose={() => setIsConsultOpen(false)} 
        onSuccess={handleNewPost}
      />

      <DetailModal 
        post={selectedPost} 
        onClose={() => setSelectedPost(null)} 
        onContactAuthor={handleOpenPrivateChat}
        onConsultWithContext={handleConsultWithContext}
        userProfile={userProfile}
        onContinueConsult={handleContinueConsultFromPost}
        onReplyUpdate={handleOpenReplyUpdate}
        onReplyDM={handleReplyDM}
        onInteract={handlePostInteraction}
      />

      {/* Chat Modal Layer */}
      {activeChatSession && (
        <PrivateChatModal 
          isOpen={!!activeChatSession} 
          session={activeChatSession} 
          onClose={() => setActiveChatSession(null)}
          onSendMessage={handleSendPrivateMessage}
        />
      )}

      {/* Back to Top Button */}
      <div className={`fixed bottom-6 right-6 md:right-10 z-30 transition-all duration-300 transform ${showBackToTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
          <button 
            onClick={scrollToTop}
            className="bg-white text-gray-600 border border-gray-200 rounded-full p-3 shadow-lg hover:shadow-xl hover:text-orange-600 hover:border-orange-200 focus:outline-none transition-all group"
            title="回到顶部"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:-translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
      </div>

    </div>
  );
};

export default App;
