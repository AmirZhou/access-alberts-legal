/**
 * Consolidated Alberta Lawyer Profiles Data
 * Combines all lawyer profiles from different specialties
 */

import { familyLawLawyers } from "./familyLawLawyers";
import { criminalLawLawyers } from "./criminalLawLawyers";
import { employmentCivilLawLawyers } from "./employmentCivilLawLawyers";
import { immigrationSpecialtyLawyers } from "./immigrationSpecialtyLawyers";

export const albertaLawyersData = [
  ...familyLawLawyers,
  ...criminalLawLawyers,
  ...employmentCivilLawLawyers,
  ...immigrationSpecialtyLawyers,
];

// Export individual categories for selective seeding
export {
  familyLawLawyers,
  criminalLawLawyers,
  employmentCivilLawLawyers,
  immigrationSpecialtyLawyers,
};

// Summary statistics
export const lawyerDataSummary = {
  totalLawyers: albertaLawyersData.length,
  familyLawyers: familyLawLawyers.length,
  criminalLawyers: criminalLawLawyers.length,
  employmentCivilLawyers: employmentCivilLawLawyers.length,
  immigrationSpecialtyLawyers: immigrationSpecialtyLawyers.length,
  legalAidAccepting: albertaLawyersData.filter(lawyer => lawyer.acceptsLegalAid).length,
  averageExperience: Math.round(
    albertaLawyersData.reduce((sum, lawyer) => sum + (lawyer.yearsOfExperience || 0), 0) / 
    albertaLawyersData.length
  ),
  languagesSupported: Array.from(
    new Set(albertaLawyersData.flatMap(lawyer => lawyer.languages))
  ).sort(),
};