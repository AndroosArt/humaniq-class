import React, { useState, useEffect, useRef } from 'react';
import {
  Send, Sparkles, Mic, Paperclip, ChevronRight, ChevronDown, Maximize2,
  Menu, X, Settings, HelpCircle, Folder, FileText,
  Moon, Sun, Monitor, LogOut, Search, Plus, PanelLeftClose,
  Calendar, AlertCircle
} from 'lucide-react';
import WaitlistLanding from './components/WaitlistLanding';

// Check if we should show waitlist (pre-launch mode)
const SHOW_WAITLIST = import.meta.env.VITE_SHOW_WAITLIST === 'true';


// --- Configuration for the Modes ---
const MODES = [
  {
    id: 'default',
    label: 'Universal',
    gradient: 'from-yellow-400 via-amber-500 to-yellow-600',
    shadow: 'shadow-amber-500/50',
    text: 'text-amber-400',
    border: 'border-amber-500/50',
    glow: 'shadow-amber-500/20'
  },
  {
    id: 'grading',
    label: 'Grading',
    gradient: 'from-emerald-400 via-green-500 to-teal-600',
    shadow: 'shadow-green-500/50',
    text: 'text-emerald-400',
    border: 'border-emerald-500/50',
    glow: 'shadow-green-500/20'
  },
  {
    id: 'planning',
    label: 'Planning',
    gradient: 'from-cyan-400 via-blue-500 to-indigo-600',
    shadow: 'shadow-blue-500/50',
    text: 'text-cyan-400',
    border: 'border-cyan-500/50',
    glow: 'shadow-blue-500/20'
  },
  {
    id: 'writing',
    label: 'Writing',
    gradient: 'from-orange-400 via-amber-500 to-red-500',
    shadow: 'shadow-orange-500/50',
    text: 'text-orange-400',
    border: 'border-orange-500/50',
    glow: 'shadow-orange-500/20'
  },
  {
    id: 'personal',
    label: 'Personal',
    gradient: 'from-purple-400 via-fuchsia-500 to-pink-500',
    shadow: 'shadow-fuchsia-500/50',
    text: 'text-fuchsia-400',
    border: 'border-fuchsia-500/50',
    glow: 'shadow-fuchsia-500/20'
  }
];

// --- Mock Data ---
const MOCK_FOLDERS = [
  { id: 'f1', name: 'Curriculum Planning', icon: Folder, count: 3 },
  { id: 'f2', name: 'Student Assessments', icon: Folder, count: 12 },
  { id: 'f3', name: 'Parent Communications', icon: Folder, count: 5 },
  { id: 'f4', name: 'Personal Notes', icon: Folder, count: 2 },
];

const RECENT_CHATS = [
  { id: 'c1', title: 'Unit 3 History Lesson', date: 'Today' },
  { id: 'c2', title: 'Grading Rubric for Essay', date: 'Yesterday' },
  { id: 'c3', title: 'Email to Mrs. Johnson', date: 'Yesterday' },
];

const UPCOMING_ACTIONS = [
  { id: 'a1', title: 'Final Grades Due', date: 'Tomorrow', urgent: true },
  { id: 'a2', title: 'Staff Meeting Prep', date: 'Fri, 2pm', urgent: false },
  { id: 'a3', title: 'Review History Quiz', date: 'Monday', urgent: false },
];

// HumanIQ Logo URL (Direct link to the provided drive image)
const LOGO_URL = "https://drive.google.com/uc?export=view&id=1C1SVttHU66C3C8Jv4AzI-Vw6s0nuwbO8";

import ProjectorView from './components/ProjectorView';

// ... (Existing Imports)

// ... (Existing Code)

import { useAuth, useUser } from '@clerk/clerk-react';

// ... (imports)

const App = () => {
  // Show waitlist landing page if in pre-launch mode
  if (SHOW_WAITLIST) {
    return <WaitlistLanding />;
  }

  const { getToken, isSignedIn } = useAuth();
  const { user } = useUser();

  const [currentMode, setCurrentMode] = useState(MODES[0]);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  // Data State
  const [folders, setFolders] = useState(MOCK_FOLDERS);

  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    folders: true,
    recent: true,
    actions: true
  });

  // Theme State
  const [theme, setTheme] = useState('dark');

  // Teacher Mode State
  const [isTeacherMode, setIsTeacherMode] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch Folders
  useEffect(() => {
    const fetchFolders = async () => {
      if (!isSignedIn) return;
      try {
        const token = await getToken();
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        const res = await fetch(`${API_URL}/api/folders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // If user has no folders yet, keep mock or show empty? 
          // Let's merge or just set. For now, if data exists, use it.
          if (data.length > 0) {
            // Map backend data to UI format if needed (icon string to component)
            // For simplicity, we assume icon string matches or we handle it in render
            setFolders(data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch folders", err);
      }
    };
    fetchFolders();
  }, [isSignedIn, getToken]);

  // Handle Theme Changes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  // Helper to toggle sidebar sections
  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const detectContextMode = (text) => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('grade') || lowerText.includes('rubric') || lowerText.includes('assess') || lowerText.includes('score')) return MODES.find(m => m.id === 'grading');
    if (lowerText.includes('plan') || lowerText.includes('schedule') || lowerText.includes('curriculum') || lowerText.includes('unit')) return MODES.find(m => m.id === 'planning');
    if (lowerText.includes('write') || lowerText.includes('essay') || lowerText.includes('draft') || lowerText.includes('email')) return MODES.find(m => m.id === 'writing');
    if (lowerText.includes('personal') || lowerText.includes('feel') || lowerText.includes('journal') || lowerText.includes('diary')) return MODES.find(m => m.id === 'personal');

    // Trigger Teacher Mode
    if (lowerText.includes('teach') || lowerText.includes('present') || lowerText.includes('class') || lowerText.includes('lesson')) {
      return { ...MODES[0], triggerTeacherMode: true };
    }

    return currentMode;
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMsg = { id: Date.now(), text: inputValue, sender: 'user', mode: currentMode };
    setMessages(prev => [...prev, userMsg]);

    const responseMode = detectContextMode(inputValue);
    setInputValue('');

    if (responseMode.triggerTeacherMode) {
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            text: `Starting Teacher Mode...`,
            sender: 'ai',
            mode: MODES[0]
          }
        ]);
        setTimeout(() => setIsTeacherMode(true), 1500);
      }, 500);
      return;
    }

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          text: `I have processed your request. Based on the context, I am responding in ${responseMode.label} mode.`,
          sender: 'ai',
          mode: responseMode
        }
      ]);
    }, 1000);
  };

  return (
    <div className={`flex h-screen w-full overflow-hidden transition-colors duration-500 ${theme === 'light' ? 'bg-gray-50 text-slate-900' : 'bg-black text-white'}`}>

      {/* Teacher Mode Overlay */}
      {isTeacherMode && (
        <ProjectorView onClose={() => setIsTeacherMode(false)} topic="The Great Gatsby" />
      )}

      {/* --- Sidebar --- */}
      <aside
        className={`
          flex-shrink-0 backdrop-blur-xl border-r flex flex-col transition-all duration-300 ease-in-out relative z-30
          ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-0 -translate-x-full opacity-0 overflow-hidden'}
          ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-black/50 border-white/10'}
        `}
      >
        {/* Sidebar Header */}
        <div className="p-6 flex items-center justify-between flex-shrink-0">
          <h1 className={`text-xl font-bold tracking-tight ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
            HumanIQ<span className="text-amber-400">Class</span>
          </h1>
          <button onClick={() => setIsSidebarOpen(false)} className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-white/70'}`}>
            <PanelLeftClose className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button - Gold Text & Glow */}
        <div className="px-4 mb-4 flex-shrink-0">
          <button className={`
            w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all duration-300
            shadow-[0_0_20px_-5px_rgba(251,191,36,0.4)] hover:shadow-[0_0_25px_-4px_rgba(251,191,36,0.6)]
            border border-amber-500/30
            ${theme === 'light'
              ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
              : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'}
          `}>
            <Plus className="w-5 h-5" />
            New Chat
          </button>
        </div>

        {/* Navigation Content */}
        <div className="flex-1 overflow-y-auto px-4 space-y-6 no-scrollbar pb-6">

          {/* Smart Folders */}
          <div>
            <button
              onClick={() => toggleSection('folders')}
              className={`flex items-center w-full mb-2 ${theme === 'light' ? 'text-slate-500 hover:text-slate-700' : 'text-white/40 hover:text-white/70'}`}
            >
              {expandedSections.folders ? <ChevronDown className="w-3 h-3 mr-1" /> : <ChevronRight className="w-3 h-3 mr-1" />}
              <span className="text-xs font-semibold uppercase tracking-wider">Smart Folders</span>
            </button>

            {expandedSections.folders && (
              <div className="space-y-1 pl-2">
                {folders.map((folder) => {
                  // Dynamic icon lookup or fallback
                  const IconComponent = folder.icon === 'Folder' ? Folder : Folder;
                  // In a real app, we'd have a map of icon names to components

                  return (
                    <button key={folder.id} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors group ${theme === 'light' ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}>
                      <div className="flex items-center gap-3">
                        <IconComponent className="w-4 h-4 opacity-70" />
                        <span>{folder.name}</span>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${theme === 'light' ? 'bg-slate-300' : 'bg-white/10'}`}>{folder.count}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div>
            <button
              onClick={() => toggleSection('recent')}
              className={`flex items-center w-full mb-2 ${theme === 'light' ? 'text-slate-500 hover:text-slate-700' : 'text-white/40 hover:text-white/70'}`}
            >
              {expandedSections.recent ? <ChevronDown className="w-3 h-3 mr-1" /> : <ChevronRight className="w-3 h-3 mr-1" />}
              <span className="text-xs font-semibold uppercase tracking-wider">Recent Activity</span>
            </button>

            {expandedSections.recent && (
              <div className="space-y-1 pl-2">
                {RECENT_CHATS.map((chat) => (
                  <button key={chat.id} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors text-left ${theme === 'light' ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}>
                    <FileText className="w-4 h-4 opacity-50 flex-shrink-0" />
                    <div className="flex-1 overflow-hidden">
                      <p className="truncate">{chat.title}</p>
                      <p className={`text-[10px] ${theme === 'light' ? 'text-slate-400' : 'text-white/30'}`}>{chat.date}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Actions */}
          <div>
            <button
              onClick={() => toggleSection('actions')}
              className={`flex items-center w-full mb-2 ${theme === 'light' ? 'text-slate-500 hover:text-slate-700' : 'text-white/40 hover:text-white/70'}`}
            >
              {expandedSections.actions ? <ChevronDown className="w-3 h-3 mr-1" /> : <ChevronRight className="w-3 h-3 mr-1" />}
              <span className="text-xs font-semibold uppercase tracking-wider">Upcoming Actions</span>
            </button>

            {expandedSections.actions && (
              <div className="space-y-1 pl-2">
                {UPCOMING_ACTIONS.map((action) => (
                  <div key={action.id} className={`w-full flex items-start gap-3 px-3 py-2 rounded-lg text-sm ${theme === 'light' ? 'bg-slate-100 text-slate-700' : 'bg-white/5 text-white/80'}`}>
                    {action.urgent ? <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" /> : <Calendar className="w-4 h-4 opacity-50 flex-shrink-0 mt-0.5" />}
                    <div className="flex-1">
                      <p className="font-medium leading-tight">{action.title}</p>
                      <p className={`text-[10px] mt-0.5 ${theme === 'light' ? 'text-slate-500' : 'text-white/40'}`}>{action.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Sidebar Footer */}
        <div className={`p-4 border-t flex-shrink-0 ${theme === 'light' ? 'border-gray-200' : 'border-white/10'}`}>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <button className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}>
              <HelpCircle className="w-4 h-4" />
              Help & Support
            </button>
          </div>

          {/* Settings Modal */}
          {showSettings && (
            <div className={`absolute bottom-20 left-4 right-4 p-3 rounded-xl border z-50 ${theme === 'light' ? 'bg-white border-gray-200 shadow-xl' : 'bg-gray-900 border-white/10 shadow-black/50'}`}>
              <p className={`text-xs font-semibold mb-2 ${theme === 'light' ? 'text-slate-500' : 'text-white/40'}`}>THEME</p>
              <div className="flex bg-black/5 rounded-lg p-1 gap-1">
                {[
                  { id: 'light', icon: Sun, label: 'Light' },
                  { id: 'dark', icon: Moon, label: 'Dark' },
                  { id: 'system', icon: Monitor, label: 'System' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`flex-1 flex items-center justify-center py-1.5 rounded-md transition-all ${theme === t.id
                      ? (theme === 'light' ? 'bg-white shadow text-amber-500' : 'bg-gray-700 shadow text-amber-400')
                      : 'text-gray-400 hover:text-gray-500'
                      }`}
                  >
                    <t.icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>


      {/* --- Main Chat Content --- */}
      <main className="flex-1 flex flex-col relative min-w-0">

        {/* Mobile Header / Sidebar Toggle */}
        <div className={`absolute top-0 left-0 right-0 p-4 z-20 flex items-center justify-between pointer-events-none`}>
          <div className="pointer-events-auto">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className={`p-2 rounded-lg backdrop-blur-md transition-colors shadow-sm ${theme === 'light' ? 'bg-white/50 text-slate-800 hover:bg-white/80' : 'bg-black/20 text-white/70 hover:bg-white/10'}`}
              >
                <Menu className="w-6 h-6" />
              </button>
            )}
          </div>
          {/* Center Brand only when sidebar closed on desktop or always on mobile */}
          {!isSidebarOpen && (
            <div className={`text-lg font-bold md:hidden backdrop-blur-md px-3 py-1 rounded-full ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
              HumanIQ<span className="text-amber-400">Class</span>
            </div>
          )}
        </div>

        {/* Background Wallpaper */}
        <div className="absolute inset-0 z-0 opacity-60 pointer-events-none">
          {theme !== 'light' && (
            <>
              <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/30 rounded-full blur-[120px] animate-pulse" />
              <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[120px]" />
            </>
          )}
          {theme === 'light' && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white to-amber-50/30" />
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col justify-end mb-8 relative z-10 max-w-3xl w-full mx-auto px-4 md:px-8 pt-20">
          <div className="overflow-y-auto space-y-6 px-2 pb-4 no-scrollbar mask-image-gradient flex-1">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-40">
                {/* Replaced Sparkles with Logo Image */}
                <img
                  src={LOGO_URL}
                  alt="HumanIQ Logo"
                  className="w-16 h-16 mb-4 object-contain drop-shadow-md"
                />
                <p
                  className={`
                    text-2xl md:text-3xl font-bold tracking-tight text-center px-4
                    bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent
                    drop-shadow-sm
                    ${theme === 'light' ? 'from-amber-500 via-yellow-600 to-amber-700' : ''}
                  `}
                >
                  Hello Myra, what can I help with?
                </p>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`
                    max-w-[85%] px-5 py-3 rounded-2xl text-base md:text-lg backdrop-blur-md transition-all duration-500
                    ${msg.sender === 'user'
                      ? `${theme === 'light' ? 'bg-white/80 text-slate-900' : 'bg-white/10 text-white'} border ${msg.mode?.border || currentMode.border} shadow-[0_0_15px_-5px_currentColor] ${msg.mode?.text}`
                      : `bg-gradient-to-br ${msg.mode?.gradient} text-white shadow-lg`}
                  `}
                >
                  <span className={msg.sender === 'user' && theme === 'light' ? 'text-slate-800' : 'text-inherit'}>
                    {msg.text}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="w-full flex flex-col items-center gap-6 relative z-10 pb-6 max-w-3xl mx-auto px-4">

          {/* Main Input Bar */}
          <div
            className={`
              relative w-full group transition-all duration-700 ease-out
              rounded-[2rem] backdrop-blur-2xl
              border 
              ${currentMode.shadow} shadow-[0_0_50px_-10px_var(--tw-shadow-color)]
              ${theme === 'light' ? 'bg-white/70 border-white/40' : 'bg-black/40 border-white/10'}
            `}
          >
            {/* The "Glow" Border Animation */}
            <div className={`absolute inset-0 rounded-[2rem] opacity-40 bg-gradient-to-r ${currentMode.gradient} blur-md transition-all duration-700 -z-10`} />

            <div className="relative flex items-center p-2">

              {/* Left Actions */}
              <button className={`p-3 rounded-full transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-white/70'}`}>
                <Paperclip className="w-6 h-6" />
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={`Ask anything in ${currentMode.label} mode...`}
                className={`flex-1 bg-transparent border-none outline-none text-lg px-4 h-12 ${theme === 'light' ? 'text-slate-800 placeholder-slate-400' : 'text-white placeholder-white/40'}`}
              />

              {/* Mic Button */}
              <button className={`p-2 mr-1 rounded-full transition-colors ${theme === 'light' ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-white/70'}`}>
                <Mic className="w-5 h-5" />
              </button>

              {/* Send Button with Integrated Orb */}
              <button
                onClick={handleSend}
                className="relative w-11 h-11 flex items-center justify-center group ml-1 mr-1"
              >
                {/* Rotating Outer Ring */}
                <div className={`absolute inset-0 rounded-full bg-gradient-to-tr ${currentMode.gradient} animate-spin-slow opacity-80 blur-[2px] group-hover:opacity-100 transition-opacity`} />
                {/* Inner Core */}
                <div className={`absolute inset-1 rounded-full bg-gradient-to-b ${currentMode.gradient} opacity-100 shadow-inner`} />
                {/* Shine effect */}
                <div className="absolute top-2 left-2.5 w-2.5 h-2.5 bg-white/60 rounded-full blur-[1px]" />

                {/* Icon */}
                <Send className="w-5 h-5 text-white z-10 relative ml-0.5 drop-shadow-md" />
              </button>
            </div>
          </div>

          {/* Quick Prompt / Mode Switcher Buttons */}
          <div className="flex flex-wrap justify-center gap-3 w-full px-2">
            {MODES.map((mode) => {
              const isActive = currentMode.id === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => setCurrentMode(mode)}
                  className={`
                    relative px-4 py-2 rounded-xl text-sm font-medium tracking-wide transition-all duration-300
                    backdrop-blur-md border 
                    ${isActive
                      ? `bg-white/15 ${mode.border} ${mode.text} scale-105 shadow-lg ${mode.shadow}`
                      : (theme === 'light' ? 'bg-white/40 border-slate-200 text-slate-500 hover:bg-white/60 hover:text-slate-800' : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white')}
                  `}
                >
                  {/* Subtle glow dot for active state */}
                  {isActive && (
                    <span className={`absolute -top-1 -right-1 w-2 h-2 rounded-full bg-gradient-to-r ${mode.gradient} animate-pulse`} />
                  )}
                  {mode.label}
                </button>
              );
            })}
          </div>

        </div>

        {/* iOS-style Home Indicator (Visual only) */}
        <div className={`w-32 h-1 rounded-full mx-auto mb-6 ${theme === 'light' ? 'bg-slate-300' : 'bg-white/20'}`} />
      </main>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
