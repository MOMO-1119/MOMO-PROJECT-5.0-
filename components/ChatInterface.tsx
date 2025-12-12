import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, PetPost, Category, PetProfile, CaseRecord, UserProfile, DiagnosisResult } from '../types';
import { sendChatMessage, generatePetImage } from '../services/geminiService';
import SidePostItem from './SidePostItem';
import { MOCK_HOSPITALS } from '../data/mockData';
import IntakeCard from './IntakeCard';

interface ChatInterfaceProps {
  initialPrompt: string;
  initialHistory?: ChatMessage[];
  activeCaseId?: string;
  allPosts: PetPost[];
  categories: Category[];
  onBack: () => void;
  onViewPost: (post: PetPost) => void;
  userProfile: UserProfile;
  onNewPost: (post: PetPost) => void;
  onPostCreationStart?: () => void;
  onPostCreationEnd?: () => void;
  onPostDiagnosisUpdate?: (caseId: string, diagnosis: DiagnosisResult, newDescription?: string) => void;
}

// Utility to calculate age from birth timestamp
const calculateAge = (timestamp?: number): string => {
  if (!timestamp) return '未知';
  const now = new Date();
  const birth = new Date(timestamp);
  
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  
  if (months < 0) {
    years--;
    months += 12;
  }
  
  if (years > 0) {
    return `${years}岁${months > 0 ? ` ${months}个月` : ''}`;
  }
  return `${months}个月`;
};

// Suggestion Chips Component
const SuggestionChips = ({ 
  onSelect, 
  activeProfile 
}: { 
  onSelect: (text: string, action?: 'upload') => void, 
  activeProfile: PetProfile | null 
}) => {
  const suggestions = [
    { label: "📸 上传影像，AI 精准分析", action: 'upload' },
    { label: "🤒 描述详细症状", text: "宠物目前的精神状态一般，食欲不振，具体的症状是..." },
    { label: "⏱️ 症状持续时间", text: "这个症状已经持续了大概2天..." },
    { label: "💊 用药咨询", text: "这种情况我可以在家先观察吗？需要买什么药？" },
  ];

  if (!activeProfile) return null;

  return (
    <div className="flex space-x-2 overflow-x-auto pb-2 px-1 no-scrollbar mb-1">
      {suggestions.map((s, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(s.text || '', s.action as any)}
          className="flex-shrink-0 bg-orange-50 text-orange-700 border border-orange-100 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-orange-100 transition-colors whitespace-nowrap shadow-sm"
        >
          {s.label}
        </button>
      ))}
    </div>
  );
};

// --- Extracted Components to prevent re-render issues ---

const StickyProfileHeader = ({ 
  activeProfile, 
  profiles, 
  onProfileClick, 
  onSwitchProfile, 
  onNewProfile 
}: {
  activeProfile: PetProfile | null,
  profiles: PetProfile[],
  onProfileClick: () => void,
  onSwitchProfile: (p: PetProfile) => void,
  onNewProfile: () => void
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  if (!activeProfile) return null;
  const displayAge = activeProfile.birthDate ? calculateAge(activeProfile.birthDate) : activeProfile.age;

  return (
    <div className="bg-orange-50 border-b border-orange-100 px-4 py-2 flex items-center justify-between text-sm text-orange-900 sticky top-0 z-20">
       <div className="flex items-center space-x-3 overflow-hidden cursor-pointer hover:bg-orange-100 p-1 rounded-lg transition-colors flex-1" onClick={onProfileClick} title="查看档案详情">
          {activeProfile.mediaUri ? (<img src={activeProfile.mediaUri} className="w-8 h-8 rounded-full border border-white shadow-sm object-cover" alt="avatar" />) : (<div className="w-8 h-8 rounded-full bg-orange-200 flex items-center justify-center text-orange-600 text-xs font-bold">{activeProfile.name[0] || activeProfile.type[0]}</div>)}
          <div className="flex flex-col leading-tight"><span className="font-bold flex items-center">{activeProfile.name || '未命名'} <span className="ml-2 font-normal opacity-75 text-xs bg-orange-200/50 px-1.5 rounded-full">{activeProfile.breed}</span></span><span className="text-xs opacity-75">{displayAge} · {activeProfile.type}</span></div>
       </div>
       <div className="relative ml-2">
         <button onClick={(e) => { e.stopPropagation(); setIsDropdownOpen(!isDropdownOpen); }} className="text-xs bg-white border border-orange-200 px-2 py-1 rounded-full hover:bg-orange-100 transition-colors flex items-center whitespace-nowrap">切换档案<svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></button>
         {isDropdownOpen && (<><div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsDropdownOpen(false)}></div><div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-100 shadow-lg rounded-lg overflow-hidden z-50 animate-fade-in-down">{profiles.map(p => (<div key={p.id} onClick={(e) => { e.stopPropagation(); setIsDropdownOpen(false); onSwitchProfile(p); }} className={`px-4 py-2 hover:bg-orange-50 cursor-pointer flex items-center text-xs ${p.id === activeProfile.id ? 'bg-orange-50 font-bold' : 'text-gray-700'}`}>{p.name} ({p.breed})</div>))}<div onClick={(e) => { e.stopPropagation(); setIsDropdownOpen(false); onNewProfile(); }} className="px-4 py-2 hover:bg-orange-50 cursor-pointer text-orange-600 border-t border-gray-100 flex items-center">+ 新增档案</div></div></>)}
       </div>
    </div>
  );
};

const NewCaseForm = ({
  onCancel,
  onSubmit
}: {
  onCancel: () => void,
  onSubmit: (symptom: string, media: { uri: string, type: 'image' | 'video', file: File } | undefined) => void
}) => {
  const [symptom, setSymptom] = useState('');
  const [media, setMedia] = useState<{ uri: string, type: 'image' | 'video', file: File } | null>(null);

  return (
    <div className="space-y-4">
       <div><label className="block text-sm font-medium text-gray-700 mb-1">症状描述</label><textarea className="w-full border-gray-300 rounded-md shadow-sm p-2 text-sm focus:ring-orange-500 focus:border-orange-500 border" rows={4} placeholder="请描述新的症状..." value={symptom} onChange={(e) => setSymptom(e.target.value)} /></div>
       <div className="flex items-center space-x-2"><label className="cursor-pointer bg-white border border-gray-300 rounded px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">上传图片/视频<input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => { if(e.target.files?.[0]) { const file = e.target.files[0]; const type = file.type.startsWith('video') ? 'video' : 'image'; const reader = new FileReader(); reader.onload = (ev) => setMedia({ uri: ev.target?.result as string, type, file }); reader.readAsDataURL(file); }}} /></label>{media && <span className="text-xs text-green-600">已选择 1 个文件</span>}</div>
       {media && (<div className="relative inline-block w-full h-40 bg-black rounded-lg overflow-hidden">{media.type === 'image' ? (<img src={media.uri} className="w-full h-full object-contain" alt="preview" />) : (<video src={media.uri} className="w-full h-full object-contain" controls />)}<button onClick={() => setMedia(null)} className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 shadow-sm"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button></div>)}
       <div className="flex space-x-3 pt-4"><button onClick={onCancel} className="flex-1 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button><button onClick={() => onSubmit(symptom, media || undefined)} disabled={!symptom} className="flex-1 py-2 bg-orange-600 rounded-md text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50">提交咨询</button></div>
    </div>
  );
};

// --- Main Component ---

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
    initialPrompt, 
    initialHistory, 
    activeCaseId: propActiveCaseId, 
    allPosts, 
    categories, 
    onBack, 
    onViewPost, 
    userProfile, 
    onNewPost,
    onPostCreationStart,
    onPostCreationEnd,
    onPostDiagnosisUpdate
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  
  // Sidebar related posts with match score
  const [relatedPosts, setRelatedPosts] = useState<PetPost[]>([]);
  
  // Session accumulated keywords for realtime search
  const [sessionKeywords, setSessionKeywords] = useState<string[]>([]);
  
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Media State
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string, type: 'image' | 'video', file: File } | null>(null);

  // Profile State
  const [profiles, setProfiles] = useState<PetProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<PetProfile | null>(null);
  const [profilesLoaded, setProfilesLoaded] = useState(false); 
  
  // Case State - Local version of activeCaseId to manage updates
  const [activeCaseId, setActiveCaseId] = useState<string | undefined>(propActiveCaseId);

  // Ref for latest profiles to solve async closure staleness
  const profilesRef = useRef(profiles);
  // We manually update this ref in updateProfiles to ensure sync access, 
  // but we keep this effect as a fallback for external updates.
  useEffect(() => {
    profilesRef.current = profiles;
  }, [profiles]);

  // View State for Profile Details
  const [showProfileDetail, setShowProfileDetail] = useState(false);
  const [isAddingRecord, setIsAddingRecord] = useState(false);

  // Location State
  const [locationStatus, setLocationStatus] = useState<'prompt' | 'loading' | 'success' | 'error'>('prompt');
  
  // Privacy Mode
  const [privacyMode, setPrivacyMode] = useState<'original' | 'private'>('original');

  // Input Ref for file
  const chatFileInputRef = useRef<HTMLInputElement>(null);

  // Resize Logic (Horizontal)
  const getInitialWidth = () => {
    // Check if running in browser
    if (typeof window !== 'undefined') {
        return window.innerWidth * 0.33;
    }
    return 350; // default fallback
  };

  const [sidebarWidth, setSidebarWidth] = useState(getInitialWidth());
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Resize Logic (Vertical - Right Panel)
  const [rightPanelRatio, setRightPanelRatio] = useState(0.6); 
  const [isResizingVertical, setIsResizingVertical] = useState(false);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  // Load profiles on mount & Migrate data structure if needed
  useEffect(() => {
    const savedProfiles = localStorage.getItem('pet_profiles');
    const lastActiveId = localStorage.getItem('last_active_profile_id');

    if (savedProfiles) {
      try {
        let parsed = JSON.parse(savedProfiles);
        parsed = parsed.map((p: any) => ({
          ...p,
          records: Array.isArray(p.records) ? p.records : []
        }));
        // Directly set ref and state
        setProfiles(parsed);
        profilesRef.current = parsed;
        
        if (parsed.length > 0) {
          // If we have a propActiveCaseId, we usually want to load the profile that owns that case.
          // But for now, we rely on lastActiveId logic or default.
          const restored = lastActiveId ? parsed.find((p: any) => p.id === lastActiveId) : parsed[0];
          setActiveProfile(restored || parsed[0]);
        }
      } catch (e) {
        console.error("Failed to load profiles", e);
      }
    }
    setProfilesLoaded(true);

    const hasLocationPerm = localStorage.getItem('geo_permission_granted');
    if (hasLocationPerm === 'true') {
      setLocationStatus('success');
    }
  }, []);

  // Update local activeCaseId when prop changes
  useEffect(() => {
      setActiveCaseId(propActiveCaseId);
  }, [propActiveCaseId]);

  // Enhanced Matching Algorithm
  const calculateMatches = (posts: PetPost[], keywords: string[], profileOverride: PetProfile | null = activeProfile) => {
    const allKeywords = Array.from(new Set([...sessionKeywords, ...keywords]));
    
    // 1. Strict Species Filtering
    // Only candidates of the same species are considered.
    let candidatePosts: PetPost[] = [];
    
    if (profileOverride) {
       // Exact match on 'type' (e.g. 狗, 猫)
       candidatePosts = posts.filter(p => p.tags.includes(profileOverride.type));
    } else {
       // If no profile, try to infer species from keywords or allow all if unclear
       const typeKeyword = allKeywords.find(k => ['猫', '狗', '鸟', '鱼', '兔子', '仓鼠', '乌龟', '其他'].includes(k));
       if (typeKeyword) {
          candidatePosts = posts.filter(p => p.tags.includes(typeKeyword));
       } else {
          // Fallback: search all if we can't determine species
          candidatePosts = posts;
       }
    }

    // If no specific keywords (just species filter), return latest or random
    if (!allKeywords || allKeywords.length === 0) {
        return candidatePosts.slice(0, 10);
    }

    // 2. Formula-based Scoring
    const scored = candidatePosts.map(post => {
      let score = 0; 
      // let reasons: string[] = [];
      const lowerKeywords = allKeywords.map(k => k.toLowerCase());
      const titleDesc = (post.title + post.description).toLowerCase();
      const tags = post.tags.map(t => t.toLowerCase());

      // A. Species Match (Base Score: 20)
      // Since we filtered, this is guaranteed 20 points for candidates
      score += 20;

      // B. Breed Match (Weighted: 30)
      if (profileOverride && tags.includes(profileOverride.breed.toLowerCase())) {
         score += 30;
      } else {
         // Maybe match breed from keywords if no active profile
         const hasBreedKeyword = lowerKeywords.some(k => tags.includes(k) && k !== profileOverride?.type);
         if(hasBreedKeyword && !profileOverride) {
             score += 30;
         }
      }

      // C. Symptoms/Keywords Match (Weighted: up to 50)
      let keywordHits = 0;
      lowerKeywords.forEach(k => {
        // Skip type/breed keywords to count only symptoms/conditions
        if (k === profileOverride?.type || k === profileOverride?.breed) return; 
        if (titleDesc.includes(k) || tags.includes(k)) keywordHits++;
      });
      
      const symptomScore = Math.min(50, keywordHits * 10); // 10 points per hit, max 50
      if (symptomScore > 0) {
         score += symptomScore;
      }

      // Final Score Cap
      score = Math.min(99, score);
      
      return { 
          ...post, 
          matchScore: score, 
          matchReason: '' // Cleared reason as requested
      };
    });

    // Filter out low scores and Sort
    const filtered = scored.filter(p => p.matchScore && p.matchScore > 25); 
    filtered.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    
    // Fallback if no high matches found
    return filtered.length > 0 ? filtered : candidatePosts.slice(0, 5).map(p => ({
        ...p, 
        matchScore: 20, 
        matchReason: ''
    })); 
  };

  // Initialize Chat Flow
  useEffect(() => {
    // Priority 1: If history is passed (from record/post), load it.
    if (initialHistory && initialHistory.length > 0) {
        setMessages(initialHistory);
        return;
    }
    // Wait for profiles to be ready
    if (!profilesLoaded) return;

    // Priority 2: New case context (ID present but no history).
    if (initialPrompt && activeCaseId && messages.length === 0 && activeProfile) {
        const initMsgs: ChatMessage[] = [];
        // Fake user message for context
        const userMsg: ChatMessage = {
             id: 'user-symptom-' + Date.now(),
             role: 'user',
             type: 'text',
             text: initialPrompt
        };
        initMsgs.push(userMsg);
        setMessages(initMsgs);
        // Trigger AI response immediately
        handleSendMessage(initialPrompt, undefined, false, activeProfile, undefined, activeCaseId);
        return;
    }

    // Priority 3: Default Empty Chat
    if (messages.length === 0) {
        const initialMsgs: ChatMessage[] = [];
        if (activeProfile) {
            // Existing Profile: Text + Intake Card
             initialMsgs.push({
                id: 'system-welcome-back',
                role: 'model',
                type: 'text',
                text: `${activeProfile.name}你好，请描述你遇到的问题，我会尽力帮助你~`
            });
            initialMsgs.push({
                id: 'system-intake-existing',
                role: 'model',
                type: 'intake-card',
                text: '请确认档案或描述新症状'
            });

            // Pass activeProfile explicitly to ensure match calculation works with current state
            const initialMatches = calculateMatches(allPosts, [activeProfile.type, activeProfile.breed], activeProfile);
            setRelatedPosts(initialMatches);
        } else {
            // New Profile: Text + Intake Card
            initialMsgs.push({
              id: 'system-welcome-new',
              role: 'model',
              type: 'text',
              text: '请完善您的爱宠病例，以便进行AI问诊~'
            });
            initialMsgs.push({
              id: 'system-intake',
              role: 'model',
              type: 'intake-card',
              text: '请填写爱宠档案，以便我为您提供更准确的诊断。'
            });
            setRelatedPosts([]);
        }
        setMessages(initialMsgs);
    }
  }, [profilesLoaded, activeProfile, initialHistory, initialPrompt, activeCaseId]);

  const updateProfiles = (newProfiles: PetProfile[]) => {
    setProfiles(newProfiles);
    // SYNC UPDATE: Manually update ref to ensure immediate availability in async functions
    profilesRef.current = newProfiles;
    localStorage.setItem('pet_profiles', JSON.stringify(newProfiles));
  };

  // Robust Save function that always uses the latest state from Ref
  const saveProfile = (profile: PetProfile) => {
    const currentProfiles = profilesRef.current;
    const existingIndex = currentProfiles.findIndex(p => p.id === profile.id);
    let updatedProfiles;
    if (existingIndex >= 0) {
       updatedProfiles = [...currentProfiles];
       updatedProfiles[existingIndex] = profile;
    } else {
       updatedProfiles = [...currentProfiles, profile];
    }
    updateProfiles(updatedProfiles);
    setActiveProfile(profile);
    localStorage.setItem('last_active_profile_id', profile.id);
    
    // Pass the new 'profile' object directly to calculateMatches
    const initialMatches = calculateMatches(allPosts, [profile.type, profile.breed, profile.description], profile);
    setRelatedPosts(initialMatches);
  };

  const handleSwitchProfile = (profile: PetProfile) => {
    if (activeProfile?.id === profile.id) {
       return;
    }
    setActiveProfile(profile);
    setActiveCaseId(undefined); // Reset active case on switch
    localStorage.setItem('last_active_profile_id', profile.id);
    setMessages([]);
    setSessionKeywords([]);
    // Pass the new profile explicitly
    const initialMatches = calculateMatches(allPosts, [profile.type, profile.breed, profile.description], profile);
    setRelatedPosts(initialMatches);
    setShowProfileDetail(false);
    setIsAddingRecord(false);
  };

  const handleNewProfileClick = () => {
    setActiveProfile(null);
    setShowProfileDetail(false);
    // Clearing dropdown handled in subcomponent
    setMessages([]);
    setRelatedPosts([]);
  };

  const handleRequestLocation = () => {
    setLocationStatus('loading');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setTimeout(() => {
            setLocationStatus('success');
            localStorage.setItem('geo_permission_granted', 'true');
          }, 1500);
        },
        (error) => {
          console.error("Location error", error);
          setLocationStatus('error');
        }
      );
    } else {
      setLocationStatus('error');
    }
  };

  const createPostFromContext = async (
    profile: PetProfile, 
    description: string, 
    media?: { uri: string, type: 'image' | 'video' },
    suggestedTitle?: string,
    caseId?: string,
    diagnosisData?: { condition: string, severity: 'low'|'medium'|'high'|'critical', summary: string, treatment_steps: string[] }
  ) => {
      // Strict check: If we are in an existing case context (based on initial prop), DO NOT create a new post.
      if (propActiveCaseId) {
          if (onPostCreationEnd) onPostCreationEnd();
          return;
      }

      let finalImageUri = "https://placehold.co/400x400?text=Pet+Consult";
      
      // Priority 1: Current Chat Media
      if (media?.type === 'image') {
         finalImageUri = media.uri;
      } 
      // Priority 2: Avatar
      else if (profile.mediaUri && profile.mediaUri.trim().length > 0 && !profile.mediaUri.includes('avataaars') && !profile.mediaUri.includes('placehold')) {
         finalImageUri = profile.mediaUri;
      } 
      // Priority 3: AI Generation
      else {
         try {
             const prompt = `${profile.breed} ${profile.type}, ${description.substring(0, 50)}`;
             finalImageUri = await generatePetImage(prompt);
         } catch (e) {
             finalImageUri = "https://placehold.co/400x400?text=AI+Generated";
         }
      }

      let title = suggestedTitle;
      if (!title) {
          title = `${profile.breed}${profile.type}病例咨询`; 
      }
      
      const finalDiagnosis: DiagnosisResult = diagnosisData ? {
          condition: diagnosisData.condition,
          severity: diagnosisData.severity,
          summary: diagnosisData.summary,
          treatment_steps: diagnosisData.treatment_steps,
          similar_cases: [] 
      } : {
          condition: "AI 分析中",
          severity: "medium",
          summary: "正在等待专业 AI 医生分析...",
          treatment_steps: [],
          similar_cases: []
      };

      const newPost: PetPost = {
          id: 'post-' + Date.now(),
          title: title,
          description: description,
          imageUri: finalImageUri,
          videoUri: media?.type === 'video' ? media.uri : undefined,
          author: userProfile.name,
          avatar: userProfile.avatar,
          likes: 0,
          usefulCount: 0,
          timestamp: Date.now(),
          tags: [profile.type, profile.breed, '求助', '咨询中'],
          diagnosis: finalDiagnosis,
          caseRecordId: caseId // Link post to the medical record
      };
      
      onNewPost(newPost);
  };

  const handleSendMessage = async (
    text: string, 
    media?: { uri: string, type: 'image' | 'video', file: File }, 
    shouldCreatePost: boolean = false,
    profileOverride?: PetProfile,
    postDescriptionOverride?: string,
    caseIdOverride?: string
  ) => {
    if (!text.trim() && !media) return;

    const currentProfile = profileOverride || activeProfile;
    let effectiveCaseId = caseIdOverride || activeCaseId;

    const newUserMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      type: 'text',
      text: text,
      imageUri: media?.type === 'image' ? media.uri : undefined,
      videoUri: media?.type === 'video' ? media.uri : undefined,
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setSelectedMedia(null);
    setIsTyping(true);

    if (effectiveCaseId && currentProfile) {
         const freshProfiles = profilesRef.current;
         const freshProfile = freshProfiles.find(p => p.id === currentProfile.id) || currentProfile;
         const updatedRecords = freshProfile.records.map(r => {
             if (r.id === effectiveCaseId) {
                 const existing = r.chatHistory || [];
                 return { ...r, chatHistory: [...existing, newUserMsg] };
             }
             return r;
         });
         saveProfile({ ...freshProfile, records: updatedRecords });
    }

    // Trigger loading state immediately if we are starting post creation
    const isCreatingPost = shouldCreatePost && currentProfile && privacyMode === 'original' && !effectiveCaseId && !propActiveCaseId;
    if (isCreatingPost) {
       if (onPostCreationStart) onPostCreationStart();
    }

    const tempKeywords = text.match(/[\u4e00-\u9fa5]{2,}/g) || [];
    if (tempKeywords.length > 0) {
       const updatedSession = Array.from(new Set([...sessionKeywords, ...tempKeywords]));
       setSessionKeywords(updatedSession);
       
       const searchKeywords = [...updatedSession];
       if (currentProfile) {
          searchKeywords.push(currentProfile.type);
          searchKeywords.push(currentProfile.breed);
       }
       // Pass currentProfile to ensure strict species matching even here
       const matches = calculateMatches(allPosts, searchKeywords, currentProfile);
       setRelatedPosts(matches);
    }

    try {
      let systemContext = "";
      if (currentProfile) {
        const age = currentProfile.birthDate ? calculateAge(currentProfile.birthDate) : currentProfile.age;
        systemContext = `Context: User is asking about a ${age} old ${currentProfile.breed} ${currentProfile.type} named ${currentProfile.name}. Description: ${currentProfile.description}.`;
      }

      const topRelated = relatedPosts.slice(0, 3).map(p => 
        `Case: ${p.title} (Diagnosis: ${p.diagnosis?.condition || 'None'}, Severity: ${p.diagnosis?.severity || 'Unknown'})`
      ).join('; ');
      
      if (topRelated) {
        systemContext += `\nReferenced Similar Cases: ${topRelated}`;
      }

      const history = messages
        .filter(m => m.role !== 'system' && m.type !== 'intake-card')
        .map(m => {
          let textContent = m.text;
          if (!textContent.trim() && (m.imageUri || m.videoUri)) {
             textContent = "[用户上传了图片/视频]";
          }
          return {
             role: m.role,
             parts: [{ text: textContent }] 
          };
        })
        .filter(h => h.parts[0].text.trim().length > 0);
      
      let mediaData = undefined;
      if (media) {
         const reader = new FileReader();
         const base64Promise = new Promise<string>((resolve) => {
           reader.onload = () => resolve(reader.result as string);
           reader.readAsDataURL(media.file);
         });
         const base64Full = await base64Promise;
         mediaData = {
           data: base64Full.split(',')[1],
           mimeType: media.file.type
         };
      }

      const response = await sendChatMessage(history, (systemContext ? systemContext + "\n" : "") + text, mediaData);

      const aiMsg: ChatMessage = {
        id: 'ai-msg-' + Date.now(),
        role: 'model',
        type: 'text',
        text: response.text
      };

      setMessages(prev => [...prev, aiMsg]);
      
      if (currentProfile) {
         const freshProfiles = profilesRef.current;
         const freshProfile = freshProfiles.find(p => p.id === currentProfile.id) || currentProfile;
         
         if (effectiveCaseId) {
             const updatedRecords = freshProfile.records.map(r => {
                 if (r.id === effectiveCaseId) {
                     const existingHistory = r.chatHistory || [];
                     // Prefer AI medical update diagnosis, fallback to post diagnosis condition, then existing
                     const newDiagnosis = response.medicalUpdate?.diagnosis || response.postDiagnosis?.condition || r.diagnosis;
                     return { 
                         ...r, 
                         chatHistory: [...existingHistory, aiMsg],
                         diagnosis: newDiagnosis
                     };
                 }
                 return r;
             });
             saveProfile({ ...freshProfile, records: updatedRecords });

             if ((response.medicalUpdate || response.postDiagnosis) && onPostDiagnosisUpdate) {
                const diagData: DiagnosisResult = response.postDiagnosis ? {
                    condition: response.postDiagnosis.condition,
                    severity: response.postDiagnosis.severity,
                    summary: response.postDiagnosis.summary,
                    treatment_steps: response.postDiagnosis.treatment_steps,
                    similar_cases: []
                } : {
                    condition: response.medicalUpdate?.diagnosis || '诊断更新',
                    severity: 'medium', 
                    summary: response.medicalUpdate?.symptom || 'AI 更新了病情记录',
                    treatment_steps: [],
                    similar_cases: []
                };
                
                const newDescription = response.medicalUpdate?.symptom || text;
                onPostDiagnosisUpdate(effectiveCaseId, diagData, newDescription);
             }

         } else {
             const newRecordId = Date.now().toString();
             effectiveCaseId = newRecordId;
             setActiveCaseId(newRecordId); 

             // For new records, also check postDiagnosis for condition
             const newRecord: CaseRecord = {
                id: newRecordId,
                timestamp: Date.now(),
                symptom: response.medicalUpdate?.symptom || text.substring(0, 50),
                diagnosis: response.medicalUpdate?.diagnosis || response.postDiagnosis?.condition,
                aiGenerated: true,
                chatHistory: [newUserMsg, aiMsg] 
             };
             const updatedProfile = {
                ...freshProfile,
                records: [newRecord, ...freshProfile.records]
             };
             saveProfile(updatedProfile);
         }
      }

      if (response.keywords && response.keywords.length > 0) {
        const updatedSession = Array.from(new Set([...sessionKeywords, ...response.keywords]));
        setSessionKeywords(updatedSession);
        
        const searchKeywords = [...updatedSession];
        if (currentProfile) {
          searchKeywords.push(currentProfile.type);
          searchKeywords.push(currentProfile.breed);
        }
        // Pass currentProfile to calculateMatches
        const matches = calculateMatches(allPosts, searchKeywords, currentProfile);
        setRelatedPosts(matches);
      }

      if (response.profileUpdate && currentProfile) {
         const freshProfiles = profilesRef.current;
         const freshProfile = freshProfiles.find(p => p.id === currentProfile.id) || currentProfile;
         const updatedProfile = { ...freshProfile, ...response.profileUpdate };
         saveProfile(updatedProfile);
      }
      
      // Post Creation Execution
      if (isCreatingPost && currentProfile) {
         // Execute even if response was partial, as long as we have a caseId now
         await createPostFromContext(
             currentProfile, 
             postDescriptionOverride || text, 
             media, 
             response.suggestedPostTitle,
             effectiveCaseId, 
             response.postDiagnosis 
         );
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        type: 'text',
        text: "抱歉，我遇到了一些问题，请稍后再试。"
      }]);
      // Ensure loading state is cleared even on error
      if (isCreatingPost && onPostCreationEnd) onPostCreationEnd();
    } finally {
      setIsTyping(false);
    }
  };

  const handleIntakeSubmit = (newProfile: PetProfile, symptom: string, media: any) => {
      saveProfile(newProfile);

      if (!activeProfile) {
          const welcomeMsg: ChatMessage = {
              id: 'system-welcome-new-' + Date.now(),
              role: 'model',
              type: 'text',
              text: `欢迎${newProfile.name}进行AI问诊咨询，希望我能帮到您~`
          };
          setMessages(prev => [...prev, welcomeMsg]);
      }

      const contextMsg = activeProfile 
         ? `(档案已更新) 我的宠物是${newProfile.breed}，名字叫${newProfile.name}，性别${newProfile.gender}，年龄${newProfile.age}。` 
         : `我的宠物是${newProfile.breed}，名字叫${newProfile.name}，性别${newProfile.gender}，年龄${newProfile.age}。`;
         
      const symptomMsg = symptom ? `症状是：${symptom}` : "";

      if (symptomMsg) {
          handleSendMessage(`${contextMsg} ${symptomMsg}`, media || undefined, true, newProfile, symptom);
      }
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        setSelectedMedia({
          uri: ev.target?.result as string,
          type,
          file
        });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleAddNewCase = (symptom: string, media?: { uri: string, type: 'image' | 'video', file: File }) => {
    if (!activeProfile) return;
    
    // Create new record explicitly first
    const newRecordId = Date.now().toString();
    const newRecord: CaseRecord = {
      id: newRecordId,
      timestamp: Date.now(),
      symptom: symptom,
      mediaUri: media?.uri,
      chatHistory: [] // Will be populated by handleSendMessage
    };
    
    // Save profile with new record
    const currentProfiles = profilesRef.current;
    const freshProfile = currentProfiles.find(p => p.id === activeProfile.id) || activeProfile;
    const updatedProfile = {
      ...freshProfile,
      records: [newRecord, ...(freshProfile.records || [])]
    };
    saveProfile(updatedProfile);
    
    // SET ACTIVE CASE ID
    setActiveCaseId(newRecordId);
    
    setIsAddingRecord(false);
    setShowProfileDetail(false);
    
    const separatorMsg: ChatMessage = {
      id: 'system-' + Date.now(),
      role: 'model',
      type: 'text',
      text: `--- 新增病例记录: ${new Date().toLocaleDateString()} ---\n已记录症状: "${symptom}". 我正在分析...`
    };
    setMessages(prev => [...prev, separatorMsg]);
    
    // Call sendMessage with the NEW case ID to ensure linking
    handleSendMessage(`我的宠物出现新症状：${symptom}`, media, true, undefined, symptom, newRecordId); 
  };
  
  const handleSuggestionSelect = (text: string, action?: 'upload') => {
      if (action === 'upload') {
          chatFileInputRef.current?.click();
      } else {
          setInputValue(text);
      }
  };

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const startVerticalResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingVertical(true);
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  };

  const stopResizing = () => {
    setIsResizing(false);
    setIsResizingVertical(false);
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
  };

  const resize = (mouseMoveEvent: MouseEvent) => {
    if (isResizing && containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const totalWidth = containerRect.width;
      const minWidth = totalWidth * 0.33;
      const maxWidth = totalWidth * 0.66;
      let newWidth = mouseMoveEvent.clientX - containerRect.left;
      if (newWidth < minWidth) newWidth = minWidth;
      if (newWidth > maxWidth) newWidth = maxWidth;
      setSidebarWidth(newWidth);
    }

    if (isResizingVertical && rightPanelRef.current) {
      const rect = rightPanelRef.current.getBoundingClientRect();
      const relativeY = mouseMoveEvent.clientY - rect.top;
      let newRatio = relativeY / rect.height;
      if (newRatio < 0.33) newRatio = 0.33;
      if (newRatio > 0.66) newRatio = 0.66;
      setRightPanelRatio(newRatio);
    }
  };

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing, isResizingVertical]);

  return (
    <div ref={containerRef} className="flex h-[calc(100vh-64px)] overflow-hidden bg-white relative">
      <div style={{ width: sidebarWidth }} className="flex flex-col border-r border-gray-200 flex-shrink-0 relative bg-gray-50">
        {showProfileDetail && (
            <div className="absolute inset-0 bg-white z-50 flex flex-col animate-fade-in shadow-xl">
                 <div className="bg-white px-4 py-3 flex justify-between items-center border-b border-gray-100 z-10 shadow-sm">
                    <div className="flex items-center space-x-2">
                        <button onClick={() => { setShowProfileDetail(false); setIsAddingRecord(false); }} className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <h3 className="font-bold text-gray-800 text-lg">爱宠档案详情</h3>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    <div className="text-center">
                        <img src={activeProfile?.mediaUri || "https://placehold.co/100"} className="w-24 h-24 rounded-full mx-auto mb-4 object-cover" />
                        <h2 className="text-2xl font-bold">{activeProfile?.name}</h2>
                        <p className="text-gray-500">{activeProfile?.breed} · {activeProfile?.age}</p>
                        <div className="mt-6 text-left">
                            <h3 className="font-bold mb-2">病例记录</h3>
                            {activeProfile?.records.map(r => (
                                <div key={r.id} className="bg-white p-3 rounded mb-2 shadow-sm border border-gray-100">
                                    <div className="text-xs text-gray-400">{new Date(r.timestamp).toLocaleDateString()}</div>
                                    <div>{r.symptom}</div>
                                </div>
                            ))}
                             <button onClick={() => setIsAddingRecord(true)} className="mt-4 w-full py-2 bg-orange-600 text-white rounded-lg">记录新病情</button>
                        </div>
                    </div>
                     {isAddingRecord && (
                        <div className="mt-6 border-t pt-4">
                            <h3 className="font-bold mb-2">新增记录</h3>
                             <NewCaseForm 
                                onCancel={() => setIsAddingRecord(false)}
                                onSubmit={(s, m) => handleAddNewCase(s, m)}
                             />
                        </div>
                    )}
                </div>
            </div>
        )}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white z-10">
          <div className="flex items-center space-x-2"><div className="bg-orange-100 p-2 rounded-lg"><span className="text-xl">🤖</span></div><div><h2 className="font-bold text-gray-800">AI 问诊室</h2><p className="text-xs text-gray-500">实时分析 · 智能匹配病例</p></div></div>
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button>
        </div>
        
        <StickyProfileHeader 
          activeProfile={activeProfile}
          profiles={profiles}
          onProfileClick={() => { setShowProfileDetail(true); setIsAddingRecord(false); }}
          onSwitchProfile={handleSwitchProfile}
          onNewProfile={handleNewProfileClick}
        />

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg) => {
            if (msg.type === 'intake-card') { 
                return (
                    <IntakeCard 
                        key={msg.id}
                        activeProfile={activeProfile}
                        profiles={profiles}
                        categories={categories}
                        initialPrompt={initialPrompt}
                        onCancel={() => { setActiveProfile(profiles[0]); setShowProfileDetail(false); }}
                        onSubmit={handleIntakeSubmit}
                    />
                ); 
            }
            return (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${msg.role === 'user' ? 'bg-orange-500 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'}`}>
                  {msg.imageUri && (<img src={msg.imageUri} alt="upload" className="mb-2 rounded-lg max-h-48 object-cover border border-white/20" />)}
                  {msg.videoUri && (<video src={msg.videoUri} controls className="mb-2 rounded-lg max-h-48 object-cover border border-white/20" />)}
                  <div className="text-sm leading-relaxed whitespace-pre-wrap prose prose-sm max-w-none">{msg.text}</div>
                </div>
              </div>
            );
          })}
          {isTyping && (<div className="flex justify-start"><div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none p-3 shadow-sm"><div className="flex space-x-1"><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div></div></div></div>)}
          <div ref={messagesEndRef} />
        </div>
        <div className="bg-white border-t border-gray-200">
           <div className="bg-orange-50/50 px-4 py-1.5 flex items-center justify-center text-[10px] text-orange-800/80 border-b border-orange-50"><svg className="w-3 h-3 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>免责声明：AI 问诊建议仅供参考，不具医疗效力。急重症请立即前往线下医院就诊。</div>
           <div className="px-4 py-2 flex items-center justify-between border-b border-gray-100 bg-gray-50/30">
              <span className="text-[10px] text-gray-500">💡 您的问诊记录将默认以帖子形式公开，助人自助。</span>
              <div className="flex bg-gray-200/50 p-0.5 rounded-lg">
                  <button onClick={() => setPrivacyMode('original')} className={`px-2 py-1 text-[10px] rounded-md font-medium transition-all ${privacyMode === 'original' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-600'}`}>原始版本 (公开)</button>
                  <button onClick={() => setPrivacyMode('private')} className={`px-2 py-1 text-[10px] rounded-md font-medium transition-all ${privacyMode === 'private' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-600'}`}>AI隐私化版本</button>
              </div>
           </div>
           <div className="p-3">
              {activeProfile && !isTyping && (<SuggestionChips activeProfile={activeProfile} onSelect={handleSuggestionSelect} />)}
              {selectedMedia && (<div className="flex items-center mb-2 bg-gray-100 rounded-lg p-2 relative">{selectedMedia.type === 'image' ? (<img src={selectedMedia.uri} className="h-10 w-10 object-cover rounded" alt="prev" />) : (<video src={selectedMedia.uri} className="h-10 w-10 object-cover rounded" />)}<span className="text-xs ml-2 text-gray-500 truncate max-w-[200px]">{selectedMedia.file.name}</span><button onClick={() => setSelectedMedia(null)} className="absolute right-2 text-gray-400 hover:text-gray-600">✕</button></div>)}
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                    <label className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-full cursor-pointer transition-colors" title="上传图片"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg><input ref={chatFileInputRef} type="file" className="hidden" accept="image/*" onChange={(e) => handleMediaSelect(e, 'image')} /></label>
                    <label className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-full cursor-pointer transition-colors" title="上传视频"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg><input type="file" className="hidden" accept="video/*" onChange={(e) => handleMediaSelect(e, 'video')} /></label>
                </div>
                <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue, selectedMedia || undefined)} placeholder="输入症状或问题..." className="flex-1 bg-gray-100 text-gray-900 placeholder-gray-500 border-0 rounded-full px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm" disabled={isTyping} />
                <button onClick={() => handleSendMessage(inputValue, selectedMedia || undefined)} disabled={(!inputValue.trim() && !selectedMedia) || isTyping} className={`p-2 rounded-full transition-colors ${(inputValue.trim() || selectedMedia) && !isTyping ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-90" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg></button>
              </div>
           </div>
        </div>
      </div>
      <div onMouseDown={startResizing} className={`w-1 cursor-col-resize hover:bg-orange-400 transition-colors z-20 flex flex-col justify-center items-center ${isResizing ? 'bg-orange-500' : 'bg-gray-200'}`}><div className="h-8 w-1 bg-gray-400 rounded-full"></div></div>
      <div ref={rightPanelRef} className="flex-1 bg-white flex flex-col min-w-0 h-full relative">
         <div style={{ height: `${rightPanelRatio * 100}%` }} className="flex flex-col min-h-0">
             <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white flex-shrink-0"><h3 className="font-bold text-gray-800 flex items-center"><span className="mr-2 text-xl">🔍</span> 关联案例匹配</h3><span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">AI 实时匹配</span></div>
             <div className="flex-1 overflow-y-auto p-4 bg-gray-50">{relatedPosts.length > 0 ? (<div className="space-y-3">{relatedPosts.map((post) => (<SidePostItem key={post.id} post={post} onClick={() => onViewPost(post)} />))}</div>) : (<div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2 opacity-60"><svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg><p className="text-sm">暂无相关推荐</p></div>)}</div>
         </div>
         <div onMouseDown={startVerticalResize} className={`h-1 cursor-row-resize hover:bg-orange-400 transition-colors z-30 w-full flex justify-center items-center ${isResizingVertical ? 'bg-orange-500' : 'bg-gray-200'}`}><div className="w-8 h-1 bg-gray-400 rounded-full"></div></div>
         <div style={{ height: `${(1 - rightPanelRatio) * 100}%` }} className="flex flex-col min-h-0 bg-white">
             <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white flex-shrink-0"><h3 className="font-bold text-gray-800 flex items-center"><span className="mr-2 text-xl">🏥</span> 周边宠物医院</h3>{locationStatus === 'success' && (<span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">已定位</span>)}</div>
             <div className="flex-1 overflow-y-auto p-4 bg-white">
               {locationStatus === 'success' ? (<div className="space-y-3 animate-fade-in">{MOCK_HOSPITALS.map(hospital => (<div key={hospital.id} className="flex space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100 group"><img src={hospital.imageUri} className="w-16 h-16 rounded-lg object-cover bg-gray-200" alt={hospital.name} /><div className="flex-1 min-w-0"><div className="flex justify-between items-start"><h4 className="text-sm font-bold text-gray-800 truncate">{hospital.name}</h4></div><div className="flex items-center justify-between mt-1"><p className="text-xs text-gray-500 flex items-center truncate max-w-[70%]">{hospital.distance} · {hospital.address}</p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name + " " + hospital.address)}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 p-1" title="导航"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg></a></div><div className="flex justify-between items-center mt-2"><div className="flex space-x-1">{hospital.tags.slice(0, 2).map(t => (<span key={t} className="text-[10px] bg-blue-50 text-blue-600 px-1 rounded border border-blue-100">{t}</span>))}</div><a href={`tel:${hospital.phone}`} className="text-xs font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded-full hover:bg-gray-200 transition-colors flex items-center"><svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>{hospital.phone}</a></div></div></div>))}</div>) : locationStatus === 'loading' ? (<div className="h-full flex flex-col items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mb-2"></div><p className="text-sm text-gray-500">正在搜索附近医院...</p></div>) : locationStatus === 'error' ? (<div className="h-full flex flex-col items-center justify-center text-center p-4"><p className="text-sm text-gray-500 mb-4">无法获取您的位置信息</p><button onClick={() => setLocationStatus('success')} className="text-sm text-orange-600 hover:text-orange-700 underline">查看默认推荐列表 &rarr;</button></div>) : (<div className="h-full flex flex-col items-center justify-center text-center p-6 bg-orange-50/30 rounded-xl border border-dashed border-orange-100"><div className="bg-white p-3 rounded-full shadow-sm mb-3"><svg className="w-6 h-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg></div><h4 className="font-bold text-gray-800 mb-1">查找最近的医院</h4><p className="text-xs text-gray-500 mb-4 max-w-[200px]">我们需要获取您的地理位置，以便为您推荐周边的宠物医院。</p><button onClick={handleRequestLocation} className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-full hover:bg-gray-800 shadow-md transition-transform active:scale-95">授权获取位置</button></div>)}
             </div>
         </div>
      </div>
    </div>
  );
};

export default ChatInterface;