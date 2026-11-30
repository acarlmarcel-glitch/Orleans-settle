import{CURRENT_VERSION,migrate,type AppState,type Item}from'../store/schema';
export const backupJson=(s:AppState)=>JSON.stringify(s,null,2);export function parseBackup(raw:string){const parsed=JSON.parse(raw);return migrate(parsed)}
const esc=(v:unknown)=>`"${String(v??'').replaceAll('"','""')}"`;export function itemsCsv(items:Item[]){const keys=['id','category','name','priority','when','qty','unitCost','recurring','status','qtyBought','actualUnitCost','taxExempt','store','purchasedOn','notes','custom','archived'] as const;return[keys.join(','),...items.map(i=>keys.map(k=>esc(i[k])).join(','))].join('\n')}
export const APP_VERSION=CURRENT_VERSION;
