import { FC } from "react";
import { motion } from "framer-motion";
import { FaSpinner } from "react-icons/fa6";
import Button from "./Button";

interface PerformanceResultToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filteredCount: number;
  totalCount: number;
  selectedCount: number;
  pdfLoading: boolean;
  onDownloadPdf: () => void;
  onPrint: () => void;
  onRemoveAll: () => void;
  onDeleteSelected: () => void;
}

/** Search, export, print, and bulk-delete toolbar for performance result tables. */
export const PerformanceResultToolbar: FC<PerformanceResultToolbarProps> = ({
  searchTerm,
  onSearchChange,
  filteredCount,
  totalCount,
  selectedCount,
  pdfLoading,
  onDownloadPdf,
  onPrint,
  onRemoveAll,
  onDeleteSelected,
}) => {
  return (
    <div className="print:hidden py-3 flex flex-wrap items-start gap-3 mb-4">
      <div>
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search student by name..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full px-4 h-12 mt-0 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-transparent font-medium bg-white"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
        {searchTerm && (
          <p className="text-sm text-gray-600 mt-2">
            Found {filteredCount} student{filteredCount !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={pdfLoading}
        className={`text-[12px] tracking-widest transition-all duration-300 px-8 py-0.5 h-12 bg-blue-950 hover:bg-blue-900 text-white rounded-md border ${
          pdfLoading && "cursor-not-allowed bg-blue-200 animate-pulse"
        }`}
        onClick={onDownloadPdf}
      >
        {pdfLoading ? (
          <div className="flex gap-2 items-center">
            <FaSpinner className="animate-spin" />
            <span>Downloading...</span>
          </div>
        ) : (
          "Download PDF"
        )}
      </button>

      <button
        type="button"
        className="text-[12px] transition-all duration-300 hover:bg-neutral-800 px-8 py-0.5 h-12 bg-black text-white rounded-md shadow-md tracking-widest"
        onClick={onPrint}
      >
        Print
      </button>

      <Button
        className={`px-6 h-12 mt-0 rounded-md shadow-md transition-colors duration-300 !text-[14px] ${
          totalCount > 0
            ? "bg-red-600 text-white hover:bg-red-500"
            : "bg-gray-300 text-gray-400 cursor-not-allowed"
        }`}
        name="Remove All"
        disabled={totalCount === 0}
        onClick={onRemoveAll}
      />

      <Button
        className={`px-6 h-12 mt-0 rounded-md shadow-md transition-colors duration-300 !text-[14px] ${
          selectedCount > 0
            ? "bg-red-600 text-white hover:bg-red-500"
            : "bg-gray-300 text-gray-400 cursor-not-allowed"
        }`}
        name={`Delete Selected (${selectedCount})`}
        disabled={selectedCount === 0}
        onClick={onDeleteSelected}
      />
    </div>
  );
};

interface ConfirmBulkPerformanceDeleteModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  processing: boolean;
  disabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Confirmation modal for bulk removal of student performance records. */
export const ConfirmBulkPerformanceDeleteModal: FC<
  ConfirmBulkPerformanceDeleteModalProps
> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  processing,
  disabled = false,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-gray-600 mb-6">{description}</p>
        <div className="flex justify-end gap-4">
          <Button
            className="bg-gray-300 px-8 py-2 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-300 !text-[14px]"
            name="Cancel"
            onClick={onCancel}
          />
          <Button
            className={`px-8 py-2 rounded-md transition-colors duration-300 !text-[14px] ${
              !disabled
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-gray-300 text-gray-400 cursor-not-allowed"
            }`}
            name={
              processing ? (
                <span className="flex gap-2 items-center justify-center">
                  <FaSpinner className="animate-spin text-white" /> Removing...
                </span>
              ) : (
                confirmLabel
              )
            }
            disabled={disabled || processing}
            onClick={onConfirm}
          />
        </div>
      </motion.div>
    </div>
  );
};
