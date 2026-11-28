import {useEffect,useRef,useState} from 'react';
import {NOTIFICATIONS_CHANGED} from '../../services/notification-realtime';
import {Link} from 'react-router-dom';
import {Modal} from '../ui/Modal';
import StatusBadge from '../ui/StatusBadge';
import RefundRequestDetails from './RefundRequestDetails';
import {refundRequestsService,refundReasons,REFUNDS_CHANGED,EVIDENCE_HELP,EVIDENCE_PRIVACY,type RefundInfo} from '../../services/refund-requests.service';
import {getApiErrorMessage} from '../../services/api';
import {showError,showLoading,showSuccess,showWarning} from '../../utils/toast';
const button='min-h-11 rounded-xl border px-4 py-2 text-sm font-bold disabled:opacity-40';
type Item={id:string;name:string};
export default function CustomerRefundSection({orderId,items=[]}:{orderId:string;items?:Item[]}){
 const [info,setInfo]=useState<RefundInfo>(),[error,setError]=useState(''),[revision,setRevision]=useState(0),[draft,setDraft]=useState<string>(),[detail,setDetail]=useState<string>(),[busy,setBusy]=useState(false);const guard=useRef(false);
 useEffect(()=>{let active=true;void refundRequestsService.info(orderId).then(data=>{if(active){setInfo(data);setError('');}}).catch(e=>{if(active)setError(getApiErrorMessage(e,'Refund eligibility could not be checked.'));});return()=>{active=false;};},[orderId,revision]);
 useEffect(()=>{const refresh=()=>setRevision(v=>v+1);window.addEventListener(REFUNDS_CHANGED,refresh);window.addEventListener(NOTIFICATIONS_CHANGED,refresh);window.addEventListener('focus',refresh);return()=>{window.removeEventListener(REFUNDS_CHANGED,refresh);window.removeEventListener(NOTIFICATIONS_CHANGED,refresh);window.removeEventListener('focus',refresh);};},[]);
 const open=async()=>{if(guard.current||!info?.eligible)return;guard.current=true;setBusy(true);try{setDraft((await refundRequestsService.draft(orderId)).id);}catch(e){showError(getApiErrorMessage(e,'Request could not be started.'));setRevision(v=>v+1);}finally{guard.current=false;setBusy(false);}};
 return <section className="my-4 space-y-3 rounded-xl border border-outline-variant p-4"><h3 className="font-bold">Refund / Return</h3>{error?<p role="alert">{error} <button className={button} onClick={()=>setRevision(v=>v+1)}>Retry</button></p>:!info?<p role="status">Checking eligibility…</p>:<>
  {info.eligibleUntil&&<p className="text-sm">Eligible until {new Date(info.eligibleUntil).toLocaleString('en-IN')}</p>}
  <button type="button" className={button} disabled={!info.eligible||busy} onClick={()=>void open()}>{busy?'Please wait…':'Request Refund'}</button>{info.message&&<p className="text-sm">{info.message} <Link className="underline" to="/contact#get-in-touch">Contact our team</Link></p>}
  {info.requests.map(request=><div key={request.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3"><button className="min-h-11 font-bold underline" onClick={()=>setDetail(request.id)}>{request.id}</button><StatusBadge status={request.status}/>{request.refundStatus&&<StatusBadge status={request.refundStatus}/>}<p className="w-full whitespace-pre-wrap text-sm">{request.adminMessage}</p></div>)}
  {info.requests.length>0&&<p className="text-xs">{EVIDENCE_PRIVACY}</p>}
 </>}
 {draft&&info&&<RefundForm id={draft} items={items} limits={info.limits} onClose={()=>setDraft(undefined)} onSubmitted={id=>{setDraft(undefined);setDetail(id);setRevision(v=>v+1);}}/>}
 {detail&&<RefundRequestDetails id={detail} onClose={()=>setDetail(undefined)} onChanged={()=>setRevision(v=>v+1)}/>}
 </section>;
}
type Upload={key:string;id?:string;file?:File;name:string;mime:string;kind:string;size:number;progress:number;state:'ready'|'pending'|'uploading'|'error'};
function RefundForm({id,items,limits,onClose,onSubmitted}:{id:string;items:Item[];limits:RefundInfo['limits'];onClose:()=>void;onSubmitted:(id:string)=>void}){
 const [category,setCategory]=useState(refundReasons[0]),[details,setDetails]=useState(''),[resolution,setResolution]=useState('REPLACEMENT'),[affected,setAffected]=useState<string[]>([]),[files,setFiles]=useState<Upload[]>([]),[busy,setBusy]=useState(false),[ready,setReady]=useState(false);const guard=useRef(false),uploads=useRef(false);
 useEffect(()=>{let active=true;void refundRequestsService.detail(id).then(data=>{if(active){setFiles(data.files.filter(f=>!f.deletedAt).map(f=>({key:f.id,id:f.id,name:f.originalName,mime:f.mimeType,kind:f.kind,size:f.sizeBytes,progress:0,state:'pending'})));setReady(true);}}).catch(e=>showError(getApiErrorMessage(e,'Saved evidence could not load. Close and try again.')));return()=>{active=false;};},[id]);
 const update=(key:string,value:Partial<Upload>)=>setFiles(rows=>rows.map(row=>row.key===key?{...row,...value}:row));
 const upload=async(row:Upload)=>{
  if(!row.file)return;update(row.key,{state:'uploading',progress:0});
  try{if(row.id)await refundRequestsService.removeFile(id,row.id);const signed=await refundRequestsService.reserve(id,row.file,row.mime);update(row.key,{id:signed.id});row.id=signed.id;await refundRequestsService.upload(signed.signedUrl,row.file,row.mime,value=>update(row.key,{progress:value}));await refundRequestsService.completeFile(id,signed.id);update(row.key,{state:'ready',progress:100});}
  catch(e){update(row.key,{state:'error'});showError(getApiErrorMessage(e,e instanceof Error?e.message:'Upload failed. Please retry.'));}
 };
 const choose=async(list:FileList|null)=>{
  if(!list||uploads.current||!ready)return;uploads.current=true;
  try{const next:Upload[]=[];for(const file of Array.from(list)){
   const ext=file.name.split('.').at(-1)?.toLowerCase()??'',fallback:Record<string,string>={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',heic:'image/heic',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm'},mime=file.type||fallback[ext],kind=mime?.startsWith('image/')?'photo':'video';
   if(!fallback[ext]||!mime||!file.size||file.size>(kind==='photo'?limits.photoBytes:limits.videoBytes)){showWarning('Choose JPG/PNG/WebP/HEIC photos up to 5 MB, or MP4/MOV/WebM video up to 30 MB.');return;}
   next.push({key:crypto.randomUUID(),file,name:file.name,mime,kind,size:file.size,progress:0,state:'uploading'});
  }
  const all=[...files,...next];if(all.filter(f=>f.kind==='photo').length>limits.photoCount||all.filter(f=>f.kind==='video').length>limits.videoCount||all.reduce((s,f)=>s+f.size,0)>limits.totalBytes){showWarning(`Up to ${limits.photoCount} photos and ${limits.videoCount} video are allowed.`);return;}
  setFiles(all);for(const file of next)await upload(file);
  }finally{uploads.current=false;}
 };
 const retry=async(row:Upload)=>{if(uploads.current)return;uploads.current=true;try{await upload(row);}finally{uploads.current=false;}};
 const remove=async(row:Upload)=>{if(uploads.current||busy)return;setBusy(true);try{if(row.id)await refundRequestsService.removeFile(id,row.id);setFiles(rows=>rows.filter(f=>f.key!==row.key));}catch(e){showError(getApiErrorMessage(e,'File could not be removed.'));}finally{setBusy(false);}};
 const submit=async(event:React.FormEvent)=>{event.preventDefault();if(guard.current||uploads.current||!ready)return;if(details.trim().length<20||details.trim().length>500){showWarning('Please describe the issue in 20–500 characters.');return;}if(files.some(f=>f.state==='error'||f.state==='uploading')){showWarning('Finish, retry or remove the failed uploads before submitting.');return;}guard.current=true;setBusy(true);showLoading('Please wait, submitting your request...','refund-submit');try{await refundRequestsService.submit(id,{reasonCategory:category,reasonDetails:details,preferredResolution:resolution,affectedItemIds:affected});showSuccess('Your request has been received.',{id:'refund-submit'});onSubmitted(id);}catch(e){showError(getApiErrorMessage(e,'Request could not be submitted.'),{id:'refund-submit'});}finally{guard.current=false;setBusy(false);}};
 const uploading=files.some(f=>f.state==='uploading');
 return <Modal isOpen title="Request Refund / Return" onClose={()=>{if(!guard.current&&!uploads.current)onClose();}} size="lg" accessibleFocus><form className="space-y-4" onSubmit={event=>void submit(event)}>
  <label className="block font-bold">Reason category<select className="mt-2 block min-h-11 w-full rounded-lg border p-2 font-normal" value={category} onChange={e=>setCategory(e.target.value)}>{refundReasons.map(reason=><option key={reason}>{reason}</option>)}</select></label>
  <label className="block font-bold">Details (20–500 characters) *<textarea required minLength={20} maxLength={500} value={details} onChange={e=>setDetails(e.target.value)} className="mt-2 block min-h-32 w-full rounded-lg border p-3 font-normal"/></label>
  <label className="block font-bold">Preferred resolution<select className="mt-2 block min-h-11 w-full rounded-lg border p-2 font-normal" value={resolution} onChange={e=>setResolution(e.target.value)}><option value="REPLACEMENT">Replacement</option><option value="REFUND">Refund</option></select></label>
  {items.length>0&&<fieldset><legend className="font-bold">Affected items (optional)</legend>{items.map(item=><label key={item.id} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={affected.includes(item.id)} onChange={e=>setAffected(rows=>e.target.checked?[...rows,item.id]:rows.filter(v=>v!==item.id))}/>{item.name}</label>)}</fieldset>}
  <div className="rounded-xl border p-4"><p className="text-sm">{EVIDENCE_HELP}</p><label className="mt-3 block font-bold">Evidence (optional)<input disabled={!ready||busy||uploading} type="file" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.mp4,.mov,.webm" className="mt-2 block min-h-11 max-w-full text-sm" onChange={e=>{void choose(e.target.files);e.target.value='';}}/></label><p className="text-xs">Up to {limits.photoCount} photos ({limits.photoBytes/1048576} MB each) and {limits.videoCount} video ({limits.videoBytes/1048576} MB).</p>
   <ul>{files.map(row=><li key={row.key} className="mt-3 break-all rounded-lg bg-black/5 p-3 text-sm">{row.name} · {(row.size/1048576).toFixed(1)} MB <span role="status">{row.state==='uploading'?`${row.progress}%`:row.state==='pending'?'Saved upload; verification on submit':row.state}</span>{row.state==='uploading'&&<progress max={100} value={row.progress} className="block w-full"/>}{row.state==='error'&&row.file&&<button type="button" disabled={busy||uploading} className={button} onClick={()=>void retry(row)}>Retry</button>}<button type="button" disabled={busy||uploading} className={button} onClick={()=>void remove(row)}>Remove</button></li>)}</ul>
  </div><p className="text-xs">{EVIDENCE_PRIVACY}</p><button disabled={!ready||busy||uploading||files.some(f=>f.state==='error')} type="submit" className={button+' bg-black text-white'}>{busy?'Please wait…':'Submit request'}</button>
 </form></Modal>;
}
