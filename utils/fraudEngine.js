// File: utils/fraudEngine.js

// Luhn Algorithm to validate credit card numbers
function isValidLuhn(cardNumber) {
    let sum = 0;
    let isEven = false;
    
    // Loop through values starting from the rightmost digit
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber.charAt(i), 10);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        sum += digit;
        isEven = !isEven;
    }
    return (sum % 10) === 0;
}

export function analyzeTransaction(data) {
    const { cardNumber, amount, category, zipCode } = data;
    
    let riskScore = 0;
    let flags = [];
    let safeSignals = [];

    // 1. Structural Validation
    const cleanCard = cardNumber.replace(/\s+/g, '');
    if (!isValidLuhn(cleanCard)) {
        riskScore += 60;
        flags.push("Failed Luhn Check: Card number is mathematically invalid.");
    } else {
        safeSignals.push("Passed Luhn Check: Valid card structure.");
    }

    // 2. Amount Analysis
    const numAmount = parseFloat(amount);
    if (numAmount > 5000) {
        riskScore += 35;
        flags.push("High Transaction Amount: Exceeds standard behavioral thresholds.");
    } else if (numAmount > 1000) {
        riskScore += 15;
        flags.push("Elevated Transaction Amount.");
    } else {
        safeSignals.push("Normal transaction volume.");
    }

    // 3. Category & Location Heuristics
    const highRiskCategories = ['crypto', 'gambling', 'wire_transfer'];
    if (highRiskCategories.includes(category.toLowerCase())) {
        riskScore += 25;
        flags.push(`High-Risk Merchant Category: ${category}`);
    }

    // Mock BIN (Bank Identification Number) check
    if (cleanCard.startsWith('400000')) {
        riskScore += 40;
        flags.push("Blacklisted BIN: Associated with known test/fraud cards.");
    }

    // Cap the score at 100
    riskScore = Math.min(riskScore, 100);

    // Determine Verdict
    let verdict = "SAFE";
    if (riskScore >= 70) verdict = "FRAUD";
    else if (riskScore >= 40) verdict = "SUSPICIOUS";

    return {
        verdict,
        riskScore,
        flags: flags.length > 0 ? flags : ["None detected"],
        safeSignals
    };
}