import axios from 'axios';
import {authService} from './auth.service';
import {useAuthStore} from '../store/authStore';

export const GLOBAL_LOGOUT_KEY='fy_global_logout';
export const SESSION_CHECK_MS=30_000;

/** No credentials are broadcast. The server remains the session authority. */
export function startSessionSync(){
 let disposed=false,pending=false;
 const validate=async(force=false)=>{
  if(disposed||pending||(!force&&document.hidden))return;
  const state=useAuthStore.getState(),token=state.token;
  if(!state.isAuthenticated||!token)return;
  pending=true;
  try{await authService.me();}
  catch(error){
   if(!disposed&&useAuthStore.getState().token===token&&axios.isAxiosError(error)&&error.response?.status===401)useAuthStore.getState().expireSession();
   // Network/server failures are not evidence that the account signed out.
  }finally{pending=false;}
 };
 const storage=(event:StorageEvent)=>{
  if(event.key!==GLOBAL_LOGOUT_KEY||!event.newValue)return;
  try{const notice=JSON.parse(event.newValue) as {userId?:string;at?:number};const state=useAuthStore.getState();if(notice.userId&&notice.userId===state.user?.id)void validate(true);}catch{/* Ignore unrelated/malformed storage events. */}
 };
 const visible=()=>{void validate();};
 const timer=window.setInterval(visible,SESSION_CHECK_MS);
 window.addEventListener('storage',storage);window.addEventListener('focus',visible);window.addEventListener('online',visible);document.addEventListener('visibilitychange',visible);
 return()=>{disposed=true;clearInterval(timer);window.removeEventListener('storage',storage);window.removeEventListener('focus',visible);window.removeEventListener('online',visible);document.removeEventListener('visibilitychange',visible);};
}
