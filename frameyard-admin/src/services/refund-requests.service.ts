import api from './api';
import type {AxiosRequestConfig} from 'axios';
const client={get:<T>(url:string,config?:AxiosRequestConfig)=>api.get<T>(url,{timeout:30000,...config}),post:<T>(url:string,data?:unknown)=>api.post<T>(url,data,{timeout:30000}),patch:<T>(url:string,data?:unknown)=>api.patch<T>(url,data,{timeout:30000}),delete:(url:string)=>api.delete(url,{timeout:30000})};
export const REFUNDS_CHANGED='fy:refund-requests-changed';
export const EVIDENCE_PRIVACY='For your privacy, evidence is private and can be removed manually by our team once your request is approved or closed.';
export const EVIDENCE_HELP='A short unboxing video and clear photos help us verify faster, but they are optional. If we need more details, our team may call you.';
export const refundReasons=['Damaged','Wrong item/size/variant','Print quality issue','Defective','Other'];
export const refundStatuses=['REQUESTED','UNDER_REVIEW','APPROVED','REJECTED','COMPLETED','WITHDRAWN'];
export type RefundFile={id:string;kind:string;sizeBytes:number;mimeType:string;originalName:string;uploadedAt:string|null;deletedAt:string|null};
export type RefundRequest={id:string;orderId:string;status:string;version:number;reasonCategory:string;reasonDetails:string;preferredResolution:string;resolution:string|null;approvedAmount:string|null;adminMessage:string;internalNotes?:string;refundStatus:string|null;requestedAt:string|null;reviewedAt:string|null;closedAt:string|null;filesDeletedAt:string|null;createdAt:string;files:RefundFile[];audit:Array<{action:string;createdAt:string}>;user:{name:string;email:string;phoneNumber:string|null};order:{id:string;orderNumber:string;totalPrice:string;refundedAmount:string;completedReturnRefund:string;deliveredAt:string|null;items:Array<{id:string;snapshotProductName:string|null;quantity:number;subtotal:string}>}};
export type RefundInfo={eligible:boolean;eligibleUntil:string|null;message:string;refundedAmount:string;completedRefundAmount:string;maxRefundable:string;requests:Array<Pick<RefundRequest,'id'|'status'|'refundStatus'|'resolution'|'adminMessage'|'requestedAt'|'version'>>;limits:{photoCount:number;photoBytes:number;videoCount:number;videoBytes:number;totalBytes:number}};
export type RefundPage={requests:RefundRequest[];pagination:{page:number;limit:number;total:number;totalPages:number};summary:Record<string,number>};
const changed=()=>{try{sessionStorage.removeItem('fy_admin_order_cache');localStorage.setItem('fy:order-revision',String(Date.now()));}catch{/* Storage is optional. */}for(const event of [REFUNDS_CHANGED,'fy:orders-changed','fy:customer-orders-changed'])window.dispatchEvent(new Event(event));};
export const refundRequestsService={
 info:async(orderId:string)=>(await client.get<{data:RefundInfo}>(`/refund-requests/order/${orderId}`)).data.data,
 draft:async(orderId:string)=>(await client.post<{data:{id:string}}>(`/refund-requests/order/${orderId}/draft`)).data.data,
 detail:async(id:string)=>(await client.get<{data:RefundRequest}>(`/refund-requests/${id}`)).data.data,
 list:async(params:Record<string,string|number|undefined>={})=>(await client.get<{data:RefundPage}>('/refund-requests',{params})).data.data,
 submit:async(id:string,input:unknown)=>{const data=(await client.post<{data:RefundRequest}>(`/refund-requests/${id}/submit`,input)).data.data;changed();return data;},
 action:async(id:string,input:unknown)=>{const data=(await client.patch<{data:RefundRequest}>(`/refund-requests/${id}`,input)).data.data;changed();return data;},
 reserve:async(id:string,file:File,mime:string)=>(await client.post<{data:{id:string;signedUrl:string}}>(`/refund-requests/${id}/files`,{name:file.name,mime,size:file.size})).data.data,
 completeFile:async(id:string,fileId:string)=>{await client.post(`/refund-requests/${id}/files/${fileId}/complete`);},
 removeFile:async(id:string,fileId:string)=>{await client.delete(`/refund-requests/${id}/files/${fileId}`);},
 read:async(id:string,fileId:string,download=false)=>(await client.get<{data:{url:string}}>(`/refund-requests/${id}/files/${fileId}`,{params:{download}})).data.data.url,
 deleteEvidence:async(id:string,confirmOpen=false)=>{const result=(await client.post<{data:{deletedCount:number;bytesFreed:number}}>(`/refund-requests/${id}/delete-evidence`,{confirm:true,confirmOpen})).data.data;changed();window.dispatchEvent(new Event('fy:photo-storage-changed'));return result;},
 upload:(url:string,file:File,mime:string,progress:(value:number)=>void)=>new Promise<void>((resolve,reject)=>{const xhr=new XMLHttpRequest();xhr.open('PUT',url);xhr.timeout=300000;xhr.ontimeout=()=>reject(new Error('Upload timed out. Please retry.'));xhr.setRequestHeader('Content-Type',mime);xhr.upload.onprogress=e=>{if(e.lengthComputable)progress(Math.round(e.loaded/e.total*100));};xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(new Error('Upload failed. Remove the file or retry.'));xhr.onerror=()=>reject(new Error('Upload failed. Check your connection and retry.'));xhr.onabort=()=>reject(new Error('Upload cancelled.'));xhr.send(file);}),
};
