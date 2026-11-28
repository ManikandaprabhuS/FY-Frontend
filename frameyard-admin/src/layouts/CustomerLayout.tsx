import React, { Suspense, useEffect, useState } from 'react';
import HeroSection from '../features/customer/components/HeroSection';
import { Outlet, useLocation } from 'react-router-dom';
import AnnouncementBar from '../features/customer/components/AnnouncementBar';
import CustomerNavbar from '../features/customer/components/CustomerNavbar';
import Footer from '../features/customer/components/Footer';
import { FrameLoader } from '../components/loaders/FrameLoader';
import MobileDock from '../features/customer/components/MobileDock';
import { useStorefrontChrome } from '../features/customer/storefrontChrome';
import { isDockRoute } from '../features/customer/navigation';
import '../features/customer/styles/storefront.css';
import '../features/customer/styles/ui-core-batch.css';
import { useAuthStore } from '../store/authStore';
import {customerOrdersPage} from '../services/customer-orders.service';
import { useCustomerCommerceStore } from '../store/customerCommerceStore';

const CustomerLayout: React.FC = () => {

  const userId = useAuthStore((state) => state.user?.role === 'CUSTOMER' ? state.user.id : null);
  const loadWishlist = useCustomerCommerceStore((state) => state.loadWishlist);
  const { pathname } = useLocation();
  const home = pathname === '/';
  const [visitedHome, setVisitedHome] = useState(home);
  // Retain only the hero, not the rest of Home or any customer-specific route.
  if (home && !visitedHome) setVisitedHome(true);
  // Full-screen pages (log in / sign up) hide the banner, navbar and footer. The mobile
  // dock stays: it is the way around the store on phones (and never shows from 1024px).
  const bare = useStorefrontChrome((state) => state.bare);
  const showDock = isDockRoute(pathname);



  useEffect(() => {
    if (userId) {void loadWishlist(userId);void customerOrdersPage(userId).catch(()=>undefined);}
  }, [loadWishlist, userId]);

  return (
    <div className="fy-store min-h-screen" data-dock={showDock ? 'visible' : 'hidden'} data-bare={bare || undefined}>
      {!bare && <AnnouncementBar />}
      {!bare && <CustomerNavbar />}

      <main>
        {visitedHome && <div hidden={!home}><HeroSection active={home} /></div>}
        <Suspense fallback={<FrameLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {/* One footer for every storefront page, at every screen size. */}
      {!bare && <Footer />}
      <MobileDock routeHidden={!showDock} />
    </div>
  );
};

export default CustomerLayout;
