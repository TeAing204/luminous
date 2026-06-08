import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar, toggleDarkMode } from '../store/slices/uiSlice';
import { fetchProfile } from '../store/slices/profileSlice';
import { 
  fetchNotifications, fetchUnreadCount, markAsRead, markAllAsRead, addNotificationRealtime 
} from '../store/slices/notificationSlice';
import { Link, useNavigate } from 'react-router-dom';
import { 
  MdSearch, MdNotifications, MdDarkMode, MdLightMode, MdMenu, MdPerson, MdSettings, MdLogout, MdCheck, MdDoneAll
} from 'react-icons/md';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import api from '../api/axios';

export default function Topbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { darkMode } = useSelector(state => state.ui);
  const { data: profile } = useSelector(state => state.profile);
  const { items: notifications, unreadCount } = useSelector(state => state.notifications || { items: [], unreadCount: 0 });
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const searchRef = useRef(null);
  const stompClientRef = useRef(null);

  // Init profile
  useEffect(() => {
    if (!profile) {
      dispatch(fetchProfile());
    }
  }, [dispatch, profile]);

  // Init notifications & WebSockets
  useEffect(() => {
    if (profile && profile.email) {
      dispatch(fetchUnreadCount());
      dispatch(fetchNotifications({ page: 0, size: 5 }));

      const socket = new SockJS('http://localhost:8080/api/ws');
      const stompClient = Stomp.over(socket);
      stompClient.debug = () => {}; // Disable debug logs

      stompClient.connect({}, () => {
        stompClient.subscribe(`/topic/notifications/${profile.email}`, (message) => {
          if (message.body) {
            const newNotif = JSON.parse(message.body);
            dispatch(addNotificationRealtime(newNotif));
          }
        });
      });
      stompClientRef.current = stompClient;

      return () => {
        if (stompClientRef.current) {
          stompClientRef.current.disconnect();
        }
      };
    }
  }, [dispatch, profile]);

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) setIsProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(event.target)) setIsNotifOpen(false);
      if (searchRef.current && !searchRef.current.contains(event.target)) setIsSearchOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced Search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        try {
          const res = await api.get(`/search/admin?q=${searchQuery}`);
          setSearchResults(res.data);
          setIsSearchOpen(true);
        } catch (error) {
          console.error("Search error", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults(null);
        setIsSearchOpen(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleLogout = () => navigate('/login');

  const handleNotifClick = (notif) => {
    if (!notif.read) dispatch(markAsRead(notif.id));
    // Could navigate based on type/referenceId
  };

  const handleMarkAllRead = () => {
    dispatch(markAllAsRead());
  };

  return (
    <header className="sticky top-0 z-50 flex justify-between items-center w-full px-4 md:px-8 py-4 bg-surface/80 backdrop-blur-xl shadow-[0_12px_64px_-4px_rgba(0,0,0,0.4)] border-b border-outline-variant">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={() => dispatch(toggleSidebar())}
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-highest hover:text-primary transition-all duration-300"
        >
          <MdMenu size={24} />
        </button>

        {/* Global Search */}
        <div className="relative w-full max-w-md group hidden sm:block" ref={searchRef}>
          <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors duration-300 text-xl" />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.trim().length > 0 && setIsSearchOpen(true)}
            className="w-full bg-surface-container-low border-none rounded-xl py-2.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all duration-300 placeholder:text-on-surface-variant/50 text-on-surface" 
            placeholder="Tìm kiếm thông tin (sản phẩm, đơn hàng, khách hàng)..." 
            type="text"
          />
          {/* Search Results Dropdown */}
          {isSearchOpen && searchResults && (
            <div className="absolute top-full left-0 mt-2 w-full max-h-[400px] overflow-y-auto bg-surface-container-low border border-outline-variant shadow-2xl rounded-2xl z-50 p-2 custom-scrollbar">
              {isSearching ? (
                <div className="p-4 text-center text-sm text-on-surface-variant">Đang tìm kiếm...</div>
              ) : (
                <>
                  {searchResults.products?.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-bold text-primary px-2 mb-1 uppercase tracking-wider">Sản phẩm</p>
                      {searchResults.products.map(p => (
                        <Link key={p.id} to={p.link} onClick={() => setIsSearchOpen(false)} className="flex items-center gap-3 p-2 hover:bg-surface-container rounded-xl transition-colors">
                          {p.image && <img src={p.image} alt={p.title} className="w-8 h-8 rounded object-cover" />}
                          <div>
                            <p className="text-sm font-medium text-on-surface line-clamp-1">{p.title}</p>
                            <p className="text-xs text-on-surface-variant line-clamp-1">{p.subtitle}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.orders?.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs font-bold text-primary px-2 mb-1 uppercase tracking-wider">Đơn hàng</p>
                      {searchResults.orders.map(o => (
                        <Link key={o.id} to={o.link} onClick={() => setIsSearchOpen(false)} className="flex flex-col p-2 hover:bg-surface-container rounded-xl transition-colors">
                          <p className="text-sm font-medium text-on-surface">{o.title}</p>
                          <p className="text-xs text-on-surface-variant">Khách: {o.subtitle}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.users?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-primary px-2 mb-1 uppercase tracking-wider">Người dùng</p>
                      {searchResults.users.map(u => (
                        <Link key={u.id} to={u.link} onClick={() => setIsSearchOpen(false)} className="flex items-center gap-3 p-2 hover:bg-surface-container rounded-xl transition-colors">
                          {u.image && <img src={u.image} alt={u.title} className="w-8 h-8 rounded-full object-cover" />}
                          <div>
                            <p className="text-sm font-medium text-on-surface line-clamp-1">{u.title}</p>
                            <p className="text-xs text-on-surface-variant line-clamp-1">{u.subtitle}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {!searchResults.products?.length && !searchResults.orders?.length && !searchResults.users?.length && (
                    <div className="p-4 text-center text-sm text-on-surface-variant">Không tìm thấy kết quả nào</div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="flex items-center gap-2">
          
          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-highest hover:text-primary transition-all duration-300 relative"
            >
              <MdNotifications size={24} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-error text-on-error text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-surface animate-pulse-slow">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            
            <div className={`absolute right-0 top-full mt-3 w-80 bg-surface-container-low border border-outline-variant shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 transform origin-top-right z-50 ${isNotifOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
              <div className="p-3 border-b border-outline-variant flex justify-between items-center bg-surface-container/50">
                <h3 className="text-sm font-bold text-on-surface">Thông báo</h3>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 font-medium">
                    <MdDoneAll size={14} /> Đánh dấu đã đọc
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto custom-scrollbar">
                {notifications && notifications.length > 0 ? (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      onClick={() => handleNotifClick(notif)}
                      className={`p-3 border-b border-outline-variant/50 cursor-pointer hover:bg-surface-container transition-colors ${!notif.read ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <p className={`text-sm ${!notif.read ? 'font-bold text-on-surface' : 'font-medium text-on-surface-variant'}`}>{notif.title}</p>
                        {!notif.read && <span className="w-2 h-2 rounded-full bg-primary mt-1 shrink-0"></span>}
                      </div>
                      <p className="text-xs text-on-surface-variant line-clamp-2">{notif.content}</p>
                      <p className="text-[10px] text-on-surface-variant/70 mt-1">{new Date(notif.createdAt).toLocaleString('vi-VN')}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-sm text-on-surface-variant">Không có thông báo nào</div>
                )}
              </div>
              <div className="p-2 border-t border-outline-variant text-center bg-surface-container/50">
                <Link to="/notifications" onClick={() => setIsNotifOpen(false)} className="text-xs font-bold text-primary hover:underline">Xem tất cả</Link>
              </div>
            </div>
          </div>
          
          {/* Theme Toggle */}
          <button 
            onClick={() => dispatch(toggleDarkMode())}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-highest hover:text-primary transition-all duration-300"
          >
            {darkMode ? <MdLightMode size={24} /> : <MdDarkMode size={24} />}
          </button>
        </div>
        
        <div className="h-8 w-px bg-outline-variant hidden sm:block"></div>
        
        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 hover:bg-surface-container-highest p-1.5 rounded-xl transition-colors duration-300 outline-none"
          >
            <div className="hidden sm:flex flex-col items-end mr-1">
               <span className="text-[13px] font-bold text-on-surface leading-tight">{profile?.name || 'Luminous Executive'}</span>
               <span className="text-[10px] text-primary uppercase font-black tracking-widest leading-tight">{profile?.role?.name || 'Admin'}</span>
            </div>
            <img 
              alt="User Avatar" 
              className="w-10 h-10 rounded-xl border border-primary/20 p-0.5 object-cover shadow-[0_0_15px_rgba(255,135,188,0.15)]" 
              src={profile?.avatarUrl || profile?.avatar || `https://ui-avatars.com/api/?name=${profile?.name || 'Admin'}&background=random`}
            />
          </button>

          <div className={`absolute right-0 top-full mt-3 w-56 bg-surface-container-low border border-outline-variant shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 transform origin-top-right z-50 ${isProfileOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
            <div className="p-4 border-b border-outline-variant bg-surface-container/50">
               <p className="text-sm font-bold text-on-surface">{profile?.name || 'Luminous Executive'}</p>
               <p className="text-xs text-on-surface-variant font-medium mt-0.5 truncate">{profile?.email || 'admin@luminous.com'}</p>
            </div>
            <div className="p-2 space-y-1">
               <Link to="/profile" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors duration-300">
                 <MdPerson size={18} /> Hồ sơ cá nhân
               </Link>
               <Link to="/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors duration-300">
                 <MdSettings size={18} /> Cài đặt tài khoản
               </Link>
            </div>
            <div className="p-2 border-t border-outline-variant">
               <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-error hover:bg-error/10 transition-colors duration-300">
                 <MdLogout size={18} /> Đăng xuất
               </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
