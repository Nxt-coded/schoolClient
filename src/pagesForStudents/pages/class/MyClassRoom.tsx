document.title = "class room Detail's Page";
import { MdBook, MdDelete } from "react-icons/md";
import { FC } from "react";

import {
  useClassSubject,
  useExamination,
  useMidTest,
  useSchoolAnnouncement,
  useTeacherInfo,
} from "../../../pagesForTeachers/hooks/useTeacher";
import TimeTableScreen from "./TimeTableScreen";
import { FaCheckDouble, FaSpinner, FaStar } from "react-icons/fa6";
import pix from "../../../assets/pix.jpg";
import ReadingClassStudents from "./ReadingClassStudents";
import {
  useReadOneClassInfo,
  useStudentInfo,
} from "../../hooks/useStudentHook";
import LittleHeader from "../../../components/layout/LittleHeader";
import { Link } from "react-router-dom";
import {
  hasPopulatedAssessments,
  matchesCurrentAssessmentPeriod,
} from "../../../lib/assessmentPeriod";
import AssessmentBadge from "../../../components/reUse/AssessmentBadge";

interface iProps {
  props?: string;
}

interface SubjectAssessmentData {
  _id?: string;
  examination?: unknown;
  midTest?: unknown;
}

interface ClassPeriodData {
  presentTerm?: string;
}

const isAssessmentRecord = (
  value: unknown
): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const AssessmentBadges: FC<{
  subject: SubjectAssessmentData;
  classInfo?: ClassPeriodData;
}> = ({ subject, classInfo }) => {
  const examPreloaded = hasPopulatedAssessments(subject?.examination);
  const midPreloaded = hasPopulatedAssessments(subject?.midTest);
  const { examination } = useExamination(examPreloaded ? "" : subject?._id);
  const { midTest } = useMidTest(midPreloaded ? "" : subject?._id);
  const { studentInfo } = useStudentInfo();
  const { schoolAnnouncement } = useSchoolAnnouncement(studentInfo?.schoolIDs);
  const currentTerm =
    classInfo?.presentTerm || schoolAnnouncement?.presentTerm;
  const currentSession = schoolAnnouncement?.presentSession;

  const isUploadedAndActive = (
    source: unknown,
    activeKey: "startExam" | "startMidTest"
  ) => {
    const assessments = Array.isArray(source) ? source : [source];
    return assessments.some(
      (assessment: unknown) =>
        isAssessmentRecord(assessment) &&
        matchesCurrentAssessmentPeriod(
          assessment,
          currentTerm,
          currentSession
        ) &&
        assessment[activeKey] === true
    );
  };
  const hasExam =
    matchesCurrentAssessmentPeriod(
      subject?.examination,
      currentTerm,
      currentSession
    ) ||
    matchesCurrentAssessmentPeriod(examination, currentTerm, currentSession);
  const hasMidTest =
    matchesCurrentAssessmentPeriod(
      subject?.midTest,
      currentTerm,
      currentSession
    ) ||
    matchesCurrentAssessmentPeriod(midTest, currentTerm, currentSession);
  const hasActiveExam =
    isUploadedAndActive(subject?.examination, "startExam") ||
    isUploadedAndActive(examination, "startExam");
  const hasActiveMidTest =
    isUploadedAndActive(subject?.midTest, "startMidTest") ||
    isUploadedAndActive(midTest, "startMidTest");

  return (
    <div className="flex min-h-6 flex-wrap items-center gap-2">
      {hasExam && (
        <AssessmentBadge
          label="Exam"
          tone="green"
          active={hasActiveExam}
        />
      )}
      {hasMidTest && (
        <AssessmentBadge
          label="Mid-test"
          tone="orange"
          active={hasActiveMidTest}
        />
      )}
    </div>
  );
};

const ClassSubjectScreen: FC<iProps & { classInfo?: any; parentLoading?: boolean }> = ({
  props,
  classInfo,
  parentLoading,
}) => {
  const { subjectData, isLoading: subjectLoading } = useClassSubject(props!);
  const isFetching = Boolean(parentLoading || (props && subjectLoading));

  // Do not clear localStorage here — this would reset in-progress exams for other pages

  return (
    <div>
      {subjectData?.classSubjects?.length > 0 ? (
        <div className="mt-1 w-full gap-2 grid grid-cols-1 lg:grid-cols-2  xl:grid-cols-3">
          {subjectData?.classSubjects?.map((props: any) => (
            <div
              key={props?._id}
              className="flex min-h-[200px] flex-col rounded-2xl border border-slate-200 bg-white px-4 pb-2 pt-4"
            >
              <div className="mt-3 flex items-center justify-between font-bold">
                <p className="uppercase">{props?.subjectTitle}</p>
                <div className="w-8 h-8 transition-all duration-300 rounded-full hover:bg-slate-50 cursor-pointer flex justify-center items-center">
                  <MdBook className="hover:text-blue-900" />
                </div>
              </div>
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <p className="rounded-sm bg-slate-100 px-2 py-1 text-[12px] shadow-sm">
                  Class Subject
                </p>
                <AssessmentBadges subject={props} classInfo={classInfo} />
              </div>
              <div className="flex-1" />
              <p className="text-[13px] font-medium">
                Subject Teacher Name: <span></span>
              </p>
              <div className="flex mb-4 gap-2 flex-wrap">
                <div className="text-blue-950  rounded-mlg mt-1 px-0 border-t font-medium py-2 text-[17px] ">
                  {props?.subjectTeacherName}
                </div>
              </div>

              <StartTestComp
                props={props}
                subjectID={props?._id}
                classInfo={classInfo}
              />
            </div>
          ))}
        </div>
      ) : isFetching ? (
        <div className="flex flex-col items-center justify-center px-4 py-6 mt-3 text-blue-950">
          <FaSpinner size={18} className="animate-spin" />
          <p className="mt-3 text-[12px] font-medium">
            Loading classroom subjects...
          </p>
        </div>
      ) : (
        <div>
          <div className="flex flex-col items-center justify-center px-4 py-1 mt-3">
            <FaCheckDouble size={13} />
            <p className="mt-3 text-[12px] font-medium">No Subject added yet</p>
          </div>
        </div>
      )}
    </div>
  );
};

const StartTestComp: any = ({ props, subjectID, classInfo }) => {
  const examPreloaded = hasPopulatedAssessments(props?.examination);
  const midPreloaded = hasPopulatedAssessments(props?.midTest);
  const { examination, isLoading: examLoading } = useExamination(
    examPreloaded ? "" : subjectID!
  );
  const { midTest, isLoading: midLoading } = useMidTest(
    midPreloaded ? "" : subjectID!
  );
  const { studentInfo } = useStudentInfo();
  const { schoolAnnouncement } = useSchoolAnnouncement(studentInfo?.schoolIDs);

  const currentTerm =
    classInfo?.presentTerm || schoolAnnouncement?.presentTerm;
  const currentSession = schoolAnnouncement?.presentSession;

  const findActiveAssessment = (
    primary: any,
    fallbackList: any,
    activeKey: "startExam" | "startMidTest"
  ) => {
    const candidates = [
      primary?.exam,
      primary,
      ...(Array.isArray(fallbackList) ? fallbackList : [fallbackList]),
    ].filter((item) => isAssessmentRecord(item));
    return candidates.find(
      (item) =>
        item[activeKey] === true &&
        matchesCurrentAssessmentPeriod(item, currentTerm, currentSession)
    );
  };

  const activeMidTest = findActiveAssessment(
    midTest,
    props?.midTest,
    "startMidTest"
  );
  const activeExam = findActiveAssessment(
    examination,
    props?.examination,
    "startExam"
  );

  const midMatch = Boolean(activeMidTest);
  const examMatch = Boolean(activeExam);

  const isCheckingAssessments = Boolean(
    subjectID &&
      ((examLoading && !examination && !props?.examination?.length) ||
        (midLoading && !midTest && !props?.midTest?.length))
  );

  const activeMidTestID =
    activeMidTest?._id ||
    midTest?._id ||
    props?.midTest?.[props?.midTest?.length - 1]?._id ||
    props?.midTest?.[props?.midTest?.length - 1];

  const activeExamID =
    activeExam?._id ||
    examination?.exam?._id ||
    examination?._id ||
    props?.examination?.[props?.examination?.length - 1]?._id ||
    props?.examination?.[props?.examination?.length - 1];

  return (
    <div className="text-blue-950 rounded-mlg mt-1 px-0 border-t font-medium py-2 text-[17px] flex items-center gap-2">
      {midMatch && (
        <Link
          to={`/mid-test/details/${props?._id}/${activeMidTestID}`}
          className="text-white bg-orange-500 rounded-md px-4 py-2 text-[13px] cursor-pointer hover:bg-orange-600 transition-colors"
        >
          Start Mid Test
        </Link>
      )}

      {examMatch && (
        <Link
          to={`/examination/details/${activeExamID}`}
          className="text-white bg-purple-600 rounded-md px-4 py-2 text-[13px] cursor-pointer hover:bg-purple-700 transition-colors"
        >
          Start Examination
        </Link>
      )}

      {!examMatch && !midMatch && isCheckingAssessments && (
        <div className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-4 py-2 text-[13px] text-blue-950">
          <FaSpinner size={12} className="animate-spin" />
          <span>Checking availability...</span>
        </div>
      )}

      {!examMatch && !midMatch && !isCheckingAssessments && (
        <div className="text-white bg-red-500 rounded-md px-4 py-2 text-[13px] cursor-pointer">
          No Mid-Test/Examination Available yet
        </div>
      )}
    </div>
  );
};

const StaffDetail: FC<iProps & { loading?: boolean }> = ({
  props,
  loading,
}: any) => {
  const { teacherInfo } = useTeacherInfo();

  return (
    <div className="flex gap-2 mt-1 items-start  ">
      <img
        className="w-10 h-10 object-cover rounded-full"
        src={teacherInfo?.avatar ? teacherInfo?.avatar : pix}
      />
      <p>
        <p className="m-0 leading-tight text-[14px] font-bold">
          {props?.classTeacherName
            ? props?.classTeacherName
            : loading
            ? "Loading..."
            : "Hasn't been assigned"}
        </p>
        <p className="text-[12px] mt-2 flex items-center gap-1">
          <span className="font-bold text-[15px]">
            {teacherInfo?.staffRating}
          </span>{" "}
          <FaStar />
        </p>
      </p>
    </div>
  );
};

const MyClassRoomScreen = () => {
  const { studentInfo, isLoading: studentLoading } = useStudentInfo();

  const { oneClass, isLoading: classLoading } = useReadOneClassInfo(
    studentInfo?.presentClassID
  );
  const isBaseLoading = Boolean(
    (studentLoading && !studentInfo) ||
      (studentInfo?.presentClassID && classLoading && !oneClass)
  );

  return (
    <div className="text-blue-950">
      <LittleHeader name="My ClassRoom Details" />
      <div>
        Class:{" "}
        {studentInfo?.classesAssigned ||
          oneClass?.className ||
          (isBaseLoading ? "Loading..." : "")}
      </div>

      <div className="w-full text-blue-950 h-[90px] rounded-lg border flex justify-between overflow-hidden ">
        <div className="bg-blue-950 text-white w-[160px] md:w-[300px] px-4 py-2 rounded-lg ">
          <div>Total Number of Students</div>
          <div className="text-[35px] font-medium">
            {oneClass?.students ? (
              <>
                {oneClass.students.length}{" "}
                <span className="text-[20px]">Students</span>
              </>
            ) : isBaseLoading ? (
              <span className="inline-flex items-center gap-2 text-[16px] font-normal">
                <FaSpinner size={14} className="animate-spin" />
                Loading...
              </span>
            ) : (
              <>
                0 <span className="text-[20px]">Students</span>
              </>
            )}
          </div>
        </div>
        <div className=" px-4 py-1 rounded-lg text-center flex items-end flex-col">
          <div className="flex-1" />
          <div className="mr-0 ">Next Recommended action:</div>
          <p className="font-medium">Add Teacher to supervise this class</p>
        </div>
      </div>
      <div className="my-6 border-t" />
      <div className="mt-6 w-full min-h-[80px] pb-4 bg-slate-50 rounded-lg border pt-2 px-4 ">
        <div className=" px-3  opacity-100 rounded-md bg-orange-400 text-white mb-2 py-2 flex justify-between items-center ">
          <div className="flex gap-2 font-normal">
            <p className="text-[12px]">
              <p className="font-normal">First Term</p>
              <p className="font-bold">
                {typeof oneClass?.class1stFee === "number"
                  ? `₦${oneClass.class1stFee.toLocaleString()}`
                  : isBaseLoading
                  ? "..."
                  : "₦"}
              </p>
            </p>
            <p className="text-[12px]">
              <p className="font-normal">Second Term</p>
              <p className="font-bold">
                {typeof oneClass?.class2ndFee === "number"
                  ? `₦${oneClass.class2ndFee.toLocaleString()}`
                  : isBaseLoading
                  ? "..."
                  : "₦"}
              </p>
            </p>
            <p className="text-[12px]">
              <p className="font-normal">Third Term</p>
              <p className="font-bold">
                {typeof oneClass?.class3rdFee === "number"
                  ? `₦${oneClass.class3rdFee.toLocaleString()}`
                  : isBaseLoading
                  ? "..."
                  : "₦"}
              </p>
            </p>
          </div>
        </div>

        <p>Manage Class Teacher: </p>
        <p className="text-[13px] flex items-center font-bold">
          Class teacher is responsible for day to day activities of the class{" "}
          <span className="font-bold flex items-center gap-1"></span>
        </p>
        {/* + Assign class Teacher{ */}
        <div className="mt-8" />
        <div className="text-[12px]"> class Teacher Assigned</div>
        <StaffDetail props={oneClass} loading={isBaseLoading} />
      </div>
      <div className="my-6 border-t" />

      {/* SUbjects */}

      <div className="w-full min-h-[180px] pb-10 bg-slate-50 rounded-lg border py-2 px-4 ">
        <p>
          Class Subject for{" "}
          {oneClass?.className || (isBaseLoading ? "..." : "")}{" "}
        </p>
        <p className="text-[13px] font-bold">
          Below are all the subject this CLASS offers!
        </p>

        <ClassSubjectScreen
          props={oneClass?._id}
          classInfo={oneClass}
          parentLoading={Boolean(
            studentLoading || (studentInfo?.presentClassID && classLoading)
          )}
        />
      </div>

      {/* Top Students */}
      <div className="mt-6 w-full min-h-[100px] pb-10 bg-slate-50 rounded-lg border py-2 px-4 ">
        <p>Top Performing student </p>
        <p className="text-[13px]  flex items-center font-bold">
          Here is the list of the top 5 performing student:{" "}
        </p>
        <div className="flex gap-4 mt-5">
          <div className="flex justify-center w-full">
            <div className="flex flex-col items-center justify-center px-4 py-1 mt-3">
              <FaCheckDouble size={13} />
              <p className="mt-3 text-[12px] font-medium">
                No Student rated yet
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* viewing Students */}
      <div className="mt-6 w-full min-h-[100px] pb-10 bg-slate-50 rounded-lg border py-2 px-4 ">
        <div className="flex items-center w-full justify-between">
          <div>
            <p>Viewing Class TimeTable</p>
            <p className="text-[13px]  flex items-center font-bold">
              Here are all the students in this class:{" "}
            </p>
          </div>
        </div>
        <div className="flex gap-4 mt-5">
          {" "}
          <TimeTableScreen
            props={oneClass?._id}
            parentLoading={isBaseLoading}
          />{" "}
        </div>
      </div>

      {/* Attendance */}
    </div>
  );
};

export default MyClassRoomScreen;
