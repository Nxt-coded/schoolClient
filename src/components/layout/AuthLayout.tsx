import { Outlet } from "react-router-dom";
import LocalBackendBanner from "../static/LocalBackendBanner";

const AuthLayout = () => {
  return (
    <div className="min-h-screen w-full bg-white text-blue-950 flex flex-col justify-between">
      <LocalBackendBanner className="fixed top-3 left-4" />
      <div className="flex flex-1 items-center justify-center py-8 px-4">
        <Outlet />
      </div>

      <div className="flex flex-col items-center justify-center pb-5 px-4">
        <div className="w-full pb-3 flex flex-col items-center">
          <div className="border-b border-slate-200 w-[40%]" />
        </div>

        <div className="text-[13px] mt-2 text-slate-500">
          Built to support your school
        </div>
        <p className="font-medium text-[14px] mt-1 text-blue-950">
          Innovating Education, Just for you!
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
