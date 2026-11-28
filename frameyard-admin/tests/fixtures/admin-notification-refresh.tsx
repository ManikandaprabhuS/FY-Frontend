import {createRoot} from 'react-dom/client';
import {MemoryRouter} from 'react-router-dom';
import NotificationsPage from '../../src/pages/notifications/NotificationsPage';
import {useAuthStore} from '../../src/store/authStore';
import {useNotificationStore} from '../../src/store/notificationStore';
import '../../src/index.css';
useAuthStore.setState({user:{id:'dummy-admin',role:'ADMIN'} as never,isAuthenticated:true});
useNotificationStore.getState().setOwner('ADMIN:dummy-admin');
createRoot(document.getElementById('root')!).render(<MemoryRouter><NotificationsPage/></MemoryRouter>);
