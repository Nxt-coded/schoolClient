document.title = "class room Detail's Page";
import LittleHeader from "../../../components/layout/LittleHeader";
import Button from "../../../components/reUse/Button";
import { MdDelete, MdHistory } from "react-icons/md";
import { FC, useEffect, useState } from "react";
import { FaAddressBook } from "react-icons/fa";
import {
  useClassStudent,
  useExamination,
  useMidTest,
  useSchoolAnnouncement,
  useTeacherInfo,
} from "../../../pagesForTeachers/hooks/useTeacher";
import { readClassInfo } from "../../api/teachersAPI";
import TimeTableScreen from "./TimeTableScreen";
import { FaCheckDouble, FaStar } from "react-icons/fa6";
import pix from "../../../assets/pix.jpg";
import ReadingClassStudents from "./ReadingClassStudents";
import { Link, useParams } from "react-router-dom";
import { useReadOneClassInfo } from "../../../pagesForStudents/hooks/useStudentHook";
import { useClassSubjects } from "../../../pages/hook/useSchoolAuth";
import { usePDF } from "react-to-pdf";
import moment from "moment";
import GenerateAllResult from "../CardTemplate/GenerateAllStudentResult";
import {
  hasPopulatedAssessments,
  matchesCurrentAssessmentPeriod,
} from "../../../lib/assessmentPeriod";
import TableLoadingState from "../../../components/reUse/TableLoadingState";

interface iProps {
  props?: string;
}

interface SubjectAssessmentBadgesProps {
  subjectID: string;
  subject: any;
  presentTerm?: string;
  presentSession?: string;
}

interface AssessmentBadgeProps {
  label: string;
  uploaded: boolean;
  active: boolean;
  loading: boolean;
  error?: boolean;
}

const AssessmentBadge: FC<AssessmentBadgeProps> = ({
  label,
  uploaded,
  active,
  loading,
  error,
}) => {
  const unavailable = Boolean(error);
  const title = unavailable
    ? `${label} status is unavailable`
    : loading
      ? `Loading ${label.toLowerCase()} status`
      : `${label} ${uploaded ? "uploaded" : "not uploaded"} and ${
          active ? "active" : "inactive"
        } for students`;

  return (
    <div
      className={`flex h-[35px] items-center gap-2 rounded-sm border px-2 py-1 text-[10px] font-bold uppercase ${
        unavailable
          ? "border-amber-200 bg-amber-50 text-amber-700"
          : loading
            ? "border-slate-200 bg-slate-100 text-slate-500"
            : active
              ? "border-green-200 bg-green-100 text-green-700"
              : uploaded
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-slate-100 text-slate-600"
      }`}
      title={title}
      aria-live="polite"
    >
      <span>
        {label}:{" "}
        {unavailable
          ? "Unavailable"
          : loading
            ? "Loading"
            : uploaded
              ? "Uploaded"
              : "Not uploaded"}
      </span>
      <span aria-hidden="true">·</span>
      <span>
        Portal:{" "}
        {unavailable
          ? "Unavailable"
          : loading
            ? "Loading"
            : active
              ? "Active"
              : "Inactive"}
      </span>
    </div>
  );
};

const SubjectAssessmentBadges: FC<SubjectAssessmentBadgesProps> = ({
  subjectID,
  subject,
  presentTerm,
  presentSession,
}) => {
  const examPreloaded = hasPopulatedAssessments(subject?.examination);
  const midPreloaded = hasPopulatedAssessments(subject?.midTest);
  const {
    examination,
    isLoading: examinationLoading,
    error: examinationError,
  } = useExamination(examPreloaded ? "" : subjectID);
  const {
    midTest,
    isLoading: midTestLoading,
    error: midTestError,
  } = useMidTest(midPreloaded ? "" : subjectID);

  const hasExam =
    matchesCurrentAssessmentPeriod(
      subject?.examination,
      presentTerm,
      presentSession,
    ) ||
    matchesCurrentAssessmentPeriod(examination, presentTerm, presentSession);
  const hasMidTest =
    matchesCurrentAssessmentPeriod(
      subject?.midTest,
      presentTerm,
      presentSession,
    ) || matchesCurrentAssessmentPeriod(midTest, presentTerm, presentSession);
  const hasVisibleExam =
    (Array.isArray(subject?.examination) &&
      subject.examination.some(
        (assessment: any) =>
          assessment?.startExam === true &&
          matchesCurrentAssessmentPeriod(
            assessment,
            presentTerm,
            presentSession,
          ),
      )) ||
    (examination?.startExam === true &&
      matchesCurrentAssessmentPeriod(examination, presentTerm, presentSession));
  const hasVisibleMidTest =
    (Array.isArray(subject?.midTest) &&
      subject.midTest.some(
        (assessment: any) =>
          assessment?.startMidTest === true &&
          matchesCurrentAssessmentPeriod(
            assessment,
            presentTerm,
            presentSession,
          ),
      )) ||
    (midTest?.startMidTest === true &&
      matchesCurrentAssessmentPeriod(midTest, presentTerm, presentSession));

  return (
    <div className="flex flex-wrap gap-2">
      <AssessmentBadge
        label="Exam"
        uploaded={hasExam}
        active={hasVisibleExam}
        loading={examinationLoading}
        error={examinationError}
      />
      <AssessmentBadge
        label="Mid-test"
        uploaded={hasMidTest}
        active={hasVisibleMidTest}
        loading={midTestLoading}
        error={midTestError}
      />
    </div>
  );
};

const ClassSubjectScreen: FC<iProps & { classInfo?: any }> = ({
  props,
  classInfo,
}) => {
  const { teacherInfo } = useTeacherInfo();
  const { readSubject, isLoading: subjectsLoading } = useClassSubjects(
    props || ""
  );
  const { schoolAnnouncement } = useSchoolAnnouncement(teacherInfo?.schoolIDs);
  const currentTerm = classInfo?.presentTerm || schoolAnnouncement?.presentTerm;
  const currentSession = schoolAnnouncement?.presentSession;

  if (!props || subjectsLoading || readSubject === undefined) {
    return <TableLoadingState message="Loading class subjects..." />;
  }

  return (
    <div>
      {readSubject?.length > 0 ? (
        <div className="mt-1 w-full gap-2 grid grid-cols-1 lg:grid-cols-2  xl:grid-cols-3">
          {readSubject.map((props: any) => {
            return (
              <div
                key={props?._id}
                className="bg-white border flex flex-col rounded-2xl pb-2 min-h-[200px] px-4 pt-4"
              >
                <div className="mt-3 flex justify-between items-center font-bold">
                  <p>{props?.subjectTitle}</p>
                  <div className="w-8 h-8 transition-all duration-300 rounded-full hover:bg-slate-100 cursor-pointer flex justify-center items-center">
                    <Link to={`/final-exam-grade/${props?._id}`}>
                      <FaAddressBook className="hover:text-blue-900" />
                    </Link>
                  </div>
                </div>
                <div className="flex gap-2">
                  <p className="text-[12px] bg-slate-100 rounded-sm py-2 pl-1 shadow-sm pr-4 mb-5">
                    compulsory
                  </p>
                  <SubjectAssessmentBadges
                    subjectID={props?._id}
                    subject={props}
                    presentTerm={currentTerm}
                    presentSession={currentSession}
                  />
                </div>
                <div className="flex-1" />
                <p className="text-[13px] font-medium">
                  Subject Teacher Name: <span></span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  <div className="text-blue-950 rounded-mlg mt-1 px-0 border-t font-medium py-2 text-[17px] ">
                    {props?.subjectTeacherName}
                  </div>
                </div>
                <div className="flex mb-">
                  <Link to={`/subjects/${props?._id}`} className="font-medium">
                    <p className="bg-blue-950 hover:bg-blue-900 transition-all duration-300 rounded-md text-white text-[12px] px-6 py-2 cursor-pointer">
                      Goto CBT Area
                    </p>
                  </Link>
                </div>
              </div>
            );
          })}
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

const StaffDetail: FC<iProps> = ({ props }) => {
  const { teacherInfo } = useTeacherInfo();

  return (
    <div className="flex gap-2 mt-1 items-start  ">
      <img
        className="w-12 h-12 object-cover rounded-full"
        src={teacherInfo?.avatar ? teacherInfo?.avatar : pix}
      />
      <p>
        <p className="m-0 leading-tight text-[14px] font-bold">
          {teacherInfo?.staffName
            ? teacherInfo?.staffName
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
  const { teacherInfo, isLoading: teacherLoading } = useTeacherInfo();
  const [classInfo, setClassInfo] = useState<any>();
  const { classID } = useParams();
  const [state, setState] = useState<string>(classID || "");

  useEffect(() => {
    const assignedClasses = teacherInfo?.classesAssigned || [];
    const selectedClassIsAssigned = assignedClasses.some(
      (assignedClass: any) => assignedClass?.classID === state,
    );

    if (!selectedClassIsAssigned && assignedClasses.length > 0) {
      const requestedClassIsAssigned = assignedClasses.some(
        (assignedClass: any) => assignedClass?.classID === classID,
      );
      setState(
        requestedClassIsAssigned ? classID! : assignedClasses[0]?.classID || "",
      );
    }
  }, [teacherInfo?.classesAssigned, classID, state]);

  const { oneClass, isLoading: classLoading } = useReadOneClassInfo(state);

  // useEffect(() => {
  //   readClassInfo(oneClass?.className).then((res: any) => {
  //     setClassInfo(res?.data);
  //   });
  // }, []);
  const [myClassID, setMyCLassID] = useState<string>("");
  const [loadingState, setLoadingState] = useState<boolean>(false);

  const { toPDF, targetRef }: any = usePDF({
    filename: `-${moment(Date.now()).format("lll")}.pdf`,
  });

  useEffect(() => {}, [myClassID]);

  const { classStudents } = useClassStudent(oneClass?._id);

  if ((teacherLoading && !teacherInfo) || (state && classLoading && !oneClass)) {
    return (
      <div className="text-blue-950">
        <LittleHeader name="My ClassRoom Details" />
        <TableLoadingState message="Loading classroom details..." />
      </div>
    );
  }

  return (
    <div className="text-blue-950">
      <LittleHeader name="My ClassRoom Details" />
      <div>Class: {oneClass?.className}</div>

      <select
        className="select select-bordered  w-full max-w-xs mb-6 mt-2"
        value={state}
        onChange={(e: any) => {
          setState(e.target.value);
        }}
      >
        {teacherInfo?.classesAssigned?.length > 0 ? (
          teacherInfo?.classesAssigned?.map((el: any) => (
            <option key={el?.classID} value={el?.classID}>
              {el?.className}
            </option>
          ))
        ) : (
          <option value="No class Assigned yet" disabled>
            No class Assigned yet
          </option>
        )}
      </select>
      <br />
      <Link
        to={`/class-result-broad-sheet/${state}`}
        className="text-[12px] ml-2 bg-orange-500 text-white px-4 py-1 mb-10 rounded-[4px] cursor-pointer"
      >
        View class Broad sheet
      </Link>
      <div className="w-full text-blue-950 min-h-[90px] rounded-lg border flex justify-between overflow-hidden mt-2">
        <div className="bg-blue-950 text-white w-[160px] md:w-[300px] px-4 py-2 rounded-lg ">
          <div>Total Number of Students</div>
          <div className="text-[35px] font-medium">
            {oneClass?.students?.length}{" "}
            <span className="text-[20px]">Students</span>
          </div>
        </div>
        <div className=" px-4 py-1 rounded-lg text-end flex items-end flex-col">
          <div className="flex-1" />
          <div className="mr-0 text-[13px] font-medium leading-tight">
            View Result History:
          </div>
          <Link className="font-medium" to="result-history">
            <Button
              name="View"
              className="bg-orange-500 rounded-[5px] text-white m-0 text-[12px] py-2"
              icon={<MdHistory size={15} />}
            />
          </Link>
        </div>
      </div>
      <div className="my-6 border-t" />
      <div className="mt-6 w-full min-h-[80px] pb-4 bg-slate-50 rounded-lg border pt-2 px-4 ">
        <p>Manage Class Teacher: </p>
        <p className="text-[13px] flex items-center font-bold">
          Class teacher is responsible for day to day activities of the class{" "}
          <span className="font-bold flex items-center gap-1"></span>
        </p>
        {/* + Assign class Teacher{ */}
        <div className="mt-8" />
        <div className="text-[12px]"> class Teacher Assigned</div>
        <StaffDetail props={oneClass?._id} />
      </div>
      <div className="my-6 border-t" />

      {/* SUbjects */}

      <div className="w-full min-h-[180px] pb-10 bg-slate-50 rounded-lg border py-2 px-4 ">
        <p>Class Subject for {oneClass?.className} </p>
        <p className="text-[13px] font-bold">
          Below are all the subjects this CLASS offers!
        </p>

        <ClassSubjectScreen props={oneClass?._id} classInfo={oneClass} />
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
        <p>Viewing Students</p>
        <p className="text-[13px]  flex items-center font-bold">
          Here are all the students in this class:{" "}
        </p>
        <div className="flex gap-4 mt-5">
          <div className="overflow-x-auto">
            <ReadingClassStudents props={oneClass?._id} />
          </div>
        </div>
      </div>
      {/* <div className="my-4">view All Result for Printing</div>
      <button
        onClick={() => {
          setLoadingState(!loadingState);
        }}
        style={{
          padding: "8px 16px",
          color: "#fff",
          borderRadius: "4px",
          border: "none",
          cursor: "pointer",
        }}
        className="mb-5 bg-blue-950"
      >
        🖨️ {loadingState ? "Viewing Student" : "Print All Results"}
      </button> */}

      {loadingState && (
        <div ref={targetRef} style={{ height: "100%" }}>
          {classStudents?.students.map((student) => (
            <div key={student._id} className="result-card my-5">
              {/* <div>{student?.studentFirstName}</div> */}
              <GenerateAllResult student={student} />
            </div>
          ))}
        </div>
      )}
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
          <TimeTableScreen props={oneClass?._id} />{" "}
        </div>
      </div>

      {/* Attendance */}
    </div>
  );
};

export default MyClassRoomScreen;
