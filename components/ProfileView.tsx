
import React, { useEffect, useState, useRef } from 'react';
import { PetProfile, UserProfile, CaseRecord, PetPost, ChatSession } from '../types';
import { CATEGORIES } from '../data/constants';
import PostCard from './PostCard';
import { generatePetImage } from '../services/geminiService';

interface ProfileViewProps {
  onBack: () => void;
  onConsultClick: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  allPosts: PetPost[];
  chatSessions: ChatSession[];
  onOpenChat: (session: ChatSession) => void;
  onOpenChatWithHistory: (profileId: string, caseRecordId: string, history: any[], symptom?: string) => void;
  onViewPost: (post: PetPost) => void;
  onPostUpdate: (postId: string, content: string) => void;
  isGeneratingPost?: boolean;
  initialTab?: 'pets' | 'posts' | 'messages';
}

interface PetCardProps {
  profile: PetProfile;
  onEdit: (profile: PetProfile) => void;
  onConsult: () => void;
  onOpenChat: (profileId: string, recordId: string, history: any[], symptom?: string) => void;
}

const PetCard: React.FC<PetCardProps> = ({ 
  profile, 
  onEdit, 
  onConsult, 
  onOpenChat
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Sort records by time desc
  const sortedRecords = [...profile.records].sort((a,b) => b.timestamp - a.timestamp);
  const displayRecords = isExpanded ? sortedRecords : sortedRecords.slice(0, 2);

  // Helper for Gender Icon/Text
  const getGenderDisplay = (g?: string) => {
      if (g === '男生') return { text: '男生', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: '♂' };
      if (g === '女生') return { text: '女生', color: 'bg-pink-50 text-pink-600 border-pink-100', icon: '♀' };
      return { text: '未知', color: 'bg-gray-50 text-gray-600 border-gray-100', icon: '?' };
  };
  const genderInfo = getGenderDisplay(profile.gender);

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6 transition-all hover:shadow-md group relative overflow-hidden">
       {/* Top Decoration */}
       <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-bl-full -mr-10 -mt-10 opacity-50 pointer-events-none"></div>

       <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center space-x-4">
             <div className="relative group/img cursor-pointer" onClick={() => onEdit(profile)}>
                <img src={profile.mediaUri || `https://loremflickr.com/200/200/${profile.type === '猫' ? 'cat' : 'dog'}`} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md bg-gray-50" alt={profile.name} />
                <div className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-sm border border-gray-100">
                    <span className="text-sm">{profile.type === '狗' ? '🐶' : profile.type === '猫' ? '🐱' : '🐾'}</span>
                </div>
             </div>
             <div>
                <div className="flex items-center">
                    <h3 className="font-bold text-lg text-gray-900 mr-2">{profile.name}</h3>
                    <button onClick={() => onEdit(profile)} className="text-gray-300 hover:text-orange-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                </div>
                {/* Updated Tags Order: Type -> Breed -> Gender -> Age */}
                <div className="flex flex-wrap gap-2 mt-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 border border-orange-100">{profile.type}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">{profile.breed}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${genderInfo.color}`}>{genderInfo.icon} {genderInfo.text}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-100">{profile.age}</span>
                </div>
             </div>
          </div>
       </div>

       {/* Medical Records Section */}
       <div className="mt-5 bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
           <div className="flex justify-between items-center mb-3">
               <h4 className="text-xs font-bold text-gray-600 flex items-center uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 bg-orange-400 rounded-full mr-2"></span>
                  病例记录 ({profile.records.length})
               </h4>
               {profile.records.length > 2 && (
                  <button onClick={() => setIsExpanded(!isExpanded)} className="text-[10px] text-orange-600 hover:text-orange-700 font-medium">
                      {isExpanded ? '收起' : '展开'}
                  </button>
               )}
           </div>
           
           {profile.records.length > 0 ? (
               <div className="space-y-2">
                  {displayRecords.map(record => (
                      <div key={record.id} onClick={() => onOpenChat(profile.id, record.id, record.chatHistory || [], record.symptom)} className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-sm hover:border-orange-300 cursor-pointer transition-all flex justify-between items-center group/item">
                         <div className="flex-1 min-w-0 pr-3">
                            <div className="flex items-baseline space-x-2 mb-0.5">
                                <span className="text-[10px] text-gray-400 font-mono">{new Date(record.timestamp).toLocaleDateString()}</span>
                                <span className="text-xs font-bold text-gray-800 truncate">{record.symptom}</span>
                            </div>
                            <div className="text-[10px] text-gray-500 truncate">
                               诊断: {record.diagnosis || '待确诊'}
                            </div>
                         </div>
                         <svg className="w-3.5 h-3.5 text-gray-300 group-hover/item:text-orange-500 transform group-hover/item:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </div>
                  ))}
               </div>
           ) : (
               <div className="text-center py-4">
                   <p className="text-[10px] text-gray-400">暂无记录，点击右上角编辑可添加</p>
               </div>
           )}
       </div>
    </div>
  );
};

const ProfileView: React.FC<ProfileViewProps> = ({ 
  onBack, 
  onConsultClick, 
  userProfile, 
  onUpdateProfile, 
  allPosts, 
  chatSessions, 
  onOpenChat, 
  onOpenChatWithHistory, 
  onViewPost, 
  onPostUpdate, 
  isGeneratingPost, 
  initialTab = 'pets' 
}) => {
  const [activeTab, setActiveTab] = useState<'pets' | 'posts' | 'messages'>(initialTab);
  const [profiles, setProfiles] = useState<PetProfile[]>([]);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [tempUserName, setTempUserName] = useState(userProfile.name);
  const [tempAvatar, setTempAvatar] = useState(userProfile.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<PetProfile | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('pet_profiles');
    if (saved) {
      try {
        setProfiles(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  const saveUserEdit = () => {
    onUpdateProfile({ ...userProfile, name: tempUserName, avatar: tempAvatar });
    setIsEditingUser(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setTempAvatar(ev.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const myPosts = allPosts.filter(p => p.author === userProfile.name);

  const handleSavePet = (newPet: PetProfile) => {
      const existingIdx = profiles.findIndex(p => p.id === newPet.id);
      let newProfiles;
      if (existingIdx >= 0) {
          newProfiles = [...profiles];
          newProfiles[existingIdx] = newPet;
      } else {
          newProfiles = [...profiles, newPet];
      }
      setProfiles(newProfiles);
      localStorage.setItem('pet_profiles', JSON.stringify(newProfiles));
      setIsModalOpen(false);
      setEditingProfile(null);
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 pb-24">
       
       {/* User Profile Card - Compact Redesign */}
       <div className="bg-white rounded-3xl shadow-lg shadow-orange-100/50 border border-white mb-8 overflow-hidden relative group">
          {/* Cover Banner - Reduced Height */}
          <div className="h-32 bg-gradient-to-r from-orange-300 via-amber-300 to-yellow-200 relative overflow-hidden">
             <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
             <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
          </div>
          
          {/* Compact Info Section */}
          <div className="px-6 pb-6 relative flex flex-col items-center -mt-14">
             {/* Avatar - Reduced Size */}
             <div className="relative mb-3 group/avatar">
                <div className="p-1 bg-white rounded-full shadow-md">
                    <img 
                      src={isEditingUser ? tempAvatar : userProfile.avatar} 
                      className="w-28 h-28 rounded-full object-cover bg-gray-100 border-4 border-white" 
                      alt="avatar" 
                    />
                </div>
                {isEditingUser && (
                   <div 
                     className="absolute bottom-1 right-1 bg-white rounded-full p-2 shadow-lg border border-gray-100 cursor-pointer hover:text-orange-600 hover:bg-orange-50 transition-colors z-10" 
                     onClick={() => fileInputRef.current?.click()}
                   >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                   </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
             </div>
             
             {/* Name & Stats */}
             <div className="text-center w-full max-w-sm">
                {isEditingUser ? (
                   <input 
                     value={tempUserName} 
                     onChange={(e) => setTempUserName(e.target.value)}
                     className="text-2xl font-bold text-gray-900 border-b-2 border-orange-300 focus:outline-none bg-transparent text-center w-full pb-1 mb-2"
                     autoFocus
                   />
                ) : (
                   <h1 className="text-2xl font-extrabold text-gray-900 mb-2 tracking-tight">{userProfile.name}</h1>
                )}
                
                <div className="flex items-center justify-center space-x-2 text-xs mb-5">
                   <div className="bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full border border-orange-100 font-medium">
                      {userProfile.joinYear} 加入
                   </div>
                   <div className="bg-yellow-50 text-yellow-700 px-2.5 py-0.5 rounded-full border border-yellow-100 font-medium">
                      资深铲屎官
                   </div>
                </div>

                {/* Edit Actions */}
                <div className="flex justify-center">
                    {isEditingUser ? (
                       <div className="flex gap-2">
                         <button onClick={saveUserEdit} className="px-6 py-1.5 bg-gray-900 text-white rounded-full text-xs font-bold hover:bg-gray-800 shadow transition-all">保存</button>
                         <button onClick={() => setIsEditingUser(false)} className="px-6 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-bold hover:bg-gray-200 transition-all">取消</button>
                       </div>
                    ) : (
                       <button onClick={() => setIsEditingUser(true)} className="px-4 py-1.5 bg-white border border-gray-200 text-gray-500 rounded-full text-xs font-bold hover:bg-gray-50 hover:text-gray-800 transition-all shadow-sm flex items-center group">
                          <svg className="w-3 h-3 mr-1.5 group-hover:text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          编辑资料
                       </button>
                    )}
                </div>
             </div>
          </div>
       </div>

       {/* Tabs - Centered & Refined */}
       <div className="flex justify-center border-b border-gray-200 mb-6 sticky top-16 z-20 bg-white/95 backdrop-blur pt-2">
          <div className="flex space-x-12">
            <button onClick={() => setActiveTab('pets')} className={`pb-3 px-2 text-sm font-bold transition-all relative ${activeTab === 'pets' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
                我的爱宠 <span className="ml-1 text-[10px] opacity-70 bg-gray-100 px-1.5 py-0.5 rounded-full">{profiles.length}</span>
                {activeTab === 'pets' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500 rounded-t-full"></div>}
            </button>
            <button onClick={() => setActiveTab('posts')} className={`pb-3 px-2 text-sm font-bold transition-all relative ${activeTab === 'posts' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
                我的帖子 <span className="ml-1 text-[10px] opacity-70 bg-gray-100 px-1.5 py-0.5 rounded-full">{myPosts.length}</span>
                {activeTab === 'posts' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500 rounded-t-full"></div>}
            </button>
            <button onClick={() => setActiveTab('messages')} className={`pb-3 px-2 text-sm font-bold transition-all relative ${activeTab === 'messages' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
                消息 <span className="ml-1 text-[10px] opacity-70 bg-gray-100 px-1.5 py-0.5 rounded-full">{chatSessions.length}</span>
                {activeTab === 'messages' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500 rounded-t-full"></div>}
            </button>
          </div>
       </div>

       {/* Tab Content */}
       <div className="animate-fade-in min-h-[400px]">
          {activeTab === 'pets' && (
             <div>
                {profiles.map(p => (
                  <PetCard 
                    key={p.id} 
                    profile={p} 
                    onEdit={(p) => { setEditingProfile(p); setIsModalOpen(true); }}
                    onConsult={onConsultClick}
                    onOpenChat={onOpenChatWithHistory}
                  />
                ))}
                
                {/* Add Profile Button */}
                <button 
                  onClick={() => { setEditingProfile(null); setIsModalOpen(true); }}
                  className="w-full py-6 border-2 border-dashed border-gray-200 rounded-3xl text-gray-400 font-bold hover:border-orange-300 hover:text-orange-500 hover:bg-orange-50/30 transition-all flex flex-col items-center justify-center group"
                >
                   <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center mb-2 group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors shadow-sm">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                   </div>
                   <span className="text-sm">新增爱宠档案</span>
                </button>
             </div>
          )}

          {activeTab === 'posts' && (
             <div>
                {isGeneratingPost && (
                    <div className="break-inside-avoid mb-4 bg-white rounded-2xl shadow-sm border border-orange-200 p-4 animate-pulse relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent shimmer-effect"></div>
                        <div className="w-full h-32 bg-orange-100/50 rounded-xl mb-3 flex items-center justify-center">
                             <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                        </div>
                        <div className="h-3 bg-gray-100 rounded w-3/4 mb-2"></div>
                        <div className="h-2 bg-gray-100 rounded w-1/2"></div>
                        <div className="mt-2 text-center text-[10px] text-orange-500 font-medium">AI 正在撰写...</div>
                    </div>
                )}
                
                {myPosts.length > 0 || isGeneratingPost ? (
                   <div className="columns-2 gap-4 space-y-4">
                      {myPosts.map(post => (
                         <div key={post.id} className="break-inside-avoid relative group">
                            <PostCard post={post} onClick={onViewPost} />
                         </div>
                      ))}
                   </div>
                ) : (
                   <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                      <p className="text-gray-400 text-sm">暂无发布的帖子</p>
                   </div>
                )}
             </div>
          )}

          {activeTab === 'messages' && (
             <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                {chatSessions.length > 0 ? (
                   <div className="divide-y divide-gray-50">
                      {chatSessions.map(session => (
                         <div key={session.id} onClick={() => onOpenChat(session)} className="p-4 hover:bg-gray-50 cursor-pointer flex items-center transition-colors">
                            <img src={session.partnerAvatar} className="w-12 h-12 rounded-full object-cover mr-4 border border-gray-100" alt={session.partnerName} />
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-baseline mb-1">
                                  <h4 className="font-bold text-gray-900 text-sm">{session.partnerName}</h4>
                                  <span className="text-[10px] text-gray-400">{new Date(session.lastUpdated).toLocaleDateString()}</span>
                               </div>
                               <p className="text-xs text-gray-500 truncate">{session.messages[session.messages.length - 1]?.text || '暂无消息'}</p>
                            </div>
                            {session.unreadCount > 0 && <span className="ml-3 w-2 h-2 bg-red-500 rounded-full shadow-sm ring-2 ring-white"></span>}
                         </div>
                      ))}
                   </div>
                ) : (
                   <div className="flex flex-col items-center justify-center h-64">
                      <span className="text-4xl mb-4 grayscale opacity-30">📭</span>
                      <p className="text-gray-400 font-medium text-sm">暂无私信消息</p>
                   </div>
                )}
             </div>
          )}
       </div>

       {/* Pet Profile Modal */}
       {isModalOpen && (
           <PetProfileModalInternal 
              isOpen={isModalOpen} 
              onClose={() => { setIsModalOpen(false); setEditingProfile(null); }} 
              initialData={editingProfile}
              onSave={handleSavePet}
           />
       )}
    </div>
  );
};

const PetProfileModalInternal: React.FC<{
    isOpen: boolean; onClose: () => void; initialData: PetProfile | null; onSave: (p: PetProfile) => void; 
}> = ({ isOpen, onClose, initialData, onSave }) => {
    const [name, setName] = useState(initialData?.name || '');
    const [type, setType] = useState(initialData?.type || '');
    const [breed, setBreed] = useState(initialData?.breed || '');
    const [gender, setGender] = useState(initialData?.gender || '');
    const [year, setYear] = useState('');
    const [month, setMonth] = useState('');
    const [day, setDay] = useState('');
    const [isUnknownDate, setIsUnknownDate] = useState(false);
    const [avatar, setAvatar] = useState(initialData?.mediaUri || '');
    const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
    
    const [records, setRecords] = useState<CaseRecord[]>(initialData?.records || []);
    const [isAddingRecord, setIsAddingRecord] = useState(false);
    const [newRecordSymptom, setNewRecordSymptom] = useState('');
    const [newRecordDate, setNewRecordDate] = useState('');
    
    const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
    const [editSymptom, setEditSymptom] = useState('');
    const [editDiagnosis, setEditDiagnosis] = useState('');
    const [editDate, setEditDate] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if(initialData?.birthDate) {
            const d = new Date(initialData.birthDate);
            setYear(d.getFullYear().toString());
            setMonth((d.getMonth()+1).toString());
            setDay(d.getDate().toString());
        } else if (initialData?.age === '未知') {
            setIsUnknownDate(true);
        }
    }, [initialData]);

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setAvatar(ev.target?.result as string);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSave = async () => {
        // Validation
        if (!name.trim()) { alert("请输入宠物名字"); return; }
        if (!type) { alert("请选择物种"); return; }
        if (!breed) { alert("请选择品种"); return; }
        if (!gender) { alert("请选择性别"); return; }
        if (!isUnknownDate && (!year || !month || !day)) { alert("请选择出生日期"); return; }

        let finalAvatar = avatar;
        if (!finalAvatar) {
            // Generate Anime Avatar with Explicit Breed & Type Priority
            setIsGeneratingAvatar(true);
            try {
                // English translation map for better image prompt understanding
                const typeMap: Record<string, string> = {
                    '狗': 'Dog', '猫': 'Cat', '鸟': 'Bird', '兔子': 'Rabbit',
                    '仓鼠': 'Hamster', '乌龟': 'Turtle', '鱼': 'Fish', '其他': 'Pet',
                    '蜥蜴': 'Lizard', '守宫': 'Gecko', '蛇': 'Snake', '刺猬': 'Hedgehog',
                    '蜜袋鼯': 'Sugar Glider', '羊驼': 'Alpaca', '鸭子': 'Duck', '香猪': 'Mini Pig',
                    '貂': 'Ferret', '蜘蛛': 'Spider'
                };
                
                const speciesEn = typeMap[type] || 'Pet';
                // Prompt: Put species/breed first for stronger adherence
                // Also add "single" to avoid multiple animals
                const prompt = `${speciesEn} ${breed} ${type}, anime style cute cartoon ${speciesEn} avatar, illustration, colorful, high quality, white background`;
                
                finalAvatar = await generatePetImage(prompt);
            } catch (e) {
                console.warn("Avatar generation failed, falling back");
                // Use a reliable keyword-based fallback instead of a gray placeholder
                const lowerPrompt = type.toLowerCase();
                let keyword = 'pet';
                if (lowerPrompt.includes('猫') || lowerPrompt.includes('cat')) keyword = 'cat';
                else if (lowerPrompt.includes('狗') || lowerPrompt.includes('dog')) keyword = 'dog';
                else if (lowerPrompt.includes('鸟') || lowerPrompt.includes('bird')) keyword = 'bird';
                else if (lowerPrompt.includes('兔') || lowerPrompt.includes('rabbit')) keyword = 'rabbit';
                else if (lowerPrompt.includes('鼠') || lowerPrompt.includes('hamster')) keyword = 'hamster';
                else if (lowerPrompt.includes('鱼') || lowerPrompt.includes('fish')) keyword = 'fish';
                else if (lowerPrompt.includes('蜥') || lowerPrompt.includes('lizard')) keyword = 'reptile';
                
                finalAvatar = `https://loremflickr.com/300/300/${keyword},cartoon`;
            } finally {
                setIsGeneratingAvatar(false);
            }
        }

        let birthDate;
        let ageStr = '未知';
        if (!isUnknownDate && year && month && day) {
            birthDate = new Date(Number(year), Number(month)-1, Number(day)).getTime();
            const now = new Date();
            let years = now.getFullYear() - Number(year);
            if(years > 0) ageStr = `${years}岁`;
            else ageStr = `${now.getMonth() - Number(month) + 1}个月`;
        }

        const newProfile: PetProfile = {
            id: initialData?.id || Date.now().toString(),
            name, type, breed, gender: gender as any,
            birthDate,
            age: ageStr,
            description: initialData?.description || '',
            mediaUri: finalAvatar,
            records: records
        };
        onSave(newProfile);
    };

    const handleAddRecord = () => {
        const newRecord: CaseRecord = {
            id: Date.now().toString(),
            timestamp: newRecordDate ? new Date(newRecordDate).getTime() : Date.now(),
            symptom: newRecordSymptom,
            diagnosis: '自记录',
            chatHistory: []
        };
        setRecords([newRecord, ...records]);
        setIsAddingRecord(false);
        setNewRecordSymptom('');
    };

    const handleSaveRecordEdit = (id: string) => {
         setRecords(prev => prev.map(r => {
             if (r.id === id) {
                 return {
                     ...r,
                     symptom: editSymptom,
                     diagnosis: editDiagnosis,
                     timestamp: editDate ? new Date(editDate).getTime() : r.timestamp
                 };
             }
             return r;
         }));
         setEditingRecordId(null);
    };

    const handleDeleteRecord = (id: string) => {
         if(window.confirm("确认删除此记录？")) {
             setRecords(prev => prev.filter(r => r.id !== id));
             if(editingRecordId === id) setEditingRecordId(null);
         }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            <div className="bg-white rounded-3xl w-full max-w-lg z-10 p-8 max-h-[90vh] overflow-y-auto animate-fade-in-up shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                <h3 className="text-2xl font-bold mb-6 text-center text-gray-800">{initialData ? '编辑爱宠档案' : '新增爱宠档案'}</h3>
                
                {/* Avatar Upload */}
                <div className="flex justify-center mb-6">
                    <div 
                        className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-orange-400 relative overflow-hidden group"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {avatar ? (
                            <img src={avatar} className="w-full h-full object-cover" alt="preview" />
                        ) : (
                            <div className="text-center text-gray-400">
                                <span className="text-2xl block mb-1">📷</span>
                                <span className="text-[10px]">上传头像</span>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-xs font-bold">更换</span>
                        </div>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                </div>
                {!avatar && <p className="text-center text-xs text-orange-500 -mt-4 mb-6">未上传将由 AI 自动生成动漫头像 ✨</p>}

                <div className="space-y-5">
                    {/* Basic Fields */}
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="text-xs text-gray-500 font-bold mb-1 block">名字 <span className="text-red-500">*</span></label>
                             <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 outline-none transition-all" placeholder="宠物昵称" />
                         </div>
                         <div>
                             <label className="text-xs text-gray-500 font-bold mb-1 block">物种 <span className="text-red-500">*</span></label>
                             <select value={type} onChange={e=>{setType(e.target.value); setBreed('');}} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 outline-none transition-all">
                                <option value="">请选择</option>{CATEGORIES.map(c=><option key={c.value} value={c.value!}>{c.label}</option>)}
                             </select>
                         </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="text-xs text-gray-500 font-bold mb-1 block">品种 <span className="text-red-500">*</span></label>
                             <select value={breed} onChange={e=>setBreed(e.target.value)} disabled={!type} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 outline-none transition-all disabled:opacity-50">
                                <option value="">请选择</option>
                                {CATEGORIES.find(c => c.value === type)?.subCategories.map(b => <option key={b} value={b}>{b}</option>)}
                                <option value="未知">未知/混血</option>
                             </select>
                         </div>
                         <div>
                             <label className="text-xs text-gray-500 font-bold mb-1 block">性别 <span className="text-red-500">*</span></label>
                             <select value={gender} onChange={e=>setGender(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 outline-none transition-all">
                                <option value="">请选择</option><option value="男生">男生 (Male)</option><option value="女生">女生 (Female)</option><option value="未知">未知</option>
                             </select>
                         </div>
                    </div>
                    {/* Date */}
                    <div>
                         <div className="flex justify-between items-center mb-1">
                            <label className="text-xs text-gray-500 font-bold">出生日期 <span className="text-red-500">*</span></label>
                            <label className="flex items-center text-xs text-gray-400 cursor-pointer">
                                <input type="checkbox" checked={isUnknownDate} onChange={e=>setIsUnknownDate(e.target.checked)} className="mr-1 accent-orange-500"/> 不清楚
                            </label>
                         </div>
                         {!isUnknownDate ? (
                             <div className="flex gap-2">
                                 <select value={year} onChange={e=>setYear(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex-[2] outline-none focus:border-orange-500">{Array.from({length:100},(_,i)=><option key={i} value={2024-i}>{2024-i}年</option>)}</select>
                                 <select value={month} onChange={e=>setMonth(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex-1 outline-none focus:border-orange-500">{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1}月</option>)}</select>
                                 <select value={day} onChange={e=>setDay(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex-1 outline-none focus:border-orange-500">{Array.from({length:31},(_,i)=><option key={i} value={i+1}>{i+1}日</option>)}</select>
                             </div>
                         ) : <div className="p-3 bg-gray-100 rounded-xl text-gray-400 text-sm text-center">年龄设为未知</div>}
                    </div>

                    {/* Records Section */}
                    <div className="border-t pt-4 mt-4">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold text-gray-700">病例记录管理</h4>
                            <button type="button" onClick={() => setIsAddingRecord(true)} className="text-xs text-orange-600 border border-orange-200 px-3 py-1.5 rounded-lg hover:bg-orange-50 font-medium transition-colors">+ 新增记录</button>
                        </div>
                        
                        {isAddingRecord && (
                            <div className="bg-orange-50/50 p-4 rounded-xl mb-3 border border-orange-100">
                                <input type="date" value={newRecordDate} onChange={e=>setNewRecordDate(e.target.value)} className="w-full mb-2 p-2 border border-gray-200 rounded-lg text-sm" />
                                <input placeholder="症状描述" value={newRecordSymptom} onChange={e=>setNewRecordSymptom(e.target.value)} className="w-full mb-2 p-2 border border-gray-200 rounded-lg text-sm" />
                                <div className="flex justify-end gap-2">
                                    <button onClick={()=>setIsAddingRecord(false)} className="text-xs text-gray-500 hover:text-gray-700">取消</button>
                                    <button onClick={handleAddRecord} className="text-xs bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700">确认添加</button>
                                </div>
                            </div>
                        )}

                        <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {records.map(r => (
                                <div key={r.id} className="bg-gray-50 p-3 rounded-xl text-sm relative border border-gray-100 hover:border-gray-300 transition-colors">
                                    {editingRecordId === r.id ? (
                                        <div className="space-y-2">
                                            <input type="date" value={editDate} onChange={e=>setEditDate(e.target.value)} className="w-full border rounded p-1"/>
                                            <input value={editSymptom} onChange={e=>setEditSymptom(e.target.value)} className="w-full border rounded p-1"/>
                                            <input value={editDiagnosis} onChange={e=>setEditDiagnosis(e.target.value)} className="w-full border rounded p-1" placeholder="诊断"/>
                                            <div className="flex gap-2 justify-end">
                                                <button onClick={()=>setEditingRecordId(null)} className="text-xs text-gray-500">取消</button>
                                                <button onClick={()=>handleSaveRecordEdit(r.id)} className="text-xs bg-green-600 text-white px-2 py-1 rounded">保存</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="text-gray-400 text-xs mb-0.5">{new Date(r.timestamp).toLocaleDateString()}</div>
                                                <div className="font-bold text-gray-800">{r.symptom}</div>
                                                <div className="text-xs text-gray-500">{r.diagnosis || '无诊断'}</div>
                                            </div>
                                            <div className="flex gap-3">
                                                <button type="button" onClick={()=>{setEditingRecordId(r.id); setEditSymptom(r.symptom); setEditDiagnosis(r.diagnosis||''); setEditDate(new Date(r.timestamp).toISOString().split('T')[0]);}} className="text-blue-500 text-xs font-medium hover:underline">编辑</button>
                                                <button 
                                                    type="button" 
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleDeleteRecord(r.id);
                                                    }} 
                                                    className="text-red-500 text-xs font-medium hover:underline relative z-10"
                                                >
                                                    删除
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex gap-4">
                    <button onClick={onClose} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition-colors">取消</button>
                    <button 
                        onClick={handleSave} 
                        disabled={isGeneratingAvatar}
                        className="flex-1 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 shadow-lg transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isGeneratingAvatar ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                生成头像中...
                            </>
                        ) : '保存档案'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileView;
