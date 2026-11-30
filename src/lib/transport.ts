import type{TransportPlan}from'../store/schema';
export function financedAmount(p:TransportPlan){return Math.max(0,p.vehiclePrice*(1+p.salesTaxRate/100)-p.downPayment-p.tradeIn)}
export function loanPayment(p:TransportPlan){const principal=financedAmount(p),months=Math.max(1,p.loanTermMonths),rate=Math.max(0,p.interestRate)/1200;if(!rate)return principal/months;return principal*rate*Math.pow(1+rate,months)/(Math.pow(1+rate,months)-1)}
export function vehicleRunningCost(p:TransportPlan){return p.insuranceMonthly+p.fuelMonthly+p.maintenanceMonthly+p.parkingMonthly+p.licensingMonthly}
export function modeMonthlyCosts(p:TransportPlan){const running=vehicleRunningCost(p);return{public:p.publicPasses*p.publicPassMonthly+p.occasionalRidesMonthly,used:loanPayment(p)+running,new:loanPayment(p)+running,lease:p.leasePaymentMonthly+(p.leaseTermMonths?p.leaseUpfront/p.leaseTermMonths:0)+running,rent:p.rentalMonthly+p.fuelMonthly+p.parkingMonthly}}
export function totalLoanInterest(p:TransportPlan){return Math.max(0,loanPayment(p)*Math.max(1,p.loanTermMonths)-financedAmount(p))}
