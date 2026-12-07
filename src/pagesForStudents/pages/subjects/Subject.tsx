import { Link } from "react-router-dom";

import { FC } from "react";
import { FaCheckDouble, FaSpinner } from "react-icons/fa6";
import pix from "../../../assets/pix.jpg";

import LittleHeader from "../../../components/layout/LittleHeader";
import Button from "../../../components/reUse/Button";
import {
  useReadOneClassInfo,
  useStudentInfo,
} from "../../hooks/useStudentHook";
import { useSujectInfo } from "../../../pagesForTeachers/hooks/useTeacher";
import { useClassSubjects } from "../../../pages/hook/useSchoolAuth";

document.title = "view teacher subject";

interface iProp {
  props?: any;
  subjectData?: any;
  quiz?: boolean;
  midTest?: boolean;
  exam?: boolean;
  teach?: boolean;
}

const SubjectRecord: FC<iProp> = ({
  exam,
  props,
  subjectData,
  quiz,
  teach,
  midTest,
}) => {
  const { subjectInfo: fetchedSubjectInfo, isLoading } = useSujectInfo(
    subjectData ? "" : props
  );
  const subjectInfo = subjectData || fetchedSubjectInfo;

  if (!subjectData && isLoading && !subjectInfo) {
    return (
      <div className="inline-flex items-center text-slate-400">
        <FaSpinner size={12} className="animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {quiz && (
        <div>
          {subjectInfo?.quiz?.length > 0 ? (
            <span>Yes ({subjectInfo?.quiz?.length})</span>
          ) : (
            "No"
          )}
        </div>
      )}
      {midTest && <div>{subjectInfo?.midTest?.length > 0 ? "Yes" : "No"}</div>}
      {exam && <div>{subjectInfo?.examination?.length > 0 ? "Yes" : "No"}</div>}

      {teach && (
        <div>{subjectInfo?.subjectTeacherName || "Not assigned"}</div>
      )}
    </div>
  );
};

const MyClassroom: FC = () => {
  const { studentInfo, isLoading: studentLoading } = useStudentInfo();

  const { oneClass, isLoading: classLoading } = useReadOneClassInfo(
    studentInfo?.presentClassID
  );
  const { readSubject, isLoading: subjectLoading } = useClassSubjects(
    studentInfo?.presentClassID
  );
  const isFetching = Boolean(
    (studentLoading && !studentInfo) ||
      (studentInfo?.presentClassID && classLoading && !oneClass) ||
      (studentInfo?.presentClassID && subjectLoading && !readSubject)
  );
  const hasSubjects = Array.isArray(readSubject) && readSubject.length > 0;

  return (
    <div className="w-full overflow-x-hidden">
      <LittleHeader name="Class Teacher Subject" />
      <div className="flex gap-2">
        <div className="avatar">
          <div className="mask mask-squircle w-12 h-12">
            <img
              src={studentInfo?.avatar ? studentInfo?.avatar : pix}
              alt="Avatar"
            />
          </div>
        </div>
        <div className="text-[12px] gap-2">
          <p>
            {studentInfo
              ? `${studentInfo?.studentFirstName || ""} ${studentInfo?.studentLastName || ""}`.trim()
              : studentLoading
              ? "Loading student..."
              : ""}
          </p>
          <p>
            {studentInfo?.classAssigned ||
              oneClass?.className ||
              (isFetching ? "Loading class..." : "")}
          </p>
        </div>
      </div>
      <div>
        <div className="font-bold mt-5">Student class Subjects</div>
        <div className="text-[12px] opacity-50">Subject teacher takes</div>
      </div>

      <div className=" w-[95%] ">
        <div className="py-6 px-2 border rounded-md min-w-[600px] overflow-y-hidden mt-9">
          <div className="w-[1500px] text-[gray] flex gap-9 text-[12px] font-medium uppercase mb-10 px-4">
            <div className="w-[150px] border-r">Class Subject</div>
            <div className="w-[150px] border-r">Subject Teacher</div>
            <div className="w-[100px] border-r">Quiz Ready?</div>
            <div className="w-[100px] border-r">Mid-Test Ready?</div>
            <div className="w-[100px] border-r">Examination Ready?</div>

            <div className="w-[250px] border-r">Description</div>
            <div className="w-[200px] border-r">View Details</div>
          </div>

          {hasSubjects ? (
            readSubject?.map((props: any, i: number) => {
              return (
                <div
                  key={props?._id || props?.id || i}
                  className="w-[1400px] flex items-center gap-9 text-[12px] font-medium  h-16 px-4 my-2 overflow-hidden"
                >
                <div className="w-[150px] border-r text-black">
                  {props.subjectTitle}
                </div>
                <div className="w-[150px] border-r text-black font-bold">
                  <SubjectRecord props={props._id} subjectData={props} teach />
                </div>
                <div className="w-[100px] border-r border-l text-black font-bold">
                  <SubjectRecord props={props._id} subjectData={props} quiz />
                </div>
                <div className="w-[100px] border-r text-black font-bold">
                  <SubjectRecord props={props._id} subjectData={props} midTest />
                </div>
                <div className="w-[100px] border-r text-black font-bold">
                  <SubjectRecord props={props._id} subjectData={props} exam />
                </div>
                <div className="w-[250px] border-r text-black">
                  no caption yet
                </div>
                <Link to={`/subjects/${props._id}`}>
                  <Button
                    name={`View ${props?.subjectTitle}`}
                    className="py-4 px-0 bg-black text-white hover:bg-neutral-800 transition-all duration-300 w-[200px]"
                  />
                </Link>
                </div>
              );
            })
          ) : isFetching ? (
            <div className="flex flex-col items-center justify-center py-10 text-blue-950">
              <FaSpinner size={18} className="animate-spin" />
              <p className="mt-3 text-[12px] font-medium">
                Loading classroom subjects...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-blue-950">
              <FaCheckDouble size={13} />
              <p className="mt-3 text-[12px] font-medium">No Subject added yet</p>
            </div>
          )}
          {/* </div> */}
        </div>
      </div>
    </div>
  );
};

export default MyClassroom;
