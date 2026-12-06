/** Shared helpers for student assessment attempt and timing metrics. */

/** Counts how many unique questions in an assessment have a non-empty answer. */
export const countAttemptedQuestions = (
  questions: unknown[] | undefined,
  state: Record<string | number, unknown> = {},
  answers: Record<string | number, unknown> = {}
): number => {
  const isAnswered = (val: unknown) =>
    val !== undefined && val !== null && String(val).trim() !== "";

  if (Array.isArray(questions) && questions.length > 0) {
    let attempted = 0;
    for (let i = 0; i < questions.length; i++) {
      if (isAnswered(answers[i]) || isAnswered(state[i])) {
        attempted++;
      }
    }
    return attempted;
  }

  const keys = new Set<string>();
  for (const [k, v] of Object.entries(answers || {})) {
    if (isAnswered(v)) keys.add(k);
  }
  for (const [k, v] of Object.entries(state || {})) {
    if (isAnswered(v)) keys.add(k);
  }
  return keys.size;
};

interface SubmissionTimingInput {
  totalDurationSeconds: number;
  deadlineStorageKey?: string;
  countdownStorageKey?: string;
  startedAtMs?: number | null;
  timeUp?: boolean;
}

/** Computes elapsed and total allocated seconds for a student submission. */
export const computeSubmissionTiming = ({
  totalDurationSeconds,
  deadlineStorageKey,
  countdownStorageKey,
  startedAtMs,
  timeUp = false,
}: SubmissionTimingInput): {
  timeTakenSeconds?: number;
  totalDurationSeconds?: number;
} => {
  const safeTotal =
    Number.isFinite(totalDurationSeconds) && totalDurationSeconds > 0
      ? Math.round(totalDurationSeconds)
      : undefined;

  if (!safeTotal) return {};

  if (timeUp) {
    return {
      timeTakenSeconds: safeTotal,
      totalDurationSeconds: safeTotal,
    };
  }

  try {
    if (deadlineStorageKey) {
      const deadline = Number(localStorage.getItem(deadlineStorageKey));
      if (Number.isFinite(deadline) && deadline > 0) {
        const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        return {
          timeTakenSeconds: Math.min(safeTotal, Math.max(0, safeTotal - remaining)),
          totalDurationSeconds: safeTotal,
        };
      }
    }

    if (countdownStorageKey) {
      const saved = localStorage.getItem(countdownStorageKey);
      if (saved !== null && saved !== "" && Number.isFinite(Number(saved))) {
        const remaining = Math.max(0, Math.round(Number(saved)));
        return {
          timeTakenSeconds: Math.min(safeTotal, Math.max(0, safeTotal - remaining)),
          totalDurationSeconds: safeTotal,
        };
      }
    }
  } catch {
    // Fallback to in-memory start timestamp when localStorage is unavailable
  }

  if (startedAtMs && Number.isFinite(startedAtMs) && startedAtMs > 0) {
    const elapsed = Math.round((Date.now() - startedAtMs) / 1000);
    return {
      timeTakenSeconds: Math.min(safeTotal, Math.max(0, elapsed)),
      totalDurationSeconds: safeTotal,
    };
  }

  return { totalDurationSeconds: safeTotal };
};

/** Formats seconds into compact minute labels (e.g., 17Mins, 20Mins, <1Min). */
export const formatMinutesLabel = (seconds?: number | null): string => {
  if (seconds === undefined || seconds === null || !Number.isFinite(Number(seconds))) {
    return "";
  }
  const s = Math.max(0, Number(seconds));
  if (s === 0) return "0Mins";
  if (s < 60) return "<1Min";
  const mins = Math.round(s / 60);
  return `${mins}Min${mins === 1 ? "" : "s"}`;
};

/** Formats submitted time against total allocated duration (e.g., 17Mins/20Mins). */
export const formatTimeSubmitted = (
  timeTakenSeconds?: number | null,
  totalDurationSeconds?: number | null
): string => {
  if (
    timeTakenSeconds === undefined ||
    timeTakenSeconds === null ||
    !Number.isFinite(Number(timeTakenSeconds))
  ) {
    return "—";
  }

  const taken = formatMinutesLabel(timeTakenSeconds);
  if (
    totalDurationSeconds !== undefined &&
    totalDurationSeconds !== null &&
    Number.isFinite(Number(totalDurationSeconds)) &&
    Number(totalDurationSeconds) > 0
  ) {
    return `${taken}/${formatMinutesLabel(totalDurationSeconds)}`;
  }

  return taken;
};

/** Formats exact mm:ss tooltip text for hover inspection. */
export const formatExactTimeTooltip = (
  timeTakenSeconds?: number | null,
  totalDurationSeconds?: number | null
): string | undefined => {
  if (
    timeTakenSeconds === undefined ||
    timeTakenSeconds === null ||
    !Number.isFinite(Number(timeTakenSeconds))
  ) {
    return undefined;
  }

  const fmt = (secs: number) => {
    const s = Math.max(0, Math.round(secs));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}m ${String(rem).padStart(2, "0")}s`;
  };

  const takenStr = fmt(Number(timeTakenSeconds));
  if (
    totalDurationSeconds !== undefined &&
    totalDurationSeconds !== null &&
    Number(totalDurationSeconds) > 0
  ) {
    return `${takenStr} / ${fmt(Number(totalDurationSeconds))}`;
  }
  return takenStr;
};

/** Formats attempted questions against total questions (e.g., 24/30). */
export const formatQuestionsAttempted = (
  questionsAttempted?: number | null,
  totalQuestions?: number | null
): string => {
  if (
    questionsAttempted === undefined ||
    questionsAttempted === null ||
    !Number.isFinite(Number(questionsAttempted))
  ) {
    return "—";
  }
  const attempted = Math.max(0, Math.round(Number(questionsAttempted)));
  if (
    totalQuestions !== undefined &&
    totalQuestions !== null &&
    Number.isFinite(Number(totalQuestions)) &&
    Number(totalQuestions) > 0
  ) {
    return `${attempted}/${Math.round(Number(totalQuestions))}`;
  }
  return String(attempted);
};
