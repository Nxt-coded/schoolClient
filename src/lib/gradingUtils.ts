export interface PerformanceMatchRecord {
  _id?: string;
  student?: string | { _id?: string };
  studentID?: string;
  studentName?: string;
  studentScore?: number;
  markPerQuestion?: string | number;
  totalQuestions?: number;
  performanceRating?: number;
  attemptNumber?: number;
  roundID?: string | number;
  createdAt?: string;
}

const normStr = (v: unknown) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/**
 * Finds the latest CBT performance entry for a student, matching strictly by student ID
 * first and falling back to normalized First/Last name only when ID fields are absent.
 */
export function findStudentPerformance(
  performanceList: PerformanceMatchRecord[],
  student: { _id?: string; studentFirstName?: string; studentLastName?: string } | null | undefined
): PerformanceMatchRecord | null {
  if (!Array.isArray(performanceList) || !student) return null;

  const studentIdStr = student._id ? String(student._id) : "";
  const idMatches = studentIdStr
    ? performanceList.filter((p) => {
        const ref =
          typeof p?.student === "object" && p?.student !== null
            ? p.student._id
            : p?.student || p?.studentID;
        return ref ? String(ref) === studentIdStr : false;
      })
    : [];

  let matches = idMatches;
  if (matches.length === 0) {
    const fullA = normStr(`${student.studentFirstName ?? ""} ${student.studentLastName ?? ""}`);
    const fullB = normStr(`${student.studentLastName ?? ""} ${student.studentFirstName ?? ""}`);
    matches = performanceList.filter((p) => {
      const pName = normStr(p?.studentName);
      return Boolean(pName && (pName === fullA || pName === fullB));
    });
  }

  if (matches.length === 0) return null;
  if (matches.length === 1) return matches[0];

  // Prefer highest roundID / attemptNumber / newest timestamp
  return [...matches].sort((a, b) => {
    const roundDiff = Number(b?.roundID || 1) - Number(a?.roundID || 1);
    if (roundDiff !== 0) return roundDiff;
    const attemptDiff = Number(b?.attemptNumber || 1) - Number(a?.attemptNumber || 1);
    if (attemptDiff !== 0) return attemptDiff;
    const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    return timeB - timeA;
  })[0];
}

/**
 * Computes the default Report Card exam score (capped at /60) from a student's CBT performance.
 * Uses float markPerQuestion to avoid decimal truncation (e.g. 1.5 marks) and scales down
 * proportionally when the total CBT marks exceed 60.
 */
export function computeCbtExamScore(
  perf: PerformanceMatchRecord | null | undefined
): number | null {
  if (!perf) return null;

  const hasStudentScore =
    perf.studentScore !== undefined &&
    perf.studentScore !== null &&
    Number.isFinite(Number(perf.studentScore));

  if (hasStudentScore) {
    const rawScore = Number(perf.studentScore);
    const parsedMark = parseFloat(String(perf.markPerQuestion ?? ""));
    const markPerQ = Number.isFinite(parsedMark) && parsedMark > 0 ? parsedMark : 1;
    const earned = rawScore * markPerQ;
    const totalQ = Number(perf.totalQuestions);
    const maxPossible = Number.isFinite(totalQ) && totalQ > 0 ? totalQ * markPerQ : 0;

    if (maxPossible > 60) {
      return Math.min(60, Math.max(0, Math.round((earned / maxPossible) * 60)));
    }
    return Math.min(60, Math.max(0, Math.round(earned)));
  }

  if (
    perf.performanceRating !== undefined &&
    perf.performanceRating !== null &&
    Number.isFinite(Number(perf.performanceRating))
  ) {
    return Math.min(
      60,
      Math.max(0, Math.round((Number(perf.performanceRating) / 100) * 60))
    );
  }

  return null;
}

/**
 * Matches backend `createReportCardEntry` WASSCE grade boundaries.
 */
export function calculateWassceGrade(totalMark: number): string {
  if (totalMark >= 75) return "A1";
  if (totalMark >= 70) return "B2";
  if (totalMark >= 65) return "B3";
  if (totalMark >= 60) return "C4";
  if (totalMark >= 55) return "C5";
  if (totalMark >= 50) return "C6";
  if (totalMark >= 45) return "D7";
  if (totalMark >= 40) return "E8";
  return "F9";
}

export function isApiSaveSuccess(response: unknown): boolean {
  const status =
    typeof response === "object" && response !== null && "status" in response
      ? (response as { status?: unknown }).status
      : undefined;
  return status === 200 || status === 201;
}
