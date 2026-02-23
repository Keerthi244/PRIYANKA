/**
 * Eligibility Checker Service
 * Determines if a student meets the eligibility criteria for a job based on
 * experience level and skill matching
 */

interface EligibilityResult {
  isEligible: boolean;
  score: number; // 0-100
  reasons: string[];
  matchedRequirements: string[];
  missingRequirements: string[];
}

// Experience level mapping
const experienceLevels: Record<string, number> = {
  'Fresher': 0,
  '1-2 Years': 1.5,
  '3-5 Years': 4,
  '5+ Years': 7,
};

const jobExperienceYears: Record<string, { min: number; max: number }> = {
  '0 - 2 years': { min: 0, max: 2 },
  '1 - 3 years': { min: 1, max: 3 },
  '2 - 4 years': { min: 2, max: 4 },
  '2 - 5 years': { min: 2, max: 5 },
  '3 - 5 years': { min: 3, max: 5 },
  '3 - 7 years': { min: 3, max: 7 },
  '4 - 8 years': { min: 4, max: 8 },
  '5 - 10 years': { min: 5, max: 10 },
};

/**
 * Calculate skill match score between student skills and job requirements
 */
export function calculateSkillMatch(
  studentSkills: string[],
  requiredSkills: string[]
): { matchScore: number; matchedSkills: string[]; missingSkills: string[] } {
  if (requiredSkills.length === 0) {
    return { matchScore: 100, matchedSkills: [], missingSkills: [] };
  }

  const matchedSkills = requiredSkills.filter((skill) =>
    studentSkills.some((s) =>
      s.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(s.toLowerCase())
    )
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !matchedSkills.includes(skill)
  );

  const matchScore = Math.round(
    (matchedSkills.length / requiredSkills.length) * 100
  );

  return { matchScore, matchedSkills, missingSkills };
}

/**
 * Check if student experience meets job requirements
 */
export function checkExperienceEligibility(
  studentExperience: string,
  jobExperienceRange: string
): { isEligible: boolean; score: number; reason: string } {
  const studentYears = experienceLevels[studentExperience] || 0;
  const jobRange = jobExperienceYears[jobExperienceRange];

  if (!jobRange) {
    // Default: allow if we can't parse job range
    return {
      isEligible: true,
      score: 75,
      reason: 'Experience requirement could not be verified',
    };
  }

  // Check if student experience falls within acceptable range
  // We're lenient here - allow if student years >= minimum requirement
  // or if student is slightly below but within 1 year
  const isEligible = studentYears >= jobRange.min - 1;
  let score = 50;

  if (studentYears >= jobRange.min && studentYears <= jobRange.max) {
    score = 100; // Perfect match
  } else if (studentYears >= jobRange.min - 1 && studentYears < jobRange.min) {
    score = 80; // Slightly below but acceptable
  } else if (studentYears > jobRange.max) {
    score = 90; // Overqualified but still eligible
  } else {
    score = 40; // Underqualified
  }

  const reason =
    studentYears >= jobRange.min
      ? `Your ${studentYears} years of experience match the requirement`
      : `You may be slightly underqualified (${studentYears} years vs ${jobRange.min} required)`;

  return { isEligible, score, reason };
}

/**
 * Main eligibility check function
 */
export function checkEligibility(
  studentExperience: string,
  studentSkills: string[],
  jobExperienceRange: string,
  jobRequiredSkills: string[],
  jobPreferredSkills: string[] = []
): EligibilityResult {
  const matchedRequirements: string[] = [];
  const missingRequirements: string[] = [];

  // Check experience eligibility
  const expCheck = checkExperienceEligibility(
    studentExperience,
    jobExperienceRange
  );
  let totalScore = 0;
  let criteriaCount = 0;

  if (expCheck.isEligible) {
    matchedRequirements.push(`Experience: ${expCheck.reason}`);
  } else {
    missingRequirements.push(`Experience: ${expCheck.reason}`);
  }
  totalScore += expCheck.score;
  criteriaCount++;

  // Check required skills
  const requiredSkillsCheck = calculateSkillMatch(
    studentSkills,
    jobRequiredSkills
  );
  const requiredSkillScore = requiredSkillsCheck.matchScore;

  if (requiredSkillScore >= 40) {
    matchedRequirements.push(
      `Required Skills: ${requiredSkillsCheck.matchedSkills.join(', ') || 'None'} (${requiredSkillScore}% match)`
    );
  } else {
    missingRequirements.push(
      `Required Skills: Only ${requiredSkillScore}% match (${requiredSkillsCheck.matchedSkills.length}/${jobRequiredSkills.length} skills)`
    );
  }
  totalScore += requiredSkillScore;
  criteriaCount++;

  // Check preferred skills (optional)
  let preferredSkillScore = 0;
  if (jobPreferredSkills.length > 0) {
    const preferredSkillsCheck = calculateSkillMatch(
      studentSkills,
      jobPreferredSkills
    );
    preferredSkillScore = preferredSkillsCheck.matchScore;

    if (preferredSkillScore >= 50) {
      matchedRequirements.push(
        `Preferred Skills: ${preferredSkillsCheck.matchedSkills.join(', ') || 'None'} (${preferredSkillScore}% match)`
      );
    }
  }

  // Calculate final eligibility score
  const finalScore = Math.round(totalScore / criteriaCount);

  // Eligibility threshold: 40% overall or 50% required skills + experience
  const isEligible = finalScore >= 40 && requiredSkillScore >= 40;

  const reasons = [];
  if (isEligible) {
    reasons.push(
      `You meet the eligibility criteria with a ${finalScore}% compatibility score`
    );
    if (preferredSkillScore > 0) {
      reasons.push(
        `You have ${preferredSkillScore}% of preferred skills - an excellent addition!`
      );
    }
  } else {
    if (requiredSkillScore < 40) {
      reasons.push(
        `Required skills match is below threshold (${requiredSkillScore}% vs 40% required)`
      );
    }
    if (!expCheck.isEligible) {
      reasons.push('Experience level may not meet the job requirements');
    }
  }

  return {
    isEligible,
    score: finalScore,
    reasons,
    matchedRequirements,
    missingRequirements,
  };
}
