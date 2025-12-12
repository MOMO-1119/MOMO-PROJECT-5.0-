import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, Message } from '../types';

interface PrivateChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: ChatSession;
  onSendMessage: (sessionId: string, text: string) => void;
}

const PrivateChatModal: React.FC<PrivateChatModalProps> = ({ isOpen, onClose, session, onSendMessage }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, session.messages]);

  if (!isOpen) return null;

  const lastMessage = session.messages.length > 0 ? session.messages[session.messages.length - 1] : null;
  const canSend = !lastMessage || lastMessage.senderId !== 'me';

  const handleSend = () => {
    if (inputValue.trim() && canSend) {
      onSendMessage(session.id, inputValue);
      setInputValue('');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center sm:p-4 font-sans">
      {/* Clear/Blur Backdrop */}
      <div className="fixed inset-0 bg-white/30 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      
      {/* Desktop-like Modal Container */}
      <div className="relative bg-white w-full h-full sm:h-[600px] sm:max-w-4xl rounded-xl shadow-2xl flex border border-gray-100 overflow-hidden animate-fade-in-up">
        
        {/* Left Side: User Info & Contact Card (Desktop View) */}
        <div className="hidden md:flex w-72 border-r border-gray-100 bg-gray-50 flex-col p-6 items-center justify-center text-center">
            <div className="relative mb-4">
               <img src={session.partnerAvatar} className="w-24 h-24 rounded-full border-4 border-white shadow-sm object-cover" alt="avatar" />
               <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">{session.partnerName}</h3>
            <p className="text-sm text-gray-500 mb-6">活跃于刚刚</p>
            <div className="w-full space-y-3">
               <button className="w-full py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 font-medium shadow-sm hover:bg-gray-50">查看主页</button>
               <button className="w-full py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 font-medium shadow-sm hover:bg-gray-50">屏蔽用户</button>
            </div>
        </div>

        {/* Right Side: Chat Interface */}
        <div className="flex-1 flex flex-col bg-white">
            
            {/* Header */}
            <div className="h-16 px-6 border-b border-gray-100 flex items-center justify-between bg-white flex-shrink-0">
               <div className="flex items-center md:hidden">
                   <img src={session.partnerAvatar} className="w-10 h-10 rounded-full mr-3" alt="avatar" />
                   <div>
                       <h3 className="font-bold text-gray-900">{session.partnerName}</h3>
                       <span className="text-xs text-green-500">在线</span>
                   </div>
               </div>
               {/* Desktop Header Title */}
               <div className="hidden md:block">
                  <h3 className="font-bold text-gray-700">私信对话</h3>
               </div>

               <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
               <div className="flex justify-center">
                   <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
                       交谈中请勿轻信汇款、中奖等信息
                   </span>
               </div>
               
               {session.messages.map((msg) => (
                 <div key={msg.id} className={`flex w-full ${msg.senderId === 'me' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex max-w-[80%] ${msg.senderId === 'me' ? 'flex-row-reverse' : 'flex-row'}`}>
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            {msg.senderId === 'me' ? (
                                <div className="w-9 h-9 ml-2 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">我</div>
                            ) : (
                                <img src={session.partnerAvatar} className="w-9 h-9 mr-2 rounded-full object-cover" alt="avatar" />
                            )}
                        </div>

                        {/* Bubble */}
                        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                          msg.senderId === 'me' 
                            ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-tr-none' 
                            : 'bg-gray-100 text-gray-800 rounded-tl-none'
                        }`}>
                           {msg.text}
                        </div>
                    </div>
                 </div>
               ))}
               <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-100 bg-white">
               {canSend ? (
                 <div className="relative">
                   <input 
                     className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-orange-200 rounded-xl px-4 py-4 pr-14 text-sm focus:outline-none transition-all"
                     placeholder="输入消息..."
                     value={inputValue}
                     onChange={(e) => setInputValue(e.target.value)}
                     onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                     autoFocus
                   />
                   <button 
                     onClick={handleSend}
                     disabled={!inputValue.trim()}
                     className="absolute right-2 top-2 bottom-2 bg-orange-500 text-white px-4 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs"
                   >
                     发送
                   </button>
                 </div>
               ) : (
                 <div className="bg-orange-50/50 border border-orange-100 rounded-xl p-4 text-center">
                    <p className="text-sm text-gray-500 flex items-center justify-center">
                       <svg className="w-4 h-4 mr-2 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       等待对方回复后，方可继续发送
                    </p>
                 </div>
               )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default PrivateChatModal;