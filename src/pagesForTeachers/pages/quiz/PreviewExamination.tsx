import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/reUse/Button";
import { createExaminationData, readClassInfo } from "../../api/teachersAPI";
import { displayEmptyTest } from "../../../global/reduxState";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState, FC } from "react";
import { useSujectQuiz } from "../../hooks/useTeacher";
import { mutate } from "swr";
import { FaSpinner } from "react-icons/fa";
import { useReadMyClassInfoData } from "../../../pagesForStudents/hooks/useStudentHook";
import toast from "react-hot-toast";
import SubjectClassLabel from "../../components/SubjectClassLabel";

const PreviewExamination: FC<any> = ({
  instruction,
  duration,
  mark,
  file,
  editorValue,
}) => {
  const navigate = useNavigate();
  const { subjectID } = useParams();
  const { subjectQuiz } = useSujectQuiz(subjectID!);

  const [state, setState] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);

  const resolvedClassID =
    subjectQuiz?.subjectClassID ||
    subjectQuiz?.subjectClassIDs ||
    subjectQuiz?.classID ||
    (typeof subjectQuiz?.classDetails === "object"
      ? subjectQuiz?.classDetails?._id
      : subjectQuiz?.classDetails) ||
    state?._id;

  useEffect(() => {
    if (!subjectQuiz?.designated) return;
    readClassInfo(subjectQuiz.designated).then((res: any) => {
      setState(res?.data || {});
    });
  }, [subjectQuiz?.designated]);

  return (
    <div>
      <SubjectClassLabel subjectID={subjectID} />
      <Button
        name={
          loading ? (
            <div className="gap-3 flex items-center justify-center">
              <FaSpinner className="animate-spin text-[15px]" />{" "}
              <span>Loading...</span>
            </div>
          ) : (
            "Publish Question"
          )
        }
        className={`text-black border mt-50 ${
          instruction && mark && duration && "bg-neutral-950"
        } uppercase text-[12px] px-10 ml-4 py-4 bg-blue-950`}
        onClick={() => {
          if (!resolvedClassID) {
            toast.error("Classroom info is still loading. Please try again.");
            return;
          }
          if (!file) {
            toast.error("Please select a .docx or .csv question file first.");
            return;
          }
          if (!duration || !mark) {
            toast.error("Please enter both examination duration and mark per question.");
            return;
          }

          setLoading(true);
          const formData: any = new FormData();
          formData.append("instruction", instruction);
          formData.append("duration", duration);
          formData.append("mark", mark);
          formData.append("file", file);
          formData.append("theory", editorValue);

          createExaminationData(
            String(resolvedClassID),
            subjectID!,
            formData
          )
            .then(async (res: any) => {
              if (
                res?.status === 201 ||
                res?.message === "Exam created successfully!"
              ) {
                toast.success(
                  typeof res.questionsImported === "number"
                    ? `Examination published successfully (${res.questionsImported} questions)`
                    : "Examination published successfully"
                );
                await Promise.all([
                  mutate(`api/view-subject-quiz/${subjectID}`),
                  mutate(`api/view-subject-exam/${subjectID}`),
                  mutate(`api/view-subject-info/${subjectID}`),
                ]);
                navigate(`/subjects/${subjectID}`);
              } else {
                const errData = res?.response?.data;
                const errMsg = errData?.hint
                  ? `${errData.message}\n${errData.hint}`
                  : errData?.errors?.length > 0
                  ? errData.errors.map((e: string) => `- ${e}`).join("\n")
                  : errData?.message || "Failed to create examination";
                toast.error(errMsg, { duration: 6000 });
              }
            })
            .finally(() => {
              setLoading(false);
            });
        }}
      />
    </div>
  );
};

export default PreviewExamination;
