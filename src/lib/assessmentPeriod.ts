const normalize = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\bfirst\b/g, "1st")
    .replace(/\bsecond\b/g, "2nd")
    .replace(/\bthird\b/g, "3rd")
    .replace(/\s+/g, " ");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const matchesCurrentAssessmentPeriod = (
  assessment: unknown,
  currentTerm?: string,
  currentSession?: string
): boolean => {
  const term = normalize(currentTerm);
  const session = normalize(currentSession);
  if (!term && !session) return false;

  const pending: unknown[] = Array.isArray(assessment)
    ? [...assessment]
    : [assessment];
  const visited = new Set<object>();

  while (pending.length > 0) {
    const candidate = pending.pop();
    if (Array.isArray(candidate)) {
      pending.push(...candidate);
      continue;
    }
    if (!isRecord(candidate) || visited.has(candidate)) continue;
    visited.add(candidate);

    const hasAssessmentShape =
      "term" in candidate ||
      "session" in candidate ||
      "status" in candidate ||
      "startExam" in candidate ||
      "startMidTest" in candidate ||
      "quiz" in candidate;

    if (hasAssessmentShape) {
      const candidateTerm = normalize(candidate.term);
      const candidateSession = normalize(candidate.session);
      const termMatches = term
        ? candidateTerm === term
        : Boolean(candidateSession);
      const sessionMatches = session
        ? !candidateSession || candidateSession === session
        : Boolean(candidateTerm);
      const hasMeaningfulContent = Boolean(
        candidateTerm ||
          candidateSession ||
          candidate.status ||
          candidate.quiz ||
          candidate._id
      );

      if (termMatches && sessionMatches && hasMeaningfulContent) {
        return true;
      }
    }

    for (const key of ["exam", "midTest", "assessment", "data"]) {
      const nested = candidate[key];
      if (nested && typeof nested === "object") pending.push(nested);
    }
  }

  return false;
};

/**
 * Checks whether an assessment list from a classroom payload is already populated
 * with assessment objects (so callers can skip redundant per-subject fetches).
 */
export const hasPopulatedAssessments = (assessments: unknown): boolean =>
  Array.isArray(assessments) &&
  assessments.every(
    (item) =>
      isRecord(item) &&
      ("term" in item ||
        "session" in item ||
        "status" in item ||
        "startExam" in item ||
        "startMidTest" in item)
  );
