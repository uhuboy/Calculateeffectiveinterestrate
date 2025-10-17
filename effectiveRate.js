// Utility functions to compute effective interest rates

/**
 * Convert nominal annual rate to effective annual rate
 * @param {number} nominalAnnualRate - nominal annual rate as decimal (e.g. 0.06 for 6%)
 * @param {number} compoundingPeriodsPerYear - m (e.g. 12 for monthly)
 * @returns {number} effective annual rate as decimal
 */
function nominalToEffectiveAnnual(nominalAnnualRate, compoundingPeriodsPerYear) {
    if (compoundingPeriodsPerYear <= 0) throw new Error('compoundingPeriodsPerYear must be > 0');
    return Math.pow(1 + nominalAnnualRate / compoundingPeriodsPerYear, compoundingPeriodsPerYear) - 1;
}

/**
 * Convert nominal rate to periodic rate
 * @param {number} nominalAnnualRate - as decimal
 * @param {number} compoundingPeriodsPerYear - m
 * @returns {number} periodic rate as decimal
 */
function nominalToPeriodic(nominalAnnualRate, compoundingPeriodsPerYear) {
    return nominalAnnualRate / compoundingPeriodsPerYear;
}

/**
 * Convert continuous nominal rate to effective annual rate
 * @param {number} continuousRate - continuous nominal rate as decimal
 * @returns {number} effective annual rate as decimal
 */
function continuousToEffectiveAnnual(continuousRate) {
    return Math.exp(continuousRate) - 1;
}

/**
 * Convert an effective annual rate to a nominal rate with m compounding periods per year
 * (i.e., find nominal r such that (1 + r/m)^m - 1 = effective)
 * @param {number} effectiveAnnualRate - as decimal
 * @param {number} compoundingPeriodsPerYear - m
 * @returns {number} nominal annual rate as decimal
 */
function effectiveToNominal(effectiveAnnualRate, compoundingPeriodsPerYear) {
    if (compoundingPeriodsPerYear <= 0) throw new Error('compoundingPeriodsPerYear must be > 0');
    return compoundingPeriodsPerYear * (Math.pow(1 + effectiveAnnualRate, 1 / compoundingPeriodsPerYear) - 1);
}

/**
 * Generate amortization schedule
 * @param {number} principal - loan amount
 * @param {number} annualRate - nominal annual rate as decimal (e.g. 0.06)
 * @param {number} paymentsPerYear - payments per year (e.g. 12)
 * @param {number} years - total years
 * @param {number} [paymentAmount] - optional fixed payment per period; if omitted it's computed
 * @returns {Array} schedule rows: { period, payment, interest, principal, balance }
 */
function generateAmortizationSchedule(principal, annualRate, paymentsPerYear, years, paymentAmount) {
    if (principal <= 0) throw new Error('principal must be > 0');
    if (paymentsPerYear <= 0) throw new Error('paymentsPerYear must be > 0');
    if (years <= 0) throw new Error('years must be > 0');

    const periods = Math.round(paymentsPerYear * years);
    const r = annualRate / paymentsPerYear; // periodic rate

    // Compute payment if not provided
    let payment = paymentAmount;
    if (payment === undefined || payment === null) {
        if (r === 0) {
            payment = principal / periods;
        } else {
            payment = (r * principal) / (1 - Math.pow(1 + r, -periods));
        }
    }

    const schedule = [];
    let balance = principal;

    for (let p = 1; p <= periods; p++) {
        const interest = balance * r;
        let principalPayment = payment - interest;

        // handle final rounding and last payment to avoid small negative balance
        if (p === periods) {
            principalPayment = balance;
            payment = interest + principalPayment;
        }

        balance = Math.max(0, balance - principalPayment);

        schedule.push({
            period: p,
            payment: +payment.toFixed(2),
            interest: +interest.toFixed(2),
            principal: +principalPayment.toFixed(2),
            balance: +balance.toFixed(2)
        });
    }

    return schedule;
}

/**
 * Compute periodic payment for annuity loan
 * @param {number} principal
 * @param {number} annualRate
 * @param {number} paymentsPerYear
 * @param {number} years
 * @returns {number} payment per period
 */
function computePeriodicPayment(principal, annualRate, paymentsPerYear, years) {
    const periods = Math.round(paymentsPerYear * years);
    const r = annualRate / paymentsPerYear;
    if (r === 0) return principal / periods;
    return (r * principal) / (1 - Math.pow(1 + r, -periods));
}

// Examples (CLI)
if (require.main === module) {
    // Usage: node effectiveRate.js principal annualRate years paymentsPerYear [paymentAmount]
    const argv = process.argv.slice(2);
    if (argv.length < 4) {
        console.log('Usage: node effectiveRate.js principal annualRate years paymentsPerYear [paymentAmount]');
        console.log('Example: node effectiveRate.js 100000 0.06 5 12');
        process.exit(1);
    }

    const principal = parseFloat(argv[0]);
    const annualRate = parseFloat(argv[1]);
    const years = parseFloat(argv[2]);
    const paymentsPerYear = parseInt(argv[3], 10);
    const paymentAmount = argv[4] ? parseFloat(argv[4]) : undefined;

    const schedule = generateAmortizationSchedule(principal, annualRate, paymentsPerYear, years, paymentAmount);

    // Print summary and table
    const totalPayment = schedule.reduce((s, r) => s + r.payment, 0);
    const totalInterest = schedule.reduce((s, r) => s + r.interest, 0);

    console.log(`Loan: ${principal.toFixed(2)}, Rate: ${(annualRate*100).toFixed(3)}%, Years: ${years}, periods: ${schedule.length}`);
    console.log(`Periodic payment: ${ (paymentAmount ?? computePeriodicPayment(principal, annualRate, paymentsPerYear, years)).toFixed(2) }`);
    console.log(`Total paid: ${totalPayment.toFixed(2)}, Total interest: ${totalInterest.toFixed(2)}`);
    console.table(schedule);
}

module.exports = {
    nominalToEffectiveAnnual,
    nominalToPeriodic,
    continuousToEffectiveAnnual,
    effectiveToNominal,
    generateAmortizationSchedule,
    computePeriodicPayment
};