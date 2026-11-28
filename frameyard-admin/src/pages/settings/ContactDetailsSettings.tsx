import {useEffect,useState} from "react";
import {Loader2} from "lucide-react";
import {contactMediaService,contactDetailsWarning,type ContactDetails} from "../../services/contact-media.service";
import {getApiErrorMessage} from "../../services/api";
import {showLoading,showSuccess,showError,showWarning} from "../../utils/toast";
const empty:ContactDetails={phone:"",email:"",studioName:"",address:""};
export default function ContactDetailsSettings(){
 const [values,setValues]=useState(empty),[saved,setSaved]=useState(empty),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{
  let active=true;
  const load=()=>{
   if(active)setLoading(true);
   void contactMediaService.settings().then(result=>{if(active){setValues(result.contactDetails);setSaved(result.contactDetails);setReady(true);}}).catch(error=>showError(getApiErrorMessage(error,"Unable to load Contact details."),{retry:load})).finally(()=>{if(active)setLoading(false);});
  };
  load();return()=>{active=false;};
 },[]); const dirty=JSON.stringify(values)!==JSON.stringify(saved);
 const save=async(event:React.FormEvent)=>{
  event.preventDefault();if(saving||!dirty)return;
  const normalized=Object.fromEntries(Object.entries(values).map(([key,value])=>[key,typeof value==='string'?value.trim():value])) as ContactDetails;
  const warning=contactDetailsWarning(normalized);if(warning){showWarning(warning,{id:"contact-details"});return;}
  setSaving(true);showLoading("Please wait, your contact details are being saved...","contact-details");
  try{const result=await contactMediaService.details(normalized);setValues(result.contactDetails);setSaved(result.contactDetails);showSuccess("Contact details updated.",{id:"contact-details"});}
  catch(error){showError(getApiErrorMessage(error,"Unable to save Contact details."),{id:"contact-details"});}
  finally{setSaving(false);}
 };
 return <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6"><h2 className="text-xl font-bold">Contact details</h2><p className="mt-2 text-sm text-on-surface-variant">These details appear publicly on Contact us. Enter verified business details; empty fields show a coming-soon note, never placeholder numbers.</p>
 <form className="mt-6 space-y-4" onSubmit={event=>{void save(event);}} noValidate>
 {([{key:"phone",label:"Public phone number",type:"tel",max:30},{key:"email",label:"Contact email",type:"email",max:254},{key:"studioName",label:"Studio name",type:"text",max:120},{key:"address",label:"Full studio address",type:"text",max:500}] as const).map(field=><label key={field.key} className="block text-sm font-bold">{field.label}<input type={field.type} value={values[field.key]??""} maxLength={field.max} disabled={loading||saving||!ready} onChange={event=>setValues(current=>({...current,[field.key]:event.target.value}))} className="mt-2 block min-h-11 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-normal"/></label>)}
 <details className="rounded-xl border border-outline-variant p-4"><summary className="cursor-pointer font-bold">Business facts (public)</summary><p className="my-3 text-xs">Use verified facts only. Empty GSTIN, grievance and jurisdiction fields are hidden. These settings do not enable payment processing.</p>
 {([{key:'brandName',label:'Brand name',fallback:'FrameYaad'},{key:'siteUrl',label:'Canonical site URL',fallback:'https://frameyaad.com'},{key:'gstin',label:'GSTIN',fallback:''},{key:'grievanceOfficer',label:'Grievance officer',fallback:''},{key:'jurisdiction',label:'Jurisdiction',fallback:''}] as const).map(field=><label key={field.key} className="my-3 block text-sm font-bold">{field.label}<input disabled={loading||saving||!ready} className="mt-2 block min-h-11 w-full rounded-xl border px-3 font-normal" value={values.businessFacts?.[field.key]??field.fallback} onChange={event=>setValues(current=>({...current,businessFacts:{...current.businessFacts,[field.key]:event.target.value}}))}/></label>)}
 <label className="my-3 block text-sm font-bold">Workshops (comma separated)<input disabled={loading||saving||!ready} className="mt-2 block min-h-11 w-full rounded-xl border px-3 font-normal" value={(values.businessFacts?.workshops??['Oddanchatram','Tirupur']).join(', ')} onChange={event=>setValues(current=>({...current,businessFacts:{...current.businessFacts,workshops:event.target.value.split(',').map(v=>v.trim()).filter(Boolean)}}))}/></label>
 <div className="grid grid-cols-2 gap-3">{(['deliveryDaysMin','deliveryDaysMax'] as const).map((key,index)=><label key={key} className="text-sm font-bold">Delivery days {index?'maximum':'minimum'}<input disabled={loading||saving||!ready} type="number" min={0} max={365} className="mt-2 block min-h-11 w-full rounded-xl border px-3 font-normal" value={values.businessFacts?.[key]??(index?6:3)} onChange={event=>setValues(current=>({...current,businessFacts:{...current.businessFacts,[key]:event.target.value===''?undefined:Number(event.target.value)}}))}/></label>)}</div>
 {(['cod','online'] as const).map(key=><label key={key} className="flex min-h-11 items-center gap-3 text-sm"><input disabled={loading||saving||!ready} type="checkbox" checked={values.businessFacts?.payments?.[key]??key==='cod'} onChange={event=>setValues(current=>({...current,businessFacts:{...current.businessFacts,payments:{cod:current.businessFacts?.payments?.cod??true,online:current.businessFacts?.payments?.online??false,[key]:event.target.checked}}}))}/>{key==='cod'?'COD':'Online payments'} information</label>)}
 </details>
 <button type="submit" disabled={loading||saving||!ready||!dirty} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-black px-5 py-2 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{(loading||saving)&&<Loader2 size={17} className="animate-spin"/>}{saving?"Saving...":"Save contact details"}</button>
 </form></section>;
}
