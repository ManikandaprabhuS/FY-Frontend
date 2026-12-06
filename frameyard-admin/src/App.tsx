import { RouterProvider } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import router from './routes';
import { Toaster } from 'react-hot-toast';
import { toastOptions } from './utils/toast';
import { ToastCard } from './components/ui/ToastCard';
import AppErrorBoundary from './pages/errors/AppErrorBoundary';
import {startSessionSync} from './services/session-sync';

function App() {
  const checkAuth = useAuthStore(state => state.checkAuth);
  useEffect(() => { void checkAuth(); }, [checkAuth]);
  useEffect(startSessionSync, []);
  return (
    <AppErrorBoundary>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        gutter={10}
        toastOptions={toastOptions}
        containerClassName="fy-toaster"
      >
        {(t) => <ToastCard t={t} />}
      </Toaster>
    </AppErrorBoundary>
  );
}

export default App;
