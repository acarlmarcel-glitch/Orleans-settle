export type Priority='P1'|'P2'|'P3'|'P4'; export type When='ARRIVAL'|'WEEK1'|'MONTH1'|'LATER'; export type Status='todo'|'researching'|'ordered'|'purchased'|'skipped'; export type Recurring='once'|'monthly'|'yearly';
export type CategoryId='HOUSE'|'UTIL'|'APPL'|'FURN'|'BED'|'KITCH'|'CLEAN'|'BATH'|'FOOD'|'WINTER'|'SCHOOL'|'TECH'|'SAFE'|'TRANS'|'ADMIN';
export interface Offer{id:string;store:string;unitPrice:number;url?:string;note?:string;used?:boolean}
export interface Item{id:string;category:CategoryId;name:string;priority:Priority;when:When;qty:number;unitCost:number;recurring:Recurring;status:Status;qtyBought:number;actualUnitCost?:number;taxExempt?:boolean;store?:string;purchasedOn?:string;offers:Offer[];notes?:string;custom:boolean;archived?:boolean}
export interface CategoryBudget{category:CategoryId;budget:number}
export interface Settings{totalOneTimeBudget:number;monthlyBudget:number;homeBudgetMonthly:number;taxRate:number;cashAvailableNow:number;categoryBudgets:CategoryBudget[];theme:'system'|'light'|'dark';lang:'en'|'fr'}
export interface Home{id:string;label:string;type:'townhouse'|'semi'|'detached'|'condo'|'apartment';rent:number;beds:number;baths:number;basement:'none'|'unfinished'|'finished';parking:number;laundry:'in-unit'|'hookup'|'none';heating:'gas'|'electric'|'heat-pump'|'other';utilitiesIncluded:{hydro:boolean;gas:boolean;water:boolean;internet:boolean};estUtilitiesMonthly:number;minutesToSchool:number;schoolBusRoute:boolean;leaseMonths:number;moveInDate?:string;condition:1|2|3|4|5;landlordTrust:1|2|3|4|5;notes?:string;pros?:string;cons?:string;visitedOn?:string}
export interface LeaseCheck{id:string;text:string;done:boolean;custom:boolean}
export interface LeaseFacts{rent:string;dueDate:string;term:string;includedServices:string;renewalTerms:string}
export interface HomeWeights{rent:number;fit:number;basement:number;school:number;utilities:number;condition:number;trust:number}
export interface AppState{version:number;items:Item[];homes:Home[];leaseChecks:LeaseCheck[];leaseFacts:LeaseFacts;weights:HomeWeights;settings:Settings;updatedAt:string}
export const CURRENT_VERSION=1;
export function migrate(old:unknown):AppState{if(!old||typeof old!=='object')throw new Error('This backup is not valid.');const value=old as AppState;if(value.version>CURRENT_VERSION)throw new Error('This backup was made by a newer version and cannot be restored.');if(value.version!==1)throw new Error('This backup version is not supported.');return value}
export const CATEGORIES:Record<CategoryId,string>={HOUSE:'Housing and lease',UTIL:'Utilities and services',APPL:'Appliances',FURN:'Furniture',BED:'Bedding and linens',KITCH:'Kitchenware',CLEAN:'Cleaning supplies',BATH:'Bathroom and health',FOOD:'Groceries',WINTER:'Winter clothing and gear',SCHOOL:'School',TECH:'Tech and internet',SAFE:'Safety and home care',TRANS:'Transport',ADMIN:'Paperwork and admin'};
export const PRIORITIES:Record<Priority,string>={P1:'Critical',P2:'High',P3:'Medium',P4:'Optional (good to have)'};
export const WHENS:Record<When,string>={ARRIVAL:'Before arrival',WEEK1:'First week',MONTH1:'First month',LATER:'Later'};
