import React, { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { closeSidebar, toggleSidebarCollapse } from '../store/slices/uiSlice';
import { fetchProfile } from '../store/slices/profileSlice';
import { 
  MdDashboard, MdInventory, MdCategory, MdShoppingCart, MdGroup, 
  MdReviews, MdConfirmationNumber, MdWarehouse, MdAnalytics, 
  MdSettings, MdClose, MdChevronLeft, MdChevronRight, MdKeyboardArrowDown, MdPalette, MdViewCarousel, MdChat
} from 'react-icons/md';

const navItems = [
  { path: '/', icon: <MdDashboard />, label: 'Tổng quan', permission: 'DASHBOARD_VIEW', alwaysShow: true },
  { 
    label: 'Danh mục', 
    icon: <MdInventory />, 
    children: [
      { path: '/products', label: 'Sản phẩm', permission: 'PRODUCTS_VIEW' },
      { path: '/categories', label: 'Ngành hàng', permission: 'CATEGORIES_VIEW' },
      { path: '/brands', label: 'Thương hiệu', permission: 'PRODUCTS_VIEW' },
    ]
  },
  {
    label: 'Bán hàng',
    icon: <MdShoppingCart />,
    children: [
      { path: '/orders', label: 'Đơn hàng', permission: 'ORDERS_VIEW' },
      { path: '/coupons', label: 'Khuyến mãi', permission: 'COUPONS_VIEW' },
    ]
  },
  {
    label: 'Cửa hàng',
    icon: <MdViewCarousel />,
    children: [
      { path: '/store-setting', label: 'Thương hiệu', permission: 'SETTINGS_VIEW' },
      { path: '/banners', label: 'Banners', permission: 'DASHBOARD_VIEW' },
    ]
  },
  {
    label: 'Người dùng',
    icon: <MdGroup />,
    children: [
      { path: '/customers', label: 'Khách hàng', permission: 'CUSTOMERS_VIEW' },
      { path: '/staff', label: 'Nhân viên', permission: 'STAFF_VIEW' },
      { path: '/roles', label: 'Vai trò', permission: 'ROLES_VIEW' },
    ]
  },
  {
    label: 'Vận hành',
    icon: <MdWarehouse />,
    children: [
      { path: '/inventory/suppliers', label: 'Nhà cung cấp', permission: 'PRODUCTS_VIEW' },
      { path: '/inventory/purchase-orders', label: 'Đơn nhập hàng', permission: 'PRODUCTS_VIEW' },
      { path: '/audit-logs', label: 'Nhật ký hệ thống', permission: 'DASHBOARD_VIEW' },
    ]
  },
  { path: '/reviews', icon: <MdReviews />, label: 'Đánh giá', permission: 'REVIEWS_VIEW' },
  { path: '/chat', icon: <MdChat />, label: 'Hỗ trợ', permission: 'CUSTOMERS_VIEW', showUnread: true },
  { path: '/analytics', icon: <MdAnalytics />, label: 'Thống kê', permission: 'ANALYTICS_VIEW' },
];

function NavItem({ item, isSidebarCollapsed, closeSidebar, dispatch }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const location = window.location.pathname; // For active checking

  const hasChildren = item.children && item.children.length > 0;
  
  // Auto expand if any child is active
  React.useEffect(() => {
    if (hasChildren && item.children.some(child => location.startsWith(child.path))) {
      setIsExpanded(true);
    }
  }, [location, hasChildren, item.children]);

  if (hasChildren) {
    return (
      <div className="flex flex-col">
        <button
          onClick={() => {
            if (isSidebarCollapsed) {
               dispatch(toggleSidebarCollapse());
               setIsExpanded(true);
            } else {
               setIsExpanded(!isExpanded);
            }
          }}
          className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ease-in-out whitespace-nowrap text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium w-full`}
        >
          <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center w-full' : 'gap-3'}`}>
            <div className="text-xl flex-shrink-0">{item.icon}</div>
            {!isSidebarCollapsed && <span className="font-['Inter'] tracking-wide text-sm">{item.label}</span>}
          </div>
          {!isSidebarCollapsed && (
            <div className={`text-on-surface-variant transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
               <MdKeyboardArrowDown size={18} />
            </div>
          )}
        </button>
        {/* Children details */}
        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded && !isSidebarCollapsed ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
          <div className="flex flex-col gap-1 pl-11 pr-2">
            {item.children.map(child => (
               <NavLink
                 key={child.path}
                 to={child.path}
                 onClick={() => { if (window.innerWidth < 768) dispatch(closeSidebar()); }}
                 className={({ isActive }) => 
                   `flex items-center px-4 py-2.5 rounded-lg transition-all duration-300 ease-in-out whitespace-nowrap text-sm
                   ${isActive 
                     ? 'text-primary bg-primary/10 font-bold' 
                     : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium'}`
                 }
               >
                 <span className="w-1.5 h-1.5 rounded-full bg-current mr-3 opacity-50"></span>
                 {child.label}
               </NavLink>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <NavLink
      to={item.path}
      onClick={() => { if (window.innerWidth < 768) dispatch(closeSidebar()); }}
      className={({ isActive }) => 
        `relative flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-xl transition-all duration-300 ease-in-out whitespace-nowrap
        ${isActive 
          ? 'text-primary bg-surface-container-highest font-bold md:scale-95' 
          : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium'}`
      }
    >
      <div className="text-xl flex-shrink-0 relative">
        {item.icon}
        {item.showUnread && item._unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
            {item._unreadCount > 9 ? '9+' : item._unreadCount}
          </span>
        )}
      </div>
      {!isSidebarCollapsed && (
        <span className="font-['Inter'] tracking-wide text-sm">{item.label}</span>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const dispatch = useDispatch();
  const { isSidebarOpen, isSidebarCollapsed } = useSelector(state => state.ui);
  const { data: profile } = useSelector(state => state.profile);
  const { permissions, user } = useSelector(state => state.auth);
  const { totalUnread } = useSelector(state => state.adminChat);

  // Admin có tất cả quyền, bypass filter
  const isAdmin = user?.role === 'ROLE_Admin' || user?.role === 'ROLE_ADMIN';

  const hasPermission = (perm) => {
    if (isAdmin) return true;
    if (!perm) return true;
    return permissions.includes(perm);
  };

  // Lọc navItems theo permissions
  const filteredNavItems = useMemo(() => {
    return navItems
      .map(item => {
        // Item có children → lọc children trước
        if (item.children) {
          const visibleChildren = item.children.filter(child => hasPermission(child.permission));
          if (visibleChildren.length === 0) return null; // Ẩn group nếu không còn child nào
          return { ...item, children: visibleChildren };
        }
        // Item đơn → check permission (alwaysShow = luôn hiện, vd Dashboard)
        if (item.alwaysShow) return item;
        const filtered = hasPermission(item.permission) ? item : null;
        // Gắn số unread vào nav item chat
        if (filtered && filtered.showUnread) {
          return { ...filtered, _unreadCount: totalUnread };
        }
        return filtered;
      })
      .filter(Boolean);
  }, [permissions, isAdmin, totalUnread]);

  useEffect(() => {
    if (!profile) {
      dispatch(fetchProfile());
    }
  }, [dispatch, profile]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[55] md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => dispatch(closeSidebar())}
        />
      )}

      {/* Sidebar Content */}
      <aside 
        className={`fixed md:sticky top-0 left-0 h-screen bg-surface-container-low flex flex-col p-4 md:p-6 gap-2 border-r border-outline-variant z-[60] transition-all duration-300 overflow-hidden
          ${isSidebarCollapsed ? 'w-24' : 'w-64'}
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className={`flex items-center mb-10 h-12 ${isSidebarCollapsed ? 'justify-center' : 'justify-between px-2'}`}>
          {!isSidebarCollapsed && (
            <div className="overflow-hidden transition-all duration-300">
              <h1 className="text-2xl font-black tracking-tighter bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">Luminous</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-bold mt-1">Executive Suite</p>
            </div>
          )}
          {isSidebarCollapsed && (
            <h1 className="text-2xl font-black tracking-tighter text-primary mx-auto">L</h1>
          )}
          
          <button 
            onClick={() => dispatch(closeSidebar())}
            className="md:hidden text-on-surface-variant hover:text-on-surface"
          >
            <MdClose size={24} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 flex-1 no-scrollbar overflow-y-auto overflow-x-hidden">
          {filteredNavItems.map((item, index) => (
            <NavItem 
              key={item.label || index} 
              item={item} 
              isSidebarCollapsed={isSidebarCollapsed} 
              closeSidebar={closeSidebar} 
              dispatch={dispatch} 
            />
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-outline-variant space-y-2">
          {/* Collapse Toggle for Desktop */}
          <button
            onClick={() => dispatch(toggleSidebarCollapse())}
            className={`hidden md:flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 text-on-surface-variant hover:bg-surface-container hover:text-on-surface rounded-xl transition-all w-full`}
          >
            <div className="text-xl flex-shrink-0">
              {isSidebarCollapsed ? <MdChevronRight /> : <MdChevronLeft />}
            </div>
            {!isSidebarCollapsed && (
              <span className="font-['Inter'] font-medium tracking-wide text-sm">Thu gọn</span>
            )}
          </button>

          {hasPermission('SETTINGS_VIEW') && (
            <>

              <NavLink
                to="/settings"
                className={({ isActive }) => 
                  `flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-xl transition-all duration-300 ease-in-out whitespace-nowrap
                  ${isActive 
                    ? 'text-primary bg-surface-container-highest font-bold md:scale-95' 
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium'}`
                }
              >
                <div className="text-xl flex-shrink-0"><MdSettings /></div>
                {!isSidebarCollapsed && (
                  <span className="font-['Inter'] font-medium tracking-wide text-sm">Cài đặt</span>
                )}
              </NavLink>
            </>
          )}

          {!isSidebarCollapsed && (
            <div className="flex items-center gap-3 px-4 py-4 mt-2 bg-surface-container rounded-2xl w-full">
              <img alt="User Avatar" className="w-10 h-10 rounded-full object-cover border-2 border-primary/20 flex-shrink-0" src={profile?.avatarUrl || profile?.avatar || `https://ui-avatars.com/api/?name=${profile?.name || 'Admin'}&background=random`} />
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-on-surface truncate">{profile?.name || 'Đang tải...'}</p>
                <p className="text-[10px] text-on-surface-variant truncate">{profile?.role?.name || '...'}</p>
              </div>
            </div>
          )}

          {isSidebarCollapsed && (
            <div className="flex justify-center mt-2 w-full">
               <img alt="User Avatar" className="w-10 h-10 rounded-full object-cover border-2 border-primary/20" src={profile?.avatarUrl || profile?.avatar || `https://ui-avatars.com/api/?name=${profile?.name || 'Admin'}&background=random`} />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
