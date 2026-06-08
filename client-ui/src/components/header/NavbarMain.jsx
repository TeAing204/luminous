import React, { useState } from 'react'
import GlobalSearchBox from './GlobalSearchBox'
import { useSelector, useDispatch } from 'react-redux';
import { removeFromLocalCart, removeFromServerCart, clearCart } from '../../features/cart/cartSlice';
import { logout } from '../../features/auth/authSlice';
import { nameApp } from '../../utils/data';
import { IoMenu, IoSearch } from "react-icons/io5";
import { FaCircleUser, FaUserLarge } from "react-icons/fa6";
import {Avatar, Badge, Button, Menu, MenuItem, Drawer, List, ListItem, ListItemText, Collapse} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { MdExpandLess, MdExpandMore } from 'react-icons/md';
import { FaHeart, FaShoppingCart } from 'react-icons/fa';
import { BsFillBagCheckFill } from "react-icons/bs";
import { IoIosSettings } from "react-icons/io";
import { BiX } from "react-icons/bi";
import { MdOutlineLogout } from "react-icons/md";
import { markNotificationAsRead, markAllNotificationsAsRead } from '../../features/notification/notificationSlice';
import { FaBell } from 'react-icons/fa6';


const NavbarMain = ({ setShowMobileSearch }) => {
    const { settings } = useSelector(state => state.appSettings);
    const displayAppName = settings?.storeName || nameApp;
    const totalQuantity = useSelector(state => state.cart?.data?.totalQuantity || 0);
    const totalPrice = useSelector(state => state.cart?.data?.totalPrice || 0);
    const cartItems = useSelector(state => state.cart?.data?.items || []);
    const wishlistItems = useSelector(state => state.wishlist?.items || []);
    const { items: notificationItems, unreadCount } = useSelector(state => state.notification || { items: [], unreadCount: 0 });

    // Auth state từ Redux
    const { isAuthenticated, user } = useSelector(state => state.auth);
    
    const [anchorEl, setAnchorEl] = useState(null);
    const [anchorEl2, setAnchorEl2] = useState(null);
    const [anchorEl3, setAnchorEl3] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
    const openAccount = Boolean(anchorEl);
    const openCart = Boolean(anchorEl2);
    const openNotification = Boolean(anchorEl3);
    const handleClickAccount = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleCloseAccount = () => {
        setAnchorEl(null);
    };
    const handleClickCart = (event) => {
        setAnchorEl2(event.currentTarget);
    };
    const handleCloseCart = () => {
        setAnchorEl2(null);
    };
    const handleClickNotification = (event) => {
        setAnchorEl3(event.currentTarget);
    };
    const handleCloseNotification = () => {
        setAnchorEl3(null);
    };
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const handleRemoveItem = (item) => {
        if (isAuthenticated && item.cartItemId) {
            dispatch(removeFromServerCart(item.cartItemId));
        } else {
            dispatch(removeFromLocalCart(item.variantId));
        }
    }

    const handleReadNotification = (notification) => {
        if (!notification.isRead) {
            dispatch(markNotificationAsRead(notification.id));
        }
        handleCloseNotification();
        if (notification.type === 'ORDER' && notification.referenceId) {
            navigate('/account', { state: { tab: 'orders' } });
        }
    }

    const handleMarkAllRead = () => {
        dispatch(markAllNotificationsAsRead());
    }

    const handleLogout = async () => {
        handleCloseAccount();
        await dispatch(logout());
        dispatch(clearCart());
        navigate("/");
    };

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

  return (
    <div className='w-full h-[88px] flex items-center justify-between border-b border-gray-200'>
        <div className='text-2xl font-semibold'>
            {displayAppName}
        </div>
        <div className='hidden lg:flex items-center'>
            <GlobalSearchBox />
        </div>
        
        <div className='flex items-center'>
            <div onClick={() => setShowMobileSearch(prev => !prev)} className='block lg:hidden m-2 mt-1'>
                <IoSearch size="24px"/>
            </div>

            {/* Notification */}
            {isAuthenticated && (
                <>
                    <Button onClick={handleClickNotification} color='black' sx={{textTransform: "none", transition: "all 0.3s", "&:hover": {color: "var(--main-color)"}, minWidth: 'auto'}}>
                        <div className='flex items-stretch gap-2'>
                            <Badge badgeContent={unreadCount} sx={{ '& .MuiBadge-badge': {height: "16px", minWidth: "16px", borderRadius: '50%', padding: 0, fontSize: "0.6rem", backgroundColor: "var(--main-color)", color: "white"}}}>
                                <span><FaBell size="20px"/></span>
                            </Badge>
                            <span className='hidden md:block'>Thông báo</span>
                        </div>
                    </Button>
                    <Menu
                        anchorEl={anchorEl3}
                        open={openNotification}
                        onClose={handleCloseNotification}
                        PaperProps={{sx:{mt: 2, minWidth: '350px', maxWidth: '350px', maxHeight: '450px'}}}
                    >
                        <div className='px-4 py-3 border-b flex justify-between items-center text-(--title-color) font-semibold'>
                            <span>Thông báo mới</span>
                            {unreadCount > 0 && (
                                <span className="text-xs text-(--main-color) cursor-pointer hover:underline" onClick={handleMarkAllRead}>Đánh dấu đã đọc</span>
                            )}
                        </div>
                        {notificationItems.length > 0 ? (
                            notificationItems.map((item) => (
                                <MenuItem key={item.id} onClick={() => handleReadNotification(item)} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', py: 1.5, px: 2, borderBottom: '1px solid #f3f4f6', backgroundColor: item.isRead ? 'transparent' : '#fff5f5', whiteSpace: 'normal' }}>
                                    <span className={`text-sm ${item.isRead ? 'text-gray-700' : 'text-(--main-color) font-bold'} mb-1`}>{item.title}</span>
                                    <span className={`text-xs ${item.isRead ? 'text-gray-500' : 'text-gray-700 font-medium'}`}>{item.content}</span>
                                    <span className="text-[10px] text-gray-400 mt-1">{new Date(item.createdAt).toLocaleString('vi-VN')}</span>
                                </MenuItem>
                            ))
                        ) : (
                            <div className='py-6 text-center text-sm text-gray-500'>Không có thông báo nào!</div>
                        )}
                    </Menu>
                </>
            )}

            <Button onClick={handleClickAccount} color='black' sx={{textTransform: "none", transition: "all 0.3s", "&:hover": {color: "var(--main-color)"}, minWidth: 'auto'}}>
                <div className='flex items-stretch gap-2'>
                    <span><FaUserLarge size="20px"/></span>
                    <span className='hidden md:block'>
                        {isAuthenticated ? user?.name?.split(' ').pop() : 'Tài khoản'}
                    </span>
                </div>
            </Button>
            <Menu
                anchorEl={anchorEl}
                open={openAccount}
                onClose={handleCloseAccount}
                PaperProps={{sx:{mt: 2}}}
            >   
                {isAuthenticated ? (
                    <div>
                        {/* Header: Tên user */}
                        <div className='px-4 py-2 border-b border-gray-200'>
                            <p className='font-semibold text-(--title-color)'>{user?.name}</p>
                            <p className='text-xs text-gray-500'>{user?.email}</p>
                        </div>
                        <MenuItem onClick={() => { handleCloseAccount(); navigate('/account'); }}>
                            <FaCircleUser className='mr-2'/>
                            Hồ sơ cá nhân
                        </MenuItem>
                        <MenuItem onClick={() => { handleCloseAccount(); navigate('/account'); }}>
                            <BsFillBagCheckFill className='mr-2'/>
                            Đơn hàng của tôi
                        </MenuItem>
                        <MenuItem onClick={() => { handleCloseAccount(); navigate('/account'); }}>
                            <IoIosSettings className='mr-2'/>
                            Cài đặt
                        </MenuItem>
                        <MenuItem onClick={handleLogout} sx={{color: 'red'}}>
                            <MdOutlineLogout className='mr-2'/>
                            Đăng xuất
                        </MenuItem>
                    </div>
                ) : (
                    <div>
                        <MenuItem className='flex flex-col border-b'>
                            <span className='text-(--main-color)'>Chào mừng đến với chúng tôi</span>
                            <span className='text-xs'>Đăng nhập tài khoản và quản lý đơn hàng</span>
                        </MenuItem>
                        <div className='flex flex-col my-2 gap-4'>
                            <Button 
                                component={Link} 
                                to="/register" 
                                onClick={handleCloseAccount}
                                variant='contained' 
                                sx={{mx: 2, bgcolor: 'var(--main-color)', borderRadius: '30px'}}
                            >
                                Đăng ký
                            </Button>
                            <Button 
                                component={Link} 
                                to="/login" 
                                onClick={handleCloseAccount}
                                variant='outlined' 
                                sx={{mx: 2, borderRadius: '30px'}}
                            >
                                Đăng nhập
                            </Button>
                        </div>
                    </div>
                )}
            </Menu>
            <Button component={Link} to="/account" state={{ tab: 'wishlist' }} color='black' sx={{textTransform: "none", transition: "all 0.3s", "&:hover": {color: "var(--main-color)"}, minWidth: 'auto'}}>
                <div className='flex items-stretch gap-2'>
                    <Badge badgeContent={wishlistItems.length} sx={{ '& .MuiBadge-badge': {height: "16px", minWidth: "16px", borderRadius: '50%', padding: 0, fontSize: "0.6rem", backgroundColor: "var(--main-color)", color: "white"}}}>
                        <span><FaHeart size="20px"/></span>
                    </Badge>
                    <span className='hidden md:block'>Yêu thích</span>
                </div>
            </Button>
            <Button onClick={handleClickCart} color='black' sx={{textTransform: "none", transition: "all 0.3s", "&:hover": {color: "var(--main-color)"}, minWidth: 'auto', pr: 0}}>
                <div className='flex items-stretch gap-2'>
                    <Badge badgeContent={totalQuantity} sx={{ '& .MuiBadge-badge': {height: "16px", minWidth: "16px", borderRadius: '50%', padding: 0, fontSize: "0.6rem", backgroundColor: "var(--main-color)", color: "white"}}}>
                        <span><FaShoppingCart size="20px"/></span>
                    </Badge>
                    <span className='hidden md:block'>Giỏ hàng</span>
                </div>
            </Button>
            <Menu
                anchorEl={anchorEl2}
                open={openCart}
                onClose={handleCloseCart}
                PaperProps={{sx:{mt: 2, minWidth: '320px'}}}
                
            >   
                <div className='px-4 py-2 pb-4 border-b text-(--main-color) border-gray-300'>
                    <span>Giỏ hàng ({totalQuantity})</span>
                </div>
                {cartItems.length > 0 ? (
                    cartItems.map((item, index) => (
                        <MenuItem key={index} sx={{display: 'flex', justifyContent: 'space-between', py: 2, borderBottom: '1px solid #ddd', whiteSpace: 'normal'}}>
                            <div className='flex items-center gap-3 w-full pr-4'>
                                <Avatar src={item.imageUrl} variant='rounded' sx={{ width: 48, height: 48 }}/>
                                <div className='flex flex-col text-sm flex-1'>
                                    <span className='text-(--main-color) font-medium line-clamp-1'>{item.productName}</span>
                                    <span className='text-xs text-gray-500'>[{item.variantName}]</span>
                                    <span className='text-xs font-semibold'>{item.quantity} × {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}</span>
                                </div>
                            </div>
                            <Button onClick={() => handleRemoveItem(item)} sx={{minWidth: 'auto', p: 1}}>
                                <BiX className='text-xl text-(--main-color)'/>
                            </Button>
                        </MenuItem>
                    ))
                ) : (
                    <div className='py-6 text-center text-sm text-gray-500'>
                        Giỏ hàng của bạn đang trống!
                    </div>
                )}
                
                <div className='bg-(--cream-color) mt-2'>
                    <div className='p-4 flex items-center justify-between text-sm font-semibold'>
                        <span>Tổng tạm tính:</span>
                        <span className='text-(--main-color) text-lg'>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalPrice)}</span>
                    </div>
                    <div className='px-4 flex justify-around items-center gap-x-4 mb-4 pb-2'>
                        <Button component={Link} to="/cart" onClick={handleCloseCart} variant='outlined' sx={{color: 'var(--main-color)', borderColor: 'var(--main-color)', borderRadius: '40px', width: '50%'}}>Giỏ hàng</Button>
                        <Button component={Link} to="/checkout" onClick={handleCloseCart} variant='contained' sx={{borderRadius: '40px', backgroundColor: 'var(--main-color)', width: '50%'}}>Thanh toán</Button>
                    </div>
                </div>
            </Menu>
            <div className='block lg:hidden'>
                <Button onClick={toggleMobileMenu} sx={{minWidth: 'auto', pr: 0, ml: '10px'}}>
                    <IoMenu size="24px" color='var(--main-color)'/>
                </Button>
            </div>
        </div>

        {/* Mobile Menu Drawer */}
        <Drawer
            anchor="right"
            open={mobileMenuOpen}
            onClose={() => setMobileMenuOpen(false)}
            PaperProps={{ sx: { width: '80%', maxWidth: '300px' } }}
        >
            <div className='p-4 border-b border-gray-200 flex justify-between items-center'>
                <span className='text-xl font-bold text-(--main-color)'>{displayAppName}</span>
                <Button onClick={() => setMobileMenuOpen(false)} sx={{ minWidth: 'auto', p: 0 }}>
                    <BiX size="28px" color="gray" />
                </Button>
            </div>
            <List component="nav" sx={{ pt: 2 }}>
                <ListItem button component={Link} to="/" onClick={() => setMobileMenuOpen(false)}>
                    <ListItemText primary="Trang chủ" sx={{ '& .MuiTypography-root': { fontWeight: '500' } }} />
                </ListItem>
                <ListItem button component={Link} to="/about" onClick={() => setMobileMenuOpen(false)}>
                    <ListItemText primary="Giới thiệu" sx={{ '& .MuiTypography-root': { fontWeight: '500' } }} />
                </ListItem>
                
                <ListItem button onClick={() => setMobileCategoriesOpen(!mobileCategoriesOpen)}>
                    <ListItemText primary="Danh mục" sx={{ '& .MuiTypography-root': { fontWeight: '500' } }} />
                    {mobileCategoriesOpen ? <MdExpandLess size={24} /> : <MdExpandMore size={24} />}
                </ListItem>
                <Collapse in={mobileCategoriesOpen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        {[
                            { label: "Áo", to: "/tops" },
                            { label: "Quần", to: "/bottoms" },
                            { label: "Giày", to: "/shoes" },
                            { label: "Túi xách", to: "/bags" },
                            { label: "Phụ kiện", to: "/accessories" },
                        ].map((child) => (
                            <ListItem key={child.label} button component={Link} to={child.to} sx={{ pl: 4 }} onClick={() => setMobileMenuOpen(false)}>
                                <ListItemText primary={child.label} sx={{ '& .MuiTypography-root': { fontSize: '0.9rem', color: 'gray' } }} />
                            </ListItem>
                        ))}
                    </List>
                </Collapse>

                <ListItem button component={Link} to="/products" onClick={() => setMobileMenuOpen(false)}>
                    <ListItemText primary="Sản phẩm" sx={{ '& .MuiTypography-root': { fontWeight: '500' } }} />
                </ListItem>
                <ListItem button component={Link} to="/contact" onClick={() => setMobileMenuOpen(false)}>
                    <ListItemText primary="Liên hệ" sx={{ '& .MuiTypography-root': { fontWeight: '500' } }} />
                </ListItem>
            </List>
        </Drawer>
    </div>
  )
}

export default NavbarMain