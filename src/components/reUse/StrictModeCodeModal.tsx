import { FC, useEffect, useState } from "react";
import { FaLock, FaSpinner } from "react-icons/fa6";
import { MdClose } from "react-icons/md";
import toast from "react-hot-toast";
import { mutate } from "swr";
import {
  startExamination,
  stopExamination,
} from "@/pagesForTeachers/api/teachersAPI";

/**
 * Performs the exam visibility toggle call and detects Strict Mode 4-digit code challenges.
 */
export const performExamVisibilityChange = async ({
  examId,
  subjectID,
  isCurrentlyVisible,
  strictModeCode,
}: {
  examId: string;
  subjectID?: string;
  isCurrentlyVisible: boolean;
  strictModeCode?: string;
}): Promise<{ ok: boolean; requiresStrictCode?: boolean }> => {
  const res: any = isCurrentlyVisible
    ? await stopExamination(examId, strictModeCode)
    : await startExamination(examId, strictModeCode);

  if (res?.status === 200 || res?.status === 201) {
    if (subjectID) {
      await mutate(`api/view-subject-exam/${subjectID}`);
    }
    toast.success(
      isCurrentlyVisible
        ? "Examination hidden from students"
        : "Examination is now visible to students"
    );
    return { ok: true };
  }

  const errData = res?.response?.data;
  const requiresStrictCode = Boolean(
    errData?.requiresStrictCode || res?.response?.status === 403
  );

  toast.error(
    errData?.message || res?.message || "Failed to update examination visibility"
  );
  return { ok: false, requiresStrictCode };
};

interface StrictModeCodeModalProps {
  isOpen: boolean;
  isCurrentlyVisible: boolean;
  subjectTitle?: string;
  loading: boolean;
  onClose: () => void;
  onConfirm: (code: string) => Promise<void> | void;
}

const StrictModeCodeModal: FC<StrictModeCodeModalProps> = ({
  isOpen,
  isCurrentlyVisible,
  subjectTitle,
  loading,
  onClose,
  onConfirm,
}) => {
  const [code, setCode] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCode("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = code.trim();
  const isValidFormat = /^\d{4}$/.test(trimmed);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidFormat || loading) return;
    onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="strict-mode-modal-title"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-200 text-blue-950">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FaLock size={16} />
            </div>
            <div>
              <h3
                id="strict-mode-modal-title"
                className="text-lg font-bold text-blue-950"
              >
                Admin Special Code Required
              </h3>
              <p className="text-xs text-gray-500">Strict Mode is enabled</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-700 p-1 rounded"
            aria-label="Close modal"
          >
            <MdClose size={20} />
          </button>
        </div>

        <p className="text-sm text-gray-600 mt-4 leading-relaxed">
          Enter the 4-digit admin special code from School Settings to{" "}
          <span className="font-semibold text-blue-950">
            {isCurrentlyVisible ? "hide" : "make visible"}
          </span>{" "}
          the{" "}
          <span className="font-semibold text-blue-950">
            {subjectTitle || "subject"}
          </span>{" "}
          examination for students.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="strict-mode-code-input"
              className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5"
            >
              4-Digit Special Code
            </label>
            <input
              id="strict-mode-code-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              placeholder="e.g. 4829"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              className="w-full h-12 px-4 rounded-lg border border-gray-300 focus:border-blue-950 focus:outline-none text-center text-2xl font-mono tracking-[0.45em] text-blue-950"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValidFormat || loading}
              className="px-5 py-2.5 rounded-md bg-blue-950 text-white text-sm font-semibold hover:bg-blue-900 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <FaSpinner className="animate-spin" size={14} />}
              <span>
                {loading
                  ? "Verifying..."
                  : isCurrentlyVisible
                  ? "Confirm & Hide Exam"
                  : "Confirm & Show Exam"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StrictModeCodeModal;
