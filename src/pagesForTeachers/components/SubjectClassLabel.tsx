import { FC } from "react";
import { useSujectInfo } from "../hooks/useTeacher";
import { useReadOneClassInfo } from "../../pagesForStudents/hooks/useStudentHook";

interface ClassNameProps {
  classID: string;
  fallbackName?: string;
}

const ClassName: FC<ClassNameProps> = ({ classID, fallbackName }) => {
  const { oneClass } = useReadOneClassInfo(classID);
  const displayName = oneClass?.className || fallbackName;

  if (!displayName) return null;

  return (
    <p className="mb-4 text-sm font-medium text-slate-600">
      Classroom:{" "}
      <span className="font-semibold text-blue-950">{displayName}</span>
    </p>
  );
};

const SubjectClassLabel: FC<{ subjectID?: string }> = ({ subjectID }) => {
  const { subjectInfo } = useSujectInfo(subjectID || "");
  const classID =
    subjectInfo?.subjectClassID ||
    subjectInfo?.subjectClassIDs ||
    subjectInfo?.classID ||
    (typeof subjectInfo?.class === "string"
      ? subjectInfo.class
      : subjectInfo?.class?._id) ||
    subjectInfo?.classDetails?._id ||
    "";
  const fallbackName = subjectInfo?.className || subjectInfo?.designated;

  if (!classID && !fallbackName) return null;

  return <ClassName classID={classID} fallbackName={fallbackName} />;
};

export default SubjectClassLabel;
