import type{Item}from'../store/schema';
export const cad=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}); export const formatMoney=(n:number)=>cad.format(Number.isFinite(n)?n:0);
export function isTaxExempt(i:Item){return i.taxExempt===true||i.category==='FOOD'||i.category==='UTIL'||(i.category==='HOUSE'&&i.name.toLowerCase().includes('rent'))}
export function withTax(i:Item,amount:number,taxRate:number){return amount*(isTaxExempt(i)?1:1+taxRate)}
export function plannedLine(i:Item,taxRate:number){return withTax(i,i.qty*i.unitCost,taxRate)}
export function spentLine(i:Item,taxRate:number){if(i.status!=='purchased'&&i.status!=='ordered')return 0;return withTax(i,i.qtyBought*(i.actualUnitCost??i.unitCost),taxRate)}
export function totals(items:Item[],taxRate:number){return items.filter(i=>!i.archived&&i.status!=='skipped').reduce((a,i)=>{const p=plannedLine(i,taxRate),s=spentLine(i,taxRate);if(i.recurring==='once'){a.planned+=p;a.spent+=s;a.remaining+=Math.max(0,p-s)}else a.monthly+=i.recurring==='yearly'?p/12:p;return a},{planned:0,spent:0,remaining:0,monthly:0})}
