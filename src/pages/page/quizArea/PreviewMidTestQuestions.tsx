import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { displayEmptyTest } from "../../../global/reduxState";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState, FC } from "react";


import { FaSpinner } from "react-icons/fa";
import { mutate } from "swr";
import { useReadMyClassInfoData } from "../../../pagesForStudents/hooks/useStudentHook";

import Button from "@/components/reUse/Button";
import { useMidTest, useSujectQuiz } from "@/pagesForTeachers/hooks/useTeacher";
import {
  createMidTestData,
  readClassInfo,
} from "@/pagesForTeachers/api/teachersAPI";

const PreviewMidTestScreen: FC<any> = ({
  instruction,
  duration,
  mark,
  file,
  editorValue,
}) => {
  const navigate = useNavigate();
  const { subjectID } = useParams();
  const { subjectQuiz } = useSujectQuiz(subjectID!);

  // const { midTest, midTestLoading, mutate } = useMidTest(subjectID!);

  const [state, setState] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);

  console.log("subjectQuiz: ", subjectQuiz);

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
      <Button
        name={
          loading ? (
            <div className="gap-3 flex items-center justify-center !text-white">
              <FaSpinner className="animate-spin text-[15px] !text-white" />{" "}
              <span className="text-white">Loading...</span>
            </div>
          ) : (
            <span className="text-white">Publish Question</span>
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
          setLoading(true);
          const formData: any = new FormData();
          formData.append("instruction", instruction);
          formData.append("duration", duration);
          formData.append("mark", mark);
          formData.append("file", file);
          formData.append("theory", editorValue);

          createMidTestData(String(resolvedClassID), subjectID!, formData)
            .then(async (res: any) => {
              if (res?.status === 201) {
                await Promise.all([
                  mutate(`api/view-subject-mid-test/${subjectID}`),
                  mutate(`api/view-subject-quiz/${subjectID}`),
                ]);
                toast.success("Mid-test published successfully");
                navigate(`/subjects/${subjectID}`);
              } else {
                const errData = res?.response?.data ?? res;
                const errMsg =
                  errData?.errors?.length > 0
                    ? [errData.message || "Upload failed", ...errData.errors.slice(0, 8).map((e: string) => `- ${e}`)].join("\n")
                    : errData?.hint
                      ? `${errData.message}\n${errData.hint}`
                      : errData?.message || "Failed to upload questions";
                toast.error(errMsg, { duration: 10000 });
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

export default PreviewMidTestScreen;
