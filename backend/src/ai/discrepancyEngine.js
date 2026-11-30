// server/src/ai/discrepancyEngine.js

// Known nickname / alias mappings
const NICKNAMES = {
  bob: 'robert',
  rob: 'robert',
  bill: 'william',
  mike: 'michael',
  dave: 'david',
  jim: 'james',
  alex: 'alexander',
  chris: 'christopher',
};

/**
 * Calculates token-based fuzzy similarity between two names (0.00 to 1.00).
 * Handles common abbreviations, middle names, and nicknames safely.
 */
export function calculateNameSimilarity(nameA = '', nameB = '') {
  if (!nameA || !nameB) return 0.0;
  const cleanA = nameA.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const cleanB = nameB.toLowerCase().replace(/[^a-z\s]/g, '').trim();

  if (cleanA === cleanB) return 1.0;

  const normalizeToken = (t) => NICKNAMES[t] || t;

  const rawTokensA = cleanA.split(/\s+/).filter(t => t.length > 1 || cleanA.length <= 2);
  const rawTokensB = cleanB.split(/\s+/).filter(t => t.length > 1 || cleanB.length <= 2);

  const tokensA = rawTokensA.map(normalizeToken);
  const tokensB = rawTokensB.map(normalizeToken);

  let matches = 0;
  for (const token of tokensA) {
    if (tokensB.some(t => t === token || (token.length > 3 && t.startsWith(token)) || (t.length > 3 && token.startsWith(t)))) {
      matches++;
    }
  }

  const similarity = (2 * matches) / (tokensA.length + tokensB.length);
  return Math.min(Math.round(similarity * 100) / 100, 1.0);
}

/**
 * Normalizes date strings (DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD) into standard YYYY-MM-DD.
 */
export function normalizeDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const clean = dateStr.trim();
  const dmyMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
  }
  const ymdMatch = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (ymdMatch) {
    return `${ymdMatch[1]}-${ymdMatch[2].padStart(2, '0')}-${ymdMatch[3].padStart(2, '0')}`;
  }
  return clean;
}

/**
 * STEP 3: Cross-Document Comparison
 * Compares raw attributes across form input and extracted documents.
 */
export function compareAttributes(applicantForm, idDoc = {}, incomeDoc = {}) {
  const nameSimId = calculateNameSimilarity(applicantForm.fullName, idDoc.fullName);
  const nameSimIncome = calculateNameSimilarity(applicantForm.fullName, incomeDoc.fullName);
  
  const normFormDob = normalizeDate(applicantForm.dateOfBirth);
  const normIdDob = normalizeDate(idDoc.dateOfBirth);
  const dobMatches = normIdDob ? normFormDob === normIdDob : null;

  let incomeDeltaPct = null;
  if (incomeDoc.statedIncome !== null && incomeDoc.statedIncome !== undefined && applicantForm.annualIncome > 0) {
    incomeDeltaPct = Math.abs(applicantForm.annualIncome - incomeDoc.statedIncome) / applicantForm.annualIncome;
  }

  // Check certificate expiration against current date
  let isIncomeCertExpired = false;
  if (incomeDoc.expiryDate) {
    isIncomeCertExpired = new Date(incomeDoc.expiryDate) < new Date();
  }

  return {
    nameSimilarityId: nameSimId,
    nameSimilarityIncome: nameSimIncome,
    dobMatches,
    incomeDeltaPct: incomeDeltaPct !== null ? Math.round(incomeDeltaPct * 100) / 100 : null,
    isIncomeCertExpired,
    idConfidence: idDoc.confidence?.fullName || 0.9,
    incomeConfidence: incomeDoc.confidence?.statedIncome || 0.9,
  };
}

/**
 * STEP 4: Discrepancy Detection & Risk Scoring
 * Evaluates comparison results against policies and computes composite risk score.
 */
export function detectDiscrepancies(applicantForm, idDoc, incomeDoc) {
  const comparison = compareAttributes(applicantForm, idDoc, incomeDoc);
  const discrepancies = [];
  let riskScore = 0.05; // Base minimum risk

  // 1. Name Check on ID Document
  if (comparison.nameSimilarityId < 0.60) {
    discrepancies.push({
      field: 'fullName',
      type: 'NAME_MISMATCH',
      severity: 'HIGH',
      description: `Name on National ID ('${idDoc.fullName || 'Unknown'}') does not match application ('${applicantForm.fullName}').`,
      evidence: `Similarity score: ${comparison.nameSimilarityId * 100}%`,
    });
    riskScore += 0.45;
  } else if (comparison.nameSimilarityId < 0.90) {
    discrepancies.push({
      field: 'fullName',
      type: 'NAME_VARIATION',
      severity: 'LOW',
      description: `Minor name variance detected between National ID ('${idDoc.fullName}') and application ('${applicantForm.fullName}'). Likely abbreviation or middle name.`,
      evidence: `Similarity score: ${comparison.nameSimilarityId * 100}%`,
    });
    riskScore += 0.10;
  }

  // 2. Date of Birth Check
  if (comparison.dobMatches === false) {
    discrepancies.push({
      field: 'dateOfBirth',
      type: 'DOB_MISMATCH',
      severity: 'HIGH',
      description: `Date of birth on National ID ('${idDoc.dateOfBirth}') does not match application ('${applicantForm.dateOfBirth}').`,
      evidence: `Form DOB: ${applicantForm.dateOfBirth} vs ID DOB: ${idDoc.dateOfBirth}`,
    });
    riskScore += 0.45;
  }

  // 3. Income Consistency Check (Allowed tolerance: +/- 5%)
  if (comparison.incomeDeltaPct !== null && comparison.incomeDeltaPct > 0.05) {
    discrepancies.push({
      field: 'annualIncome',
      type: 'INCOME_INCONSISTENCY',
      severity: 'HIGH',
      description: `Declared annual income ($${applicantForm.annualIncome.toLocaleString()}) differs from income certificate ($${incomeDoc.statedIncome?.toLocaleString()}) by more than 5%.`,
      evidence: `Difference: ${(comparison.incomeDeltaPct * 100).toFixed(1)}%`,
    });
    riskScore += 0.40;
  }

  // 4. Certificate Expiry Check
  if (comparison.isIncomeCertExpired) {
    discrepancies.push({
      field: 'expiryDate',
      type: 'EXPIRED_DOCUMENT',
      severity: 'HIGH',
      description: `Income Certificate has expired (valid until ${incomeDoc.expiryDate}). Requires a current certificate.`,
      evidence: `Expired on: ${incomeDoc.expiryDate}`,
    });
    riskScore += 0.35;
  }

  // Clamp risk score to [0.0, 1.0]
  const finalRiskScore = Math.min(Math.round(riskScore * 100) / 100, 1.0);

  // Recommendation logic
  const hasHighSeverity = discrepancies.some(d => d.severity === 'HIGH');
  const recommendation = (!hasHighSeverity && finalRiskScore < 0.25) ? 'AUTO_APPROVE' : 'MANUAL_REVIEW';

  // STEP 5: Explanations
  const explanations = generateExplanations(discrepancies, finalRiskScore, applicantForm);

  return {
    comparison,
    discrepancies,
    riskScore: finalRiskScore,
    recommendation,
    plainLanguageExplanation: explanations.citizenExplanation,
    officerBriefing: explanations.officerBriefing,
  };
}

/**
 * STEP 5: Generates Citizen-Facing Guidance and Officer Executive Briefing
 */
function generateExplanations(discrepancies, riskScore, applicantForm) {
  if (discrepancies.length === 0) {
    return {
      citizenExplanation: 'All uploaded documents have been verified successfully. Your details match our records.',
      officerBriefing: `Applicant ${applicantForm.fullName} passed all automated cross-checks. Zero discrepancies found. Risk score: ${riskScore}. Recommended for instant approval.`,
    };
  }

  // Build kind, respectful, actionable citizen guidance
  const guidanceMessages = discrepancies.map(d => {
    if (d.type === 'EXPIRED_DOCUMENT') {
      return 'Your income certificate appears to have expired. Please upload a renewed certificate.';
    }
    if (d.type === 'NAME_VARIATION') {
      return 'We noticed a minor difference between the name on your form and your ID card. Our team will quickly verify this.';
    }
    if (d.type === 'NAME_MISMATCH') {
      return 'The name on your National ID does not match the name entered in your application. Please verify your details.';
    }
    if (d.type === 'DOB_MISMATCH') {
      return 'The date of birth on your form does not match your National ID card. Please double-check your date of birth.';
    }
    if (d.type === 'INCOME_INCONSISTENCY') {
      return 'The income declared on your form differs from the amount on your income certificate. Please upload an updated pay slip or clarify your income.';
    }
    return d.description;
  });

  const citizenExplanation = guidanceMessages.join(' ');

  const highCount = discrepancies.filter(d => d.severity === 'HIGH').length;
  const officerBriefing = `Application for ${applicantForm.fullName} flagged with ${discrepancies.length} discrepancy(s) (${highCount} high severity). Risk score: ${riskScore}. Primary issue: ${discrepancies[0]?.type}. Human review required before decision.`;

  return {
    citizenExplanation,
    officerBriefing,
  };
}
