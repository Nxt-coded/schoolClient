import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const UNICODE_SCRIPT_MAP: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁺": "+",
  "⁻": "-",
  "⁼": "=",
  "⁽": "(",
  "⁾": ")",
  "ⁿ": "n",
  "ⁱ": "i",
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isNaN(code) ? "" : String.fromCodePoint(code);
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isNaN(code) ? "" : String.fromCodePoint(code);
    });
}

export function normalizeAnswerText(value: unknown): string {
  if (value === undefined || value === null) return "";
  const decoded = decodeHtmlEntities(String(value))
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ₀₁₂₃₄₅₆₇₈₉]/g, (ch) => UNICODE_SCRIPT_MAP[ch] || ch)
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  return decoded;
}

export function stripOptionPrefix(value: unknown): string {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/^\s*(?:\([A-Ea-e]\)|\[[A-Ea-e]\]|[A-Ea-e][\.)\:\-])\s+(?=\S)/, "")
    .trim();
}

function extractOptionLetterIndex(rawAnswer: unknown): number | null {
  if (rawAnswer === undefined || rawAnswer === null) return null;
  const cleaned = String(rawAnswer)
    .replace(/^Answer:\s*/i, "")
    .trim();
  const match =
    cleaned.match(/^\(?([A-Ea-e])\)?[\.)\:]?$/) ||
    cleaned.match(/^option\s+\(?([A-Ea-e])\)?[\.)\:]?$/i);
  if (!match) return null;
  const letter = match[1].toUpperCase();
  return letter.charCodeAt(0) - 65;
}

export function isAnswerMatched(opt: any, answer: any): boolean {
  if (opt === undefined || opt === null || answer === undefined || answer === null) {
    return false;
  }
  const optStr = String(opt).trim();
  const ansStr = String(answer).replace(/^Answer:\s*/i, "").trim();
  if (!optStr || !ansStr) return false;

  const normOpt = normalizeAnswerText(optStr);
  const normAns = normalizeAnswerText(ansStr);
  if (normOpt === normAns) return true;

  const strippedOpt = normalizeAnswerText(stripOptionPrefix(optStr));
  const strippedAns = normalizeAnswerText(stripOptionPrefix(ansStr));
  return Boolean(strippedOpt && strippedAns && strippedOpt === strippedAns);
}

export function resolveCorrectAnswerText(
  question: { answer?: unknown; options?: unknown[] } | null | undefined
): string {
  if (!question || question.answer === undefined || question.answer === null) {
    return "";
  }
  const rawAnswer = String(question.answer).replace(/^Answer:\s*/i, "").trim();
  if (!rawAnswer) return "";

  const options = Array.isArray(question.options) ? question.options : [];
  // Prefer direct text match against options before interpreting single letters like "B"
  const directMatch = options.find((opt) => isAnswerMatched(opt, rawAnswer));
  if (directMatch !== undefined && directMatch !== null) {
    const clean = stripOptionPrefix(directMatch);
    return clean || String(directMatch).trim();
  }

  const letterIdx = extractOptionLetterIndex(rawAnswer);
  if (letterIdx !== null && options[letterIdx] !== undefined && options[letterIdx] !== null) {
    const clean = stripOptionPrefix(options[letterIdx]);
    return clean || String(options[letterIdx]).trim();
  }

  return stripOptionPrefix(rawAnswer) || rawAnswer;
}

export function isQuestionAnswerCorrect(
  studentAnswer: unknown,
  question: { answer?: unknown; options?: unknown[] } | null | undefined,
  selectedOptionIndex?: number
): boolean {
  if (!question) return false;
  const options = Array.isArray(question.options) ? question.options : [];
  const hasText =
    studentAnswer !== undefined &&
    studentAnswer !== null &&
    String(studentAnswer).trim() !== "";
  const effectiveStudentAnswer = hasText
    ? studentAnswer
    : typeof selectedOptionIndex === "number" && options[selectedOptionIndex] !== undefined
      ? options[selectedOptionIndex]
      : undefined;

  if (
    effectiveStudentAnswer === undefined ||
    effectiveStudentAnswer === null ||
    String(effectiveStudentAnswer).trim() === ""
  ) {
    return false;
  }

  const resolvedCorrect = resolveCorrectAnswerText(question);
  if (isAnswerMatched(effectiveStudentAnswer, resolvedCorrect)) return true;
  if (isAnswerMatched(effectiveStudentAnswer, question.answer)) return true;

  // Fallback for letter-keyed answers (when no option text literally matches the letter)
  if (typeof selectedOptionIndex === "number") {
    const directMatchIndex = options.findIndex((opt) =>
      isAnswerMatched(opt, question.answer)
    );
    if (directMatchIndex === -1) {
      const letterIdx = extractOptionLetterIndex(question.answer);
      if (letterIdx !== null && selectedOptionIndex === letterIdx) {
        return true;
      }
    }
  }

  return false;
}
