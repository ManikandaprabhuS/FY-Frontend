import api from './api';
export type BusinessFacts={brandName:string;siteUrl:string;email:string;phone:string;address:string;gstin:string;workshops:string[];grievanceOfficer:string;jurisdiction:string;deliveryDaysMin:number;deliveryDaysMax:number;payments:{cod:boolean;online:boolean}};
export const businessFactsService={get:async():Promise<BusinessFacts>=>(await api.get<{data:BusinessFacts}>('/config/business-facts',{timeout:15000})).data.data};
