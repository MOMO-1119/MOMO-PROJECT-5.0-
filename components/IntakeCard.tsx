
import React, { useState, useEffect, useRef } from 'react';
import { PetProfile, Category } from '../types';

interface IntakeCardProps {
  activeProfile: PetProfile | null;
  profiles: PetProfile[];
  categories: Category[];
  initialPrompt: string;
  onCancel: () => void;
  onSubmit: (profile: PetProfile, symptom: string, media: { uri: string, type: 'image' | 'video', file: File } | null) => void;
}

const DateSelect: React.FC<{
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  labelSuffix?: string;
  className?: string;
}> = ({ value, onChange, options, placeholder, labelSuffix = '', className = '' }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full appearance-none bg-white border border-gray-200 text-gray-700 py-2.5 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium shadow-sm hover:border-orange-300 cursor-pointer"
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}{labelSuffix}
        </option>
      ))}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
);

const IntakeCard: React.FC<IntakeCardProps> = ({
  activeProfile,
  profiles,
  categories,
  initialPrompt,
  onCancel,
  onSubmit
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState(''); // Fallback string
  const [description, setDescription] = useState(initialPrompt || '');
  
  // Date State
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [isUnknownDate, setIsUnknownDate] = useState(false);

  // Media State
  const [media, setMedia] = useState<{ uri: string, type: 'image' | 'video', file: File } | null>(null);

  const currentYear = new Date().getFullYear();
  const prevProfileIdRef = useRef<string | undefined | null>('init');

  // Initialize form based on active profile, strictly checking ID changes to avoid unwanted resets
  useEffect(() => {
    const currentId = activeProfile?.id || null;
    const prevId = prevProfileIdRef.current;

    // Only update if ID actually changed, or if it's the very first mount
    if (currentId !== prevId) {
        if (activeProfile) {
          setName(activeProfile.name);
          setType(activeProfile.type);
          setBreed(activeProfile.breed);
          setGender(activeProfile.gender || '');
          setAge(activeProfile.age);
          
          if (activeProfile.birthDate) {
            const d = new Date(activeProfile.birthDate);
            setYear(d.getFullYear().toString());
            setMonth((d.getMonth() + 1).toString());
            setDay(d.getDate().toString());
            setIsUnknownDate(false);
          } else if (activeProfile.age === '未知') {
            setIsUnknownDate(true);
          }
        } else {
           // New Profile defaults - Reset fields
           setName('');
           setType('');
           setBreed('');
           setGender('');
           setYear(''); 
           setMonth(''); 
           setDay('');
           setIsUnknownDate(false);
        }
        prevProfileIdRef.current = currentId;
    }
    
    // Always preserve description if passed from search (first time)
    if (initialPrompt && !description) setDescription(initialPrompt);
  }, [activeProfile, initialPrompt]); // Removed description dependency to avoid loop

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fileType = file.type.startsWith('video') ? 'video' : 'image';
      const reader = new FileReader();
      reader.onload = (ev) => {
        setMedia({
          uri: ev.target?.result as string,
          type: fileType,
          file: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateAgeStr = () => {
    if (isUnknownDate) return '未知';
    if (!year || !month || !day) return '未知';
    const birth = new Date(Number(year), Number(month) - 1, Number(day));
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    if (months < 0) { years--; months += 12; }
    if (years > 0) return `${years}岁${months > 0 ? ` ${months}个月` : ''}`;
    return `${months}个月`;
  };

  const handleSubmit = () => {
    // Validation
    if (!name.trim()) { alert("请填写宠物名字"); return; }
    if (!gender) { alert("请选择性别"); return; }
    if (!type) { alert("请选择物种"); return; }
    if (!breed) { alert("请选择品种"); return; }
    if (!isUnknownDate && (!year || !month || !day)) { alert("请选择出生日期"); return; }
    if (!description.trim()) { alert("请描述症状或问题"); return; }

    try {
        let birthDate = undefined;
        if (!isUnknownDate) {
           birthDate = new Date(Number(year), Number(month) - 1, Number(day)).getTime();
        }

        const profileData: PetProfile = {
          id: activeProfile?.id || Date.now().toString(),
          name,
          type,
          breed,
          gender: gender as any,
          birthDate,
          age: calculateAgeStr(),
          description: activeProfile?.description || `${breed}${type}`, 
          mediaUri: activeProfile?.mediaUri || '', 
          records: activeProfile?.records || []
        };

        // console.log("Submitting Intake:", profileData, description);
        onSubmit(profileData, description, media);
    } catch (error) {
        console.error("Submission Error:", error);
        alert("提交失败，请重试");
    }
  };

  const availableBreeds = categories.find(c => c.value === type)?.subCategories || [];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-orange-100 overflow-hidden mb-4 animate-fade-in-up mx-4 mt-4">
      <div className="bg-orange-50 px-4 py-3 border-b border-orange-100 flex justify-between items-center">
        <h3 className="font-bold text-orange-800 flex items-center">
          <span className="mr-2">📋</span> 爱宠档案卡
        </h3>
        {profiles.length > 0 && (
          <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        )}
      </div>
      <div className="p-4 space-y-4">
        
        {/* Row 1: Type & Breed */}
        <div className="grid grid-cols-2 gap-3">
           <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">物种 <span className="text-red-500">*</span></label>
              <select value={type} onChange={e => { setType(e.target.value); setBreed(''); }} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-1 focus:ring-orange-500">
                 <option value="">请选择</option>
                 {categories.filter(c => c.value).map(c => <option key={c.id} value={c.value!}>{c.label.split(' ')[1]}</option>)}
              </select>
           </div>
           <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">品种 <span className="text-red-500">*</span></label>
              <select value={breed} onChange={e => setBreed(e.target.value)} disabled={!type} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-1 focus:ring-orange-500 disabled:opacity-50">
                 <option value="">请选择</option>
                 {availableBreeds.map(b => <option key={b} value={b}>{b}</option>)}
                 <option value="未知">未知/混血</option>
              </select>
           </div>
        </div>

        {/* Row 2: Name & Gender */}
        <div className="grid grid-cols-2 gap-3">
           <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">名字 <span className="text-red-500">*</span></label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="宠物昵称" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500" />
           </div>
           <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">性别 <span className="text-red-500">*</span></label>
              <select value={gender} onChange={e => setGender(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-1 focus:ring-orange-500">
                 <option value="">请选择</option>
                 <option value="男生">男生 (Male)</option>
                 <option value="女生">女生 (Female)</option>
                 <option value="未知">未知</option>
              </select>
           </div>
        </div>

        {/* Row 3: Age / Date */}
        <div>
           <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-gray-500">出生日期 <span className="text-red-500">*</span></label>
              <label className="flex items-center text-xs text-gray-400 cursor-pointer">
                 <input type="checkbox" checked={isUnknownDate} onChange={(e) => setIsUnknownDate(e.target.checked)} className="mr-1 accent-orange-500" />
                 不清楚/未知
              </label>
           </div>
           {!isUnknownDate ? (
             <div className="flex gap-2">
                <DateSelect 
                  value={year} 
                  onChange={setYear} 
                  options={Array.from({length: currentYear - 1900 + 1}, (_, i) => String(currentYear - i))} 
                  placeholder="年" 
                  labelSuffix="年"
                  className="flex-[2]"
                />
                <DateSelect 
                  value={month} 
                  onChange={setMonth} 
                  options={Array.from({length: 12}, (_, i) => String(i + 1))} 
                  placeholder="月" 
                  labelSuffix="月"
                  className="flex-1"
                />
                <DateSelect 
                  value={day} 
                  onChange={setDay} 
                  options={Array.from({length: 31}, (_, i) => String(i + 1))} 
                  placeholder="日" 
                  labelSuffix="日"
                  className="flex-1"
                />
             </div>
           ) : (
             <div className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-400 text-center font-medium">
               年龄设为未知
             </div>
           )}
        </div>

        {/* Description & Upload */}
        <div className="pt-2 border-t border-dashed border-gray-200">
           <label className="block text-xs font-bold text-gray-500 mb-2">本次问诊描述 <span className="text-red-500">*</span></label>
           <textarea 
             value={description} 
             onChange={e => setDescription(e.target.value)} 
             rows={3} 
             placeholder="请详细描述宠物的症状、持续时间、精神状态等..."
             className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 mb-3"
           />
           
           <div 
             onClick={() => fileInputRef.current?.click()}
             className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors ${media ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50'}`}
           >
              {media ? (
                 <div className="relative w-full h-32">
                    {media.type === 'video' ? (
                       <video src={media.uri} className="w-full h-full object-contain rounded-lg" controls />
                    ) : (
                       <img src={media.uri} className="w-full h-full object-contain rounded-lg" alt="preview" />
                    )}
                    <button 
                       type="button"
                       onClick={(e) => { e.stopPropagation(); setMedia(null); }}
                       className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:scale-110 transition-transform"
                    >
                       <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                    <p className="text-xs text-green-700 mt-1 text-center font-bold">已就绪</p>
                 </div>
              ) : (
                 <>
                    <svg className="w-8 h-8 text-gray-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span className="text-xs font-bold text-gray-500">点击上传照片或视频</span>
                    <span className="text-[10px] text-orange-500 mt-1">AI 将自动分析影像，识别症状</span>
                 </>
              )}
              <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleMediaChange} />
           </div>
        </div>

        <button 
          type="button"
          onClick={handleSubmit}
          className="w-full py-3 bg-orange-600 text-white font-bold rounded-xl shadow-md hover:bg-orange-700 active:scale-95 transition-all"
        >
           保存档案并开始问诊
        </button>
      </div>
    </div>
  );
};

export default IntakeCard;
