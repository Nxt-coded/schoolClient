import { MdBook, MdDelete } from "react-icons/md";
import { FC, useCallback, useEffect, useState } from "react";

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
import { readClassInfo } from "../../api/studentAPI";
import LittleHeader from "../../../components/layout/LittleHeader";
import { Link } from "react-router-dom";
import { useStudentPerfomance } from "@/pagesForTeachers/hooks/useQuizHook";
import {
  hasPopulatedAssessments,
  matchesCurrentAssessmentPeriod,
} from "../../../lib/assessmentPeriod";

interface iProps {
  props?: string;
  onTestCountChange?: (count: number) => void;
  dept?: string;
}

// New component to check individual subject test status
const SubjectCard: FC<{ subject: any; dept?: string; classInfo?: any }> = ({
  subject,
  dept,
  classInfo,
}) => {
  const examPreloaded = hasPopulatedAssessments(subject?.examination);
  const midPreloaded = hasPopulatedAssessments(subject?.midTest);
  const { examination } = useExamination(examPreloaded ? "" : subject?._id);
  const { midTest } = useMidTest(midPreloaded ? "" : subject?._id);
  const { studentInfo } = useStudentInfo();
  const { schoolAnnouncement } = useSchoolAnnouncement(studentInfo?.schoolIDs);

  const normalize = (val: any) =>
    String(val || "")
      .trim()
      .toLowerCase();
  const currentTerm = normalize(
    classInfo?.presentTerm || schoolAnnouncement?.presentTerm
  );
  const currentSession = normalize(schoolAnnouncement?.presentSession);

  // Only render if at least one test is active
  const examDept = String(examination?.quiz?.instruction?.dept || "")
    .toLowerCase()
    .trim();
  const midDept = String(midTest?.quiz?.instruction?.dept || "")
    .toLowerCase()
    .trim();
  const normalizedFilter = String(dept || "")
    .toLowerCase()
    .trim();
  const matchesDept =
    !normalizedFilter ||
    examDept === normalizedFilter ||
    midDept === normalizedFilter;

  const resolveActive = (
    primary: any,
    fallback: any,
    activeKey: "startExam" | "startMidTest"
  ) => {
    const now = Date.now();
    const candidates = [
      primary?.exam,
      primary,
      ...(Array.isArray(fallback) ? fallback : [fallback]),
    ].filter((item) => item && typeof item === "object");
    return candidates.find((item) => {
      if (item[activeKey] !== true) return false;
      if (!matchesCurrentAssessmentPeriod(item, currentTerm, currentSession)) {
        return false;
      }
      if (item.opensAt && item.closesAt) {
        const opens = new Date(item.opensAt).getTime();
        const closes = new Date(item.closesAt).getTime();
        if (now < opens || now > closes) return false;
      }
      return true;
    });
  };

  const activeMidTest = resolveActive(
    midTest,
    subject?.midTest,
    "startMidTest"
  );
  const activeExam = resolveActive(
    examination,
    subject?.examination,
    "startExam"
  );

  // Use the resolved active exam/midTest's dept when filtering
  const resolvedExamDept = String(
    activeExam?.quiz?.instruction?.dept ||
      examination?.quiz?.instruction?.dept ||
      ""
  )
    .toLowerCase()
    .trim();
  const resolvedMidDept = String(
    activeMidTest?.quiz?.instruction?.dept ||
      midTest?.quiz?.instruction?.dept ||
      ""
  )
    .toLowerCase()
    .trim();

  const midMatch = Boolean(activeMidTest);
  const examMatch = Boolean(activeExam);

  const shouldDisplay =
    (midMatch || examMatch) &&
    (!normalizedFilter ||
      resolvedExamDept === normalizedFilter ||
      resolvedMidDept === normalizedFilter);
  const { performance } = useStudentPerfomance(studentInfo?._id);

  if (!shouldDisplay) return null;

  // Only mark done if the student completed THIS TERM + THIS ROUND's active exam/midTest
  const activeExamID = activeExam?._id?.toString?.();
  const activeMidTestID = activeMidTest?._id?.toString?.();
  const activeExamRound = String(activeExam?.currentRound || 1);
  const activeMidRound = String(activeMidTest?.currentRound || 1);

  const hasCompletedMidTest = Boolean(
    activeMidTestID &&
      performance?.performance?.some(
        (perf: any) =>
          perf?.quizDone &&
          perf?.quizID === activeMidTestID &&
          String(perf?.roundID || 1) === activeMidRound
      )
  );

  const hasCompletedExam = Boolean(
    activeExamID &&
      performance?.performance?.some(
        (perf: any) =>
          perf?.quizDone &&
          perf?.quizID === activeExamID &&
          String(perf?.roundID || 1) === activeExamRound
      )
  );

  // overall completed (only counts active test types)
  const hasCompletedTest = Boolean(
    (midTest?.startMidTest && hasCompletedMidTest) ||
      (examination?.startExam && hasCompletedExam)
  );

  return (
    <div className="bg-white border flex flex-col rounded-2xl pb-2 min-h-[200px] px-4 pt-4">
      {/* Start Mid Test / Start Examination buttons at the top */}
      <div className="text-blue-950 rounded-mlg mb-2 px-0 border-b font-medium pb-3 text-[17px] flex flex-wrap items-center gap-2">
        {midMatch &&
          (hasCompletedMidTest ? (
            <p className="text-[13px] text-green-600 border px-6 py-2 rounded-md border-green-400 bg-green-50 cursor-not-allowed">
              Test Done
            </p>
          ) : (
            <Link
              to={`/mid-test/details/${subject?._id}/${
                activeMidTest?._id ||
                midTest?._id ||
                subject?.midTest?.[subject?.midTest?.length - 1]?._id ||
                subject?.midTest?.[subject?.midTest?.length - 1]
              }`}
              className="text-white bg-orange-500 rounded-md px-4 py-2 text-[13px] cursor-pointer hover:bg-orange-600 transition-colors"
            >
              Start Mid Test
            </Link>
          ))}

        {examMatch &&
          (hasCompletedExam ? (
            <p className="text-[13px] text-green-600 border px-6 py-2 rounded-md border-green-400 bg-green-50 cursor-not-allowed">
              Examination Done
            </p>
          ) : (
            <Link
              to={`/examination/details/${
                activeExam?._id ||
                examination?._id ||
                subject?.examination?.[subject?.examination?.length - 1]?._id ||
                subject?.examination?.[subject?.examination?.length - 1]
              }`}
              className="text-white bg-purple-600 rounded-md px-4 py-2 text-[13px] cursor-pointer hover:bg-purple-700 transition-colors"
            >
              Start Examination
            </Link>
          ))}
      </div>
      <div className="mt-1 flex justify-between items-center font-bold">
        <p>{subject?.subjectTitle}</p>
        <div className="w-8 h-8 transition-all duration-300 rounded-full hover:bg-slate-50 cursor-pointer flex justify-center items-center">
          <MdBook className="hover:text-blue-900" />
        </div>
      </div>
      <div className="flex gap-2">
        <p className="text-[12px] bg-slate-100 rounded-sm py-2 pl-1 shadow-sm pr-4 mb-5">
          Class Subject
        </p>
        {/* {hasCompletedTest && (
          <p className="text-[12px] bg-green-100 text-green-700 rounded-sm py-2 px-3 shadow-sm flex items-center gap-1">
            <FaCheckDouble size={12} />
            Completed
          </p>
        )} */}
      </div>
      <div className="flex-1" />
      <p className="text-[13px] font-medium">
        Subject Teacher Name: <span></span>
      </p>
      <div className="flex mb-4 gap-2 flex-wrap">
        <div className="text-blue-950 rounded-mlg mt-1 px-0 border-t font-medium py-2 text-[17px]">
          {subject?.subjectTeacherName}
        </div>
      </div>
      {(examMatch || midMatch) && (
        <div className="flex gap-2 mb-2">
          {examMatch && activeExam && (
            <div className="text-[10px] bg-purple-50 text-purple-700 px-2 py-1 rounded border border-purple-100">
              Exam: {activeExam.term} {activeExam.session ? `(${activeExam.session})` : ""}
            </div>
          )}
          {midMatch && activeMidTest && (
            <div className="text-[10px] bg-orange-50 text-orange-700 px-2 py-1 rounded border border-orange-100">
              Mid: {activeMidTest.term} {activeMidTest.session ? `(${activeMidTest.session})` : ""}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Top-level component so parent state updates do not remount subject cards
const SubjectCardWithCounter: FC<{
  subject: any;
  dept?: string;
  classInfo?: any;
  onTestCountChange: (count: number) => void;
  onVisibilityChange: (subjectId: string, visible: boolean) => void;
  onSettledChange: (subjectId: string, settled: boolean) => void;
}> = ({
  subject,
  dept,
  classInfo,
  onTestCountChange,
  onVisibilityChange,
  onSettledChange,
}) => {
  const examPreloaded = hasPopulatedAssessments(subject?.examination);
  const midPreloaded = hasPopulatedAssessments(subject?.midTest);
  const { examination, isLoading: examLoading } = useExamination(
    examPreloaded ? "" : subject?._id
  );
  const { midTest, isLoading: midLoading } = useMidTest(
    midPreloaded ? "" : subject?._id
  );
  const { studentInfo } = useStudentInfo();
  const { schoolAnnouncement } = useSchoolAnnouncement(studentInfo?.schoolIDs);

  const subjectId = String(subject?._id || "");

  useEffect(() => {
    if (!subjectId) return;
    onSettledChange(subjectId, !examLoading && !midLoading);
  }, [subjectId, examLoading, midLoading, onSettledChange]);

  const normalize = (val: any) =>
    String(val || "")
      .trim()
      .toLowerCase();
  const currentTerm = normalize(
    classInfo?.presentTerm || schoolAnnouncement?.presentTerm
  );
  const currentSession = normalize(schoolAnnouncement?.presentSession);

  const examDept = String(examination?.quiz?.instruction?.dept || "")
    .toLowerCase()
    .trim();
  const midDept = String(midTest?.quiz?.instruction?.dept || "")
    .toLowerCase()
    .trim();
  const normalizedFilter = String(dept || "")
    .toLowerCase()
    .trim();

  const matchesDept =
    !normalizedFilter ||
    examDept === normalizedFilter ||
    midDept === normalizedFilter;

  const resolveActive = (
    primary: any,
    fallback: any,
    activeKey: "startExam" | "startMidTest"
  ) => {
    const now = Date.now();
    const candidates = [
      primary?.exam,
      primary,
      ...(Array.isArray(fallback) ? fallback : [fallback]),
    ].filter((item) => item && typeof item === "object");
    return candidates.find((item) => {
      if (item[activeKey] !== true) return false;
      if (!matchesCurrentAssessmentPeriod(item, currentTerm, currentSession)) {
        return false;
      }
      if (item.opensAt && item.closesAt) {
        const opens = new Date(item.opensAt).getTime();
        const closes = new Date(item.closesAt).getTime();
        if (now < opens || now > closes) return false;
      }
      return true;
    });
  };

  const activeMidTest = resolveActive(
    midTest,
    subject?.midTest,
    "startMidTest"
  );
  const activeExam = resolveActive(
    examination,
    subject?.examination,
    "startExam"
  );

  const midMatch = Boolean(activeMidTest);
  const examMatch = Boolean(activeExam);

  const resolvedExamDept = String(
    activeExam?.quiz?.instruction?.dept ||
      examination?.quiz?.instruction?.dept ||
      ""
  )
    .toLowerCase()
    .trim();
  const resolvedMidDept = String(
    activeMidTest?.quiz?.instruction?.dept ||
      midTest?.quiz?.instruction?.dept ||
      ""
  )
    .toLowerCase()
    .trim();
  const shouldDisplay =
    (midMatch || examMatch) &&
    (!normalizedFilter ||
      resolvedExamDept === normalizedFilter ||
      resolvedMidDept === normalizedFilter);

  const { performance } = useStudentPerfomance(studentInfo?._id);

  const activeExamID = activeExam?._id?.toString?.();
  const activeMidTestID = activeMidTest?._id?.toString?.();
  const activeExamRound = String(activeExam?.currentRound || 1);
  const activeMidRound = String(activeMidTest?.currentRound || 1);

  const hasCompletedMidTest = Boolean(
    activeMidTestID &&
      performance?.performance?.some(
        (perf: any) =>
          perf?.quizDone &&
          perf?.quizID === activeMidTestID &&
          String(perf?.roundID || 1) === activeMidRound
      )
  );

  const hasCompletedExam = Boolean(
    activeExamID &&
      performance?.performance?.some(
        (perf: any) =>
          perf?.quizDone &&
          perf?.quizID === activeExamID &&
          String(perf?.roundID || 1) === activeExamRound
      )
  );

  useEffect(() => {
    if (subjectId) {
      onVisibilityChange(subjectId, shouldDisplay);
    }
    return () => {
      if (subjectId) {
        onVisibilityChange(subjectId, false);
      }
    };
  }, [subjectId, shouldDisplay, onVisibilityChange]);

  useEffect(() => {
    if (shouldDisplay) {
      const midRemaining = midMatch && !hasCompletedMidTest ? 1 : 0;
      const examRemaining = examMatch && !hasCompletedExam ? 1 : 0;
      const testCount = midRemaining + examRemaining;

      onTestCountChange(testCount);
      return () => {
        onTestCountChange(-testCount);
      };
    }
  }, [
    shouldDisplay,
    midMatch,
    examMatch,
    hasCompletedMidTest,
    hasCompletedExam,
    onTestCountChange,
  ]);

  return <SubjectCard subject={subject} dept={dept} classInfo={classInfo} />;
};

const ClassSubjectScreen: FC<
  iProps & {
    classInfo?: any;
    parentLoading?: boolean;
    onLoadingStateChange?: (loading: boolean, settled: number, total: number) => void;
  }
> = ({
  props,
  onTestCountChange,
  dept,
  classInfo,
  parentLoading,
  onLoadingStateChange,
}) => {
  const { subjectData, isLoading: subjectLoading } = useClassSubject(props!);
  const [visibleSubjects, setVisibleSubjects] = useState<
    Record<string, boolean>
  >({});
  const [settledSubjects, setSettledSubjects] = useState<
    Record<string, boolean>
  >({});

  // Do not clear localStorage on mount to avoid wiping in-progress exams for users

  const subjectsList: any[] = subjectData?.classSubjects || [];
  const hasSubjects = subjectsList.length > 0;

  const handleSubjectSettled = useCallback(
    (subjectId: string, settled: boolean) => {
      if (!subjectId) return;
      setSettledSubjects((prev) => {
        if (prev[subjectId] === settled) return prev;
        return { ...prev, [subjectId]: settled };
      });
    },
    []
  );

  const handleSubjectVisibility = useCallback(
    (subjectId: string, visible: boolean) => {
      if (!subjectId) return;
      setVisibleSubjects((prev) => {
        if (Boolean(prev[subjectId]) === visible) return prev;
        return { ...prev, [subjectId]: visible };
      });
    },
    []
  );

  const visibleSubjectCount = hasSubjects
    ? subjectsList.filter((s: any) => visibleSubjects[String(s?._id)] === true)
        .length
    : 0;
  const settledCount = hasSubjects
    ? subjectsList.filter((s: any) => settledSubjects[String(s?._id)] === true)
        .length
    : 0;
  const allSubjectsSettled =
    !hasSubjects || settledCount === subjectsList.length;
  const isFetchingSubjects = Boolean(
    (parentLoading && !hasSubjects) ||
      (props && subjectLoading && !hasSubjects) ||
      (hasSubjects && visibleSubjectCount === 0 && !allSubjectsSettled)
  );

  useEffect(() => {
    onLoadingStateChange?.(
      isFetchingSubjects,
      settledCount,
      subjectsList.length
    );
  }, [
    isFetchingSubjects,
    settledCount,
    subjectsList.length,
    onLoadingStateChange,
  ]);

  useEffect(() => {
    setVisibleSubjects({});
    setSettledSubjects({});
  }, [subjectData]);

  const handleTestCountChange = useCallback(
    (count: number) => {
      if (onTestCountChange) {
        onTestCountChange(count);
      }
    },
    [onTestCountChange]
  );

  return (
    <div>
      {hasSubjects ? (
        <>
          <div className="mt-1 w-full gap-2 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {subjectsList.map((subject: any) => (
              <SubjectCardWithCounter
                key={subject?._id}
                subject={subject}
                dept={dept}
                classInfo={classInfo}
                onTestCountChange={handleTestCountChange}
                onVisibilityChange={handleSubjectVisibility}
                onSettledChange={handleSubjectSettled}
              />
            ))}
          </div>
          {!isFetchingSubjects && visibleSubjectCount === 0 && (
            <div className="flex flex-col items-center justify-center px-4 py-1 mt-3">
              <FaCheckDouble size={13} />
              <p className="mt-3 text-[12px] font-medium">
                No Test or Examination Available
              </p>
            </div>
          )}
          {isFetchingSubjects && visibleSubjectCount === 0 && (
            <div className="flex flex-col items-center justify-center px-4 py-8 mt-3 text-blue-950">
              <FaSpinner size={22} className="animate-spin" />
              <p className="mt-3 text-sm font-medium">
                Loading Tests &amp; Examinations...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Checking {settledCount} of {subjectsList.length} subjects...
              </p>
            </div>
          )}
        </>
      ) : isFetchingSubjects ? (
        <div className="flex flex-col items-center justify-center px-4 py-8 mt-3 text-blue-950">
          <FaSpinner size={22} className="animate-spin" />
          <p className="mt-3 text-sm font-medium">
            Loading classroom subjects...
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center px-4 py-1 mt-3">
          <FaCheckDouble size={13} />
          <p className="mt-3 text-[12px] font-medium">No Subject added yet</p>
        </div>
      )}
    </div>
  );
};

const MyClassRoomTestExamScreen = () => {
  const { studentInfo, isLoading: studentLoading } = useStudentInfo();
  const [classInfo, setClassInfo] = useState<any>();
  const [totalAvailableTests, setTotalAvailableTests] = useState(0);
  const { oneClass, isLoading: classLoading } = useReadOneClassInfo(
    studentInfo?.presentClassID
  );
  const [subjectsLoading, setSubjectsLoading] = useState<boolean>(false);

  const [dept, setDept] = useState<string>("");

  const handleLoadingStateChange = useCallback(
    (loading: boolean) => {
      setSubjectsLoading(loading);
    },
    []
  );

  const handleTotalCountChange = useCallback((count: number) => {
    setTotalAvailableTests((prev) => prev + count);
  }, []);

  const isBaseLoading = Boolean(
    (!studentInfo && studentLoading) ||
      (studentInfo?.presentClassID && !oneClass && classLoading)
  );
  const isPageLoading = isBaseLoading || subjectsLoading;

  return (
    <div className="text-blue-950">
      <LittleHeader name="My ClassRoom Details" />
      <div>
        Class:{" "}
        <span className="font-semibold italic">
          {oneClass?.className || (isBaseLoading ? "Loading..." : "")}
        </span>
      </div>

      <div className="w-full text-blue-950 h-[90px] rounded-lg border flex justify-between overflow-hidden">
        <div className="text-[15px] bg-blue-950 text-white w-[160px] md:w-[300px] px-4 py-2 rounded-lg">
          <div>Total Mid-Tests and Examinations</div>
          <div className="text-[35px] font-medium">
            {isPageLoading && totalAvailableTests === 0 ? (
              <span className="inline-flex items-center gap-2 text-[20px]">
                <FaSpinner className="animate-spin" /> Loading...
              </span>
            ) : (
              <>
                {totalAvailableTests}{" "}
                <span className="text-[20px]">Available</span>
              </>
            )}
          </div>
        </div>
        <div className="px-4 py-1 rounded-lg text-center flex items-end flex-col">
          <div className="flex-1" />
          <div className="mr-0">Next Recommended action:</div>
          <p className="font-medium">
            Complete available tests and examinations
          </p>
        </div>
      </div>
      <div className="my-6 border-t" />

      <div className="w-full min-h-[180px] pb-10 bg-slate-50 rounded-lg border py-2 px-4">
        <p>Class Subject for {oneClass?.className} for Test and Examination</p>
        <p className="text-[13px] font-bold mb-">
          Below are all the subject this CLASS That are now Available!
        </p>

        <div className="flex items-center gap-2 mb-5">
          <p
            className={`text-[12px] mt-5 
                          ${
                            dept === ""
                              ? "bg-blue-950 text-white"
                              : "bg-gray-200 text-black"
                          }
                          rounded-md px-4 py-1
                        cursor-pointer`}
            onClick={() => {
              setDept("");
            }}
          >
            Show All
          </p>
          <p
            className={`text-[12px] mt-5 
                          ${
                            dept === "Art"
                              ? "bg-blue-950 text-white"
                              : "bg-gray-200 text-black"
                          }
                          rounded-md px-4 py-1
                        cursor-pointer`}
            onClick={() => {
              setDept("Art");
            }}
          >
            Art
          </p>
          <p
            className={`text-[12px] mt-5 
                          ${
                            dept === "Commercial"
                              ? "bg-blue-950 text-white"
                              : "bg-gray-200 text-black"
                          }
                          rounded-md px-4 py-1
                        cursor-pointer`}
            onClick={() => {
              setDept("Commercial");
            }}
          >
            Commercial
          </p>
          <p
            className={`text-[12px] mt-5 
                          ${
                            dept === "Science"
                              ? "bg-blue-950 text-white"
                              : "bg-gray-200 text-black"
                          }
                          rounded-md px-4 py-1
                        cursor-pointer`}
            onClick={() => {
              setDept("Science");
            }}
          >
            Science
          </p>
        </div>

        <ClassSubjectScreen
          dept={dept}
          props={oneClass?._id}
          classInfo={oneClass}
          parentLoading={isBaseLoading}
          onLoadingStateChange={handleLoadingStateChange}
          onTestCountChange={handleTotalCountChange}
        />
      </div>
    </div>
  );
};

export default MyClassRoomTestExamScreen;
