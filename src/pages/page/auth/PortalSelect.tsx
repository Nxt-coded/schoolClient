import { Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, BookOpen, ChevronRight } from "lucide-react";
import logo from "../../../assets/mainLogo.png";

const portals = [
  {
    title: "Student",
    subtitle: "Courses, assignments &...",
    to: "/auth/student-login",
    icon: GraduationCap,
    cardClass:
      "border-[#6ee7b7] bg-[#e6fdf0] hover:border-[#34d399]",
    iconBoxClass: "bg-[#048a55]",
    subtitleClass: "text-[#047857]",
    pillClass: "bg-[#ccf5df] text-[#065f46] group-hover:bg-[#b6efd0]",
  },
  {
    title: "Admin",
    subtitle: "System & user management",
    to: "/auth/admin-login",
    icon: ShieldCheck,
    cardClass:
      "border-[#fda4af] bg-[#fff0f2] hover:border-[#fb7185]",
    iconBoxClass: "bg-[#dc143c]",
    subtitleClass: "text-[#be123c]",
    pillClass: "bg-[#fde2e6] text-[#9f1239] group-hover:bg-[#fbd0d7]",
  },
  {
    title: "Teacher",
    subtitle: "Classes, grading & attendance",
    to: "/auth/switch-login",
    icon: BookOpen,
    cardClass:
      "border-[#93c5fd] bg-[#eff6ff] hover:border-[#60a5fa]",
    iconBoxClass: "bg-[#1d5bd6]",
    subtitleClass: "text-[#1d4ed8]",
    pillClass: "bg-[#dbeafe] text-[#1e40af] group-hover:bg-[#c7dffe]",
  },
];

const PortalSelect = () => {
  return (
    <div className="w-full flex flex-col items-center justify-center px-4 py-6">
      <Link to="/" className="mb-4">
        <img
          src={logo}
          alt="School logo"
          className="w-40 h-16 object-contain"
        />
      </Link>

      <h1 className="text-3xl sm:text-4xl font-bold text-blue-950 tracking-tight text-center">
        Welcome Back
      </h1>
      <p className="mt-2 mb-8 text-sm sm:text-base text-slate-500 text-center">
        Select your portal to continue
      </p>

      <div className="grid w-full max-w-[780px] grid-cols-1 gap-5 sm:grid-cols-3">
        {portals.map((portal) => {
          const Icon = portal.icon;
          return (
            <Link
              key={portal.title}
              to={portal.to}
              className={`group flex flex-col items-center justify-between rounded-2xl border-2 p-6 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${portal.cardClass}`}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-sm ${portal.iconBoxClass}`}
                >
                  <Icon className="h-8 w-8" strokeWidth={2} />
                </div>
                <h2 className="text-lg !text-blue-950 font-bold text-[#0f172a]">
                  {portal.title}
                </h2>
                <p
                  className={`mt-1.5 text-sm leading-snug ${portal.subtitleClass}`}
                >
                  {portal.subtitle}
                </p>
              </div>

              <span
                className={`mt-6 inline-flex items-center gap-1 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${portal.pillClass}`}
              >
                Login
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 text-[13px] text-slate-600 text-center">
        Don’t have an account with us?{" "}
        <Link to="/auth" className="font-bold text-blue-900 hover:underline">
          Register here
        </Link>
      </div>
    </div>
  );
};

export default PortalSelect;
