import { FC } from "react";
import { FaSpinner } from "react-icons/fa6";

interface TableLoadingStateProps {
  message?: string;
}

/** Centered loading indicator for data tables and list views. */
const TableLoadingState: FC<TableLoadingStateProps> = ({
  message = "Loading...",
}) => {
  return (
    <div className="sticky left-0 flex w-full flex-col items-center justify-center py-12 text-blue-950">
      <FaSpinner size={20} className="animate-spin" />
      <p className="mt-3 text-[12px] font-medium">{message}</p>
    </div>
  );
};

export default TableLoadingState;
