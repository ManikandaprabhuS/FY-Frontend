export interface PublicBusinessFacts {brandName:string;siteUrl:string;workshops:Array<{name:string;address:string}>;email:string;phone:string;gstin:string;grievanceOfficer:string;jurisdiction:string;deliveryDaysMin:number;deliveryDaysMax:number;payments:{cod:boolean;online:boolean}}
export interface LegalContent {slug:string;title:string;description:string;intro:string;sections:Array<[string,string,string[]]>}
export const facts:PublicBusinessFacts;
export function legalPages(configuration?:PublicBusinessFacts):LegalContent[];
export const legalLinks:Array<{path:string;title:string}>;
