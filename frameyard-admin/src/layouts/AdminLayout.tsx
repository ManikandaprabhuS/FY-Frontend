import React, { useState, useEffect } from 'react';
import {refundRequestsService,REFUNDS_CHANGED} from '../services/refund-requests.service';
import {NOTIFICATIONS_CHANGED} from '../services/notification-realtime';
import { useNotificationStore } from '../store/notificationStore';
import NotificationOrderText from '../components/ui/NotificationOrderText';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useNotifications from '../hooks/useNotifications';
import GlobalAdminSearch from '../components/admin/GlobalAdminSearch';
import fyLogoIcon from '../assets/fy-logo-icon.jpeg';
import { 
  XCircle,
  Trash2,
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Bell, 
  User, 
  Settings, 
  Menu, 
  X, 
  Search, 

  LogOut,
  ChevronRight,
  IdCard,
  Heart,


  Mail,
  CalendarDays,
  Star,
  BadgePercent,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [refundPending,setRefundPending]=useState(0);
  useEffect(()=>{if(!user?.id||!['ADMIN','EMPLOYEE'].includes(user.role))return;let active=true;let timer:ReturnType<typeof setTimeout>;const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{void refundRequestsService.list({limit:1}).then(data=>{if(active)setRefundPending((data.summary.REQUESTED??0)+(data.summary.UNDER_REVIEW??0));}).catch(()=>undefined);},200);};refresh();window.addEventListener(REFUNDS_CHANGED,refresh);window.addEventListener(NOTIFICATIONS_CHANGED,refresh);return()=>{active=false;clearTimeout(timer);window.removeEventListener(REFUNDS_CHANGED,refresh);window.removeEventListener(NOTIFICATIONS_CHANGED,refresh);};},[user?.id,user?.role]);
  const { notifications, toggleNotificationRead } = useNotifications(true);
  const avatarInitial = user?.name?.charAt(0) || 'U';

  // Close mobile drawer on route change
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setMobileMenuOpen(false);
      setNotifDropdownOpen(false);
      setProfileDropdownOpen(false);
      setMobileSearchOpen(false);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/fyadminlogin', { replace: true });
  };



  const navLinks = [
    { name: 'Overview', path: '/admin/overview', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
    { name: 'Refund Requests', path: '/admin/refund-requests', icon: XCircle },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Wishlists', path: '/admin/wishlists', icon: Heart },
    { name: 'Reviews & Ratings', path: '/admin/reviews', icon: Star },
    { name: 'Offers', path: '/admin/offers', icon: BadgePercent },
    { name: 'Photo Cleanup', path: '/admin/photo-cleanup', icon: Trash2 },
    { name: 'Newsletter', path: '/admin/newsletter', icon: Mail },
    { name: 'Appointments', path: '/admin/appointments', icon: CalendarDays },
    { name: 'Notifications', path: '/admin/notifications', icon: Bell },
    { name: 'Employees', path: '/admin/employees', icon: IdCard, adminOnly: true },
    { name: 'Profile', path: '/admin/profile', icon: User },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ].filter((link) => !link.adminOnly || user?.role === 'ADMIN');

  // Breadcrumb generator
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    return paths.map((path, idx) => {
      const isLast = idx === paths.length - 1;
      const formatted = paths[1] === 'customers' && idx === 2 ? 'Customer Profile' : paths[1] === 'products' && idx === 2 && path === 'new' ? 'Add Product' : path.charAt(0).toUpperCase() + path.slice(1);
      return (
        <React.Fragment key={path}>
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant/40" />}
          <span className={`${isLast ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}>
            {formatted}
          </span>
        </React.Fragment>
      );
    });
  };

  const unreadCount = useNotificationStore(state => state.unreadCount);

  return (
    <div className="admin-monochrome min-h-screen bg-background flex text-on-background">
      
      {/* ------------------------------------------------------------- */}
      {/* DESKTOP SIDEBAR */}
      {/* ------------------------------------------------------------- */}
      <aside 
        className="hidden md:flex h-screen fixed left-0 top-0 w-[72px] bg-surface-container-lowest border-r border-outline-variant flex-col px-3 py-stack-lg z-50 transition-all duration-300"
      >
        <Link
          to="/admin/overview"
          className="mb-8 flex items-center justify-center gap-3 flex-shrink-0 rounded-xl transition-transform hover:scale-105"
          title="FrameYaad Admin"
        >
          <img src={fyLogoIcon} alt="FrameYaad logo" className="h-9 w-9 rounded-xl object-contain p-1" />
        </Link>
        
        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname.startsWith(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center rounded-lg text-sm transition-all duration-200 relative ${
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-sm'
                    : 'text-secondary hover:bg-surface-container-high hover:text-on-surface'
                } p-2.5 justify-center`}
                title={link.name}
              >
                <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-primary' : 'text-secondary'}`} />
                {link.name === 'Notifications' && unreadCount > 0 && (
                  <span className="absolute right-2 top-2 w-2 h-2 bg-error rounded-full animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Card bottom */}
        {user && (
          <div className="mt-auto border-t border-outline-variant flex-shrink-0 pt-4 px-3">
            <div className="flex flex-col items-center justify-between gap-3">
              
              <button 
                onClick={handleLogout}
                className="p-1.5 hover:bg-error/10 hover:text-error text-on-surface-variant rounded-lg transition-colors flex-shrink-0"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* ------------------------------------------------------------- */}
      {/* MOBILE DRAWER */}
      {/* ------------------------------------------------------------- */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-50 md:hidden transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      <aside className={`fixed top-0 bottom-0 left-0 w-sidebar-width bg-surface border-r border-outline-variant flex flex-col py-stack-lg px-stack-md z-50 md:hidden transition-transform duration-300 transform ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between mb-8 px-4">
          <Link to="/admin/overview" className="flex items-center gap-3" onClick={() => setMobileMenuOpen(false)}>
            <img src={fyLogoIcon} alt="FrameYaad logo" className="h-9 w-9 rounded-xl object-contain p-1" />
            <div>
              <h1 className="font-sans text-lg font-bold text-on-surface">FrameYaad</h1>
              <p className="text-[10px] font-semibold text-secondary tracking-wider uppercase">Admin</p>
            </div>
          </Link>
          <button 
            className="p-1.5 hover:bg-surface-container rounded-lg text-on-surface"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname.startsWith(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container font-semibold shadow-sm'
                    : 'text-secondary hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-primary' : 'text-secondary'}`} />
                <span>{link.name}</span>
                {link.name==='Refund Requests'&&refundPending>0&&<span aria-label={refundPending+' pending refund requests'} className="ml-auto rounded-full bg-primary/10 px-2 py-1 text-xs font-bold">{refundPending}</span>}
                {link.name === 'Notifications' && unreadCount > 0 && (
                  <span className="ml-auto w-5 h-5 bg-error text-on-error text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {user && (
          <div className="mt-auto px-4 pt-4 border-t border-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-3">

              <div className="text-left">
                <p className="text-sm font-semibold text-on-surface leading-none">{user.name}</p>
                <p className="text-[11px] text-on-surface-variant mt-1">{user.role}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-1.5 hover:bg-error/10 hover:text-error text-on-surface-variant rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* ------------------------------------------------------------- */}
      {/* MAIN VIEWPORT WRAPPER */}
      {/* ------------------------------------------------------------- */}
      <div className="flex-1 flex flex-col w-full max-w-full min-h-screen transition-all duration-300 md:ml-[72px]">
        
        {/* Sticky Header */}
        <header className="sticky top-0 z-40 bg-surface-container-lowest border-b border-outline-variant shadow-sm transition-all">
          <div className="h-topbar-height flex items-center justify-between px-margin-mobile md:px-margin-desktop">
          
          {/* Mobile hamburger menu & logo */}
          <div className="md:hidden flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-on-surface-variant hover:bg-surface-container rounded-lg transition-all scale-95 duration-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-sans text-md font-bold text-on-surface">FrameYaad</span>
          </div>

          {/* Breadcrumbs (Desktop) */}
          <div data-admin-breadcrumbs className="hidden md:flex items-center gap-2 text-on-surface-variant font-medium text-sm">
            {getBreadcrumbs()}
          </div>

          {/* Search, Notifications & Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Search (Desktop) */}
            <div className="hidden w-64 lg:block"><GlobalAdminSearch /></div>


            <button
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container lg:hidden"
              title="Search"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            {/* Notification drop */}
            <div className="relative">
              <button 
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-all relative"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-error text-on-error text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-surface-container-lowest shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifDropdownOpen(false)} />
                  <div className="fixed left-3 right-3 top-[calc(var(--spacing-topbar-height)+8px)] max-h-[70vh] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl z-50 overflow-hidden md:absolute md:left-auto md:right-0 md:top-full md:mt-2 md:w-80 md:max-h-none transform origin-top-right">
                    <div className="p-3 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
                      <span className="text-xs font-bold text-on-surface">Recent Notifications</span>
                      <Link to="/admin/notifications" className="text-[11px] text-primary hover:underline">View All</Link>
                    </div>
                    <div className="max-h-[calc(70vh-48px)] overflow-y-auto divide-y divide-outline-variant/30 custom-scrollbar md:max-h-64">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-on-surface-variant">No alerts.</div>
                      ) : (
                        notifications.slice(0, 4).map((notif) => (
                          <div 
                            key={notif.id} 
                            role="link"
                            tabIndex={0}
                            aria-label={'View notification: ' + notif.title}
                            onKeyDown={event => {
                              if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
                              event.preventDefault();
                              setNotifDropdownOpen(false);
                              navigate('/admin/notifications');
                            }}
                            onClick={() => {
                              setNotifDropdownOpen(false);
                              navigate('/admin/notifications');
                            }}
                            className={`p-3 text-left hover:bg-surface transition-colors cursor-pointer ${!notif.read ? 'bg-primary/5' : ''}`}
                          >
                            <p className={"text-xs font-bold flex items-center gap-1 "+(notif.type==="ORDER_CANCELLED"?"text-red-700":"text-on-surface")}>{notif.type==="ORDER_CANCELLED"&&<XCircle size={15} aria-hidden/>}{notif.actionUrl && !/\bFY-[A-Za-z0-9]+\b/.test(notif.title) ? <Link to={notif.actionUrl} onClick={event => { event.stopPropagation(); toggleNotificationRead(notif.id); setNotifDropdownOpen(false); }} className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{notif.title}</Link> : <NotificationOrderText text={notif.title} notification={notif} onRead={() => toggleNotificationRead(notif.id)} onNavigate={() => setNotifDropdownOpen(false)} />}</p>
                            <p className={"text-[11px] mt-0.5 "+(notif.type==="ORDER_CANCELLED"?"text-red-700 font-bold":"text-on-surface-variant line-clamp-2")}><NotificationOrderText text={notif.message} notification={notif} onRead={() => toggleNotificationRead(notif.id)} onNavigate={() => setNotifDropdownOpen(false)} /></p>
                            {notif.readBy && <p className="mt-1 text-[10px] text-on-surface-variant">Read by {notif.readBy.name} ({notif.readBy.role})</p>}
                            <span className="text-[9px] text-on-surface-variant/60 mt-1 block">
                              {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>



            <div className="h-6 w-px bg-outline-variant mx-1" />

            {/* Profile Avatar click */}
            {user && (
              <div className="relative" onKeyDown={event => { if (event.key === 'Escape') { setProfileDropdownOpen(false); event.currentTarget.querySelector('button')?.focus(); } }}>
                <button type="button" title={`${user.name} (${user.role})`} aria-label="Account menu" aria-expanded={profileDropdownOpen} aria-haspopup="menu" onClick={() => setProfileDropdownOpen(value => !value)} onKeyDown={event => { if (event.key === 'Escape') setProfileDropdownOpen(false); }} className="w-8 h-8 rounded-full bg-surface-variant border border-outline-variant overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all flex items-center justify-center text-xs font-bold text-primary">{avatarInitial}</button>
                {profileDropdownOpen && <><div className="fixed inset-0 z-40" onClick={() => setProfileDropdownOpen(false)} /><div role="menu" aria-label="Account" className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-outline-variant bg-surface-container-lowest p-1 shadow-xl"><div className="mb-1 border-b border-outline-variant px-3 py-2"><p className="truncate text-xs font-bold">{user.name}</p><p className="text-[10px] text-on-surface-variant">{user.role}</p></div><Link role="menuitem" to="/admin/profile" onClick={() => setProfileDropdownOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-surface"><User className="h-4 w-4" />Profile</Link><button role="menuitem" onClick={() => { setProfileDropdownOpen(false); void handleLogout(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold hover:bg-surface"><LogOut className="h-4 w-4" />Log Out</button></div></>}
              </div>
            )}

          </div>
          </div>

          {mobileSearchOpen && (
            <div className="flex items-center gap-2 border-t border-outline-variant bg-surface-container-lowest px-margin-mobile py-3 lg:hidden">
              <GlobalAdminSearch autoFocus onNavigate={() => setMobileSearchOpen(false)} />
              <button type="button" onClick={() => setMobileSearchOpen(false)} aria-label="Close search" className="shrink-0 rounded-lg p-1.5 text-on-surface-variant"><X className="h-4 w-4" /></button>
            </div>
          )}
        </header>

        {/* Viewport content */}
        <main className="flex-1 p-margin-mobile md:p-margin-desktop bg-surface w-full max-w-container-max mx-auto">
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default AdminLayout;
