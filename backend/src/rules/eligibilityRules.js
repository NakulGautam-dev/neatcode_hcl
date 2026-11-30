// server/src/rules/eligibilityRules.js

/**
 * Calculates exact age in years from an ISO date string (YYYY-MM-DD).
 */
export function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (isNaN(dob.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

/**
 * Evaluates statutory eligibility criteria deterministically.
 * Pure code - NO AI involvement to prevent hallucinations on hard legal rules.
 *
 * Statutory Criteria:
 * 1. Minimum Age: >= 18 years
 * 2. Maximum Household Income: <= 35,000 synthetic currency units
 */
export function evaluateStatutoryEligibility(applicantData) {
  const violations = [];
  const age = calculateAge(applicantData.dateOfBirth);

  // 1. Missing or uncertain data handling
  if (age === null || applicantData.annualIncome === null || applicantData.annualIncome === undefined) {
    return {
      passed: false,
      calculatedAge: age,
      status: 'INCOMPLETE_DATA_REQUIRES_MANUAL_REVIEW',
      reasons: ['Date of birth or annual income is missing/invalid. Requires manual verification by an officer.'],
    };
  }

  // 2. Statutory Age Rule (Must be at least 18)
  if (age < 18) {
    violations.push(`Statutory Ineligibility: Applicant is ${age} years old. The statutory minimum age is 18.`);
  }

  // 3. Statutory Income Ceiling Rule (Must be <= 35,000)
  if (applicantData.annualIncome > 35000) {
    violations.push(
      `Statutory Ineligibility: Declared annual household income ($${applicantData.annualIncome.toLocaleString()}) exceeds the maximum scheme ceiling of $35,000.`
    );
  }

  const passed = violations.length === 0;

  return {
    passed,
    calculatedAge: age,
    status: passed ? 'PASSED' : 'STATUTORY_REJECTED',
    reasons: violations,
  };
}
