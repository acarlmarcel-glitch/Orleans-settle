import type{CarScenario,TransportPlan}from'../store/schema';
export function financedAmount(p:CarScenario){return Math.max(0,p.vehiclePrice*(1+p.salesTaxRate/100)-p.downPayment-p.tradeIn)}
export function loanPayment(p:CarScenario){const principal=financedAmount(p),months=Math.max(1,p.loanTermMonths),rate=Math.max(0,p.interestRate)/1200;if(!rate)return principal/months;return principal*rate*Math.pow(1+rate,months)/(Math.pow(1+rate,months)-1)}
export function vehicleRunningCost(p:CarScenario){return p.insuranceMonthly+p.fuelMonthly+p.maintenanceMonthly+p.parkingMonthly+p.licensingMonthly}
export function carMonthlyCost(p:CarScenario){return loanPayment(p)+vehicleRunningCost(p)}
export function modeMonthlyCosts(p:TransportPlan){const leaseRunning=p.insuranceMonthly+p.fuelMonthly+p.maintenanceMonthly+p.parkingMonthly+p.licensingMonthly;return{public:p.publicPasses*p.publicPassMonthly+p.occasionalRidesMonthly,used:carMonthlyCost(p.usedCar),new:carMonthlyCost(p.newCar),lease:p.leasePaymentMonthly+(p.leaseTermMonths?p.leaseUpfront/p.leaseTermMonths:0)+leaseRunning,rent:p.rentalMonthly+p.fuelMonthly+p.parkingMonthly}}
export function totalLoanInterest(p:CarScenario){return Math.max(0,loanPayment(p)*Math.max(1,p.loanTermMonths)-financedAmount(p))}
