import { useState } from "react";
import Button from "../../../components/reUse/Button";
import Input from "../../../components/reUse/Input";
import { FaGoogle } from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { useDispatch } from "react-redux";
import ClipLoader from "react-spinners/ClipLoader";
import toast, { Toaster } from "react-hot-toast";
import { displayUserStatus, loginState } from "../../../global/reduxState";
import {
  loginStudent,
  loginStudentToken,
} from "../../../pagesForStudents/api/studentAPI";
import logo from "../../../assets/mainLogo.png";
import PasswordInput from "../../../components/reUse/PasswordIput";

const StudentLogin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [state, setState] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [enrollmentID, setEnrollmentID] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);

  const [token, setToken] = useState<boolean>(false);
  const changeTokenDisplay = () => {
    setToken(!token);
  };

  const handleSubmit = () => {
    // e.preventDefault();
    setLoading(true);
    const val = { email: state?.trim(), password: password?.trim() };

    loginStudentToken(val)
      .then((res) => {
        if (res.status === 201) {
          dispatch(loginState(res));
          dispatch(displayUserStatus(res.user));
          toast.success("login successful");
          setLoading(false);

          setTimeout(() => {
            if (!loading) {
              sessionStorage.clear();
              navigate("/dashboard");
            }
          }, 2000);
        } else {
          setLoading(false);
          toast.error(`${res?.response?.data?.message}`);
        }
      })
      .then(() => { });
  };

  const handleSubmitToken = () => {
    // e.preventDefault();
    setLoading(true);
    const val = { token: enrollmentID?.trim() };

    loginStudentToken(val)
      .then((res) => {
        if (res.status === 201) {
          dispatch(loginState(res));
          dispatch(displayUserStatus(res.user));
          toast.success("login successful");
          setLoading(false);

          if (!loading) {
            sessionStorage.clear();
            navigate("/dashboard");
          }
        } else {
          if (res?.response?.data?.message === undefined || "undefined") {
            setLoading(false);
            toast.error("Wrong ID, Please check your EnrollmentID");
          } else {
            setLoading(false);
            toast.error(`${res?.response?.data?.message}`);
          }
        }
      })
      .then(() => { });
  };

  return (
    <div className="freshh w-full h-full flex flex-col justify-center items-center ">
      <Toaster position="top-center" reverseOrder={true} />
      <div className="mb-10 text-center flex items-center w-full flex-col">
        <Link to="/">
          <img
            className="mb-5 w-[180px] md:w-56 h-[80px] sm:h-28 object-contain"
            src={logo}
          />{" "}
        </Link>
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#048a55] text-white shadow-sm">
          <GraduationCap className="h-7 w-7" />
        </div>
        <div className="text-[26px] !text-blue-950 font-bold mb-2 text-[#0f172a]">
          Student Portal
        </div>
        <div className="text-[14px] text-slate-500 w-[80%] leading-tight">
          Sign in as Student or Parent to continue your experience.
        </div>
      </div>
      {/* / 
      <div className="flex justify-center w-full">
        <div className="flex w-[80%] md:w-[500px] ">
          <Button
            className="bg-black font-semibold py-4 ml-0 flex-1"
            name={"Login with Email/Password"}
            onClick={changeTokenDisplay}
          />
          <Button
            className="bg-blue-950 py-4 font-semibold mr-0 flex-1"
            name={"Login with EntrollmentID"}
            onClick={changeTokenDisplay}
          />
        </div>
      </div>*/}

      {token ? (
        <div
          className="rounded-2xl bg-white transition-all duration-300 min-h-[200px] w-full max-w-[480px] border-2 border-[#6ee7b7] shadow-sm p-6"
        // onSubmit={handleSubmit}
        >
          <Link
            to="/auth/login"
            className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#ccf5df] px-3.5 py-1.5 text-xs font-semibold text-[#065f46] hover:bg-[#b6efd0] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All portals
          </Link>
          <Input
            placeholder="Email"
            className="w-[97%]"
            type="email"
            required
            value={state}
            onChange={(e: any) => {
              setState(e.target.value);
            }}
          />
          <PasswordInput
            placeholder="Your Password"
            className="w-[97%]"
            show
            //   errorText="Password has to be passed"
            errorText={password && "Ensure your Password correct"}
            required
            value={password}
            onChange={(e: any) => {
              setPassword(e.target.value);
            }}
          />

          <div>
            <Button
              name={
                loading ? "Loading..." : "Student Login with Email/Password"
              }
              className="w-[97%] bg-neutral-950 text-white h-14 hover:bg-neutral-800 transition-all duration-300"
              type="submit"
              onClick={handleSubmit}
              icon={loading && <ClipLoader color="white" size={18} />}
            />

            <div className="text-[12px] ml-2 font-bold cursor-pointer">
              {/* Student and Student, Switch Login */}
            </div>
          </div>
        </div>
      ) : (
        <div
          className="rounded-2xl transition-all duration-300 bg-white min-h-[100px] w-full max-w-[480px] border-2 border-[#6ee7b7] shadow-sm p-6"
        // onSubmit={handleSubmit}
        >
          <Link
            to="/auth/login"
            className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#ccf5df] px-3.5 py-1.5 text-xs font-semibold text-[#065f46] hover:bg-[#b6efd0] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All portals
          </Link>
          <PasswordInput
            placeholder="EnrollmentID"
            className="w-[97%]"
            show
            //   errorText="Password has to be passed"
            errorText={enrollmentID && "Ensure EnrollmentID correct"}
            required
            value={enrollmentID}
            onChange={(e: any) => {
              setEnrollmentID(e.target.value);
            }}
          />

          <div>
            <Button
              name={
                loading
                  ? "Loading..."
                  : "Student/Parent Login with EnrollmentID"
              }
              className="w-[97%] bg-[#048a55] text-white h-14 rounded-xl hover:bg-[#047857] transition-all duration-300"
              type="submit"
              onClick={handleSubmitToken}
              icon={loading && <ClipLoader color="white" size={18} />}
              style={{ fontSize: "16px" }}
            />

            <div className="text-[12px] ml-2 font-bold cursor-pointer">
              {/* Teacher and Student, Switch Login */}
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 pb-[20px] text-[13px] w-[250px] sm:w-[350px] md:w-auto text-center">
        Don’t have an account with us?{" "}
        <span className="font-bold ml-2 text-blue-900">
          <Link to="/auth">Register here</Link>
        </span>
      </div>
    </div>
  );
};

export default StudentLogin;
