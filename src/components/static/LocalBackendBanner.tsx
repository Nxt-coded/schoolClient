import React, { useEffect, useState } from "react";
import { URL as SCHOOL_API_URL } from "../../pages/api/schoolAPIs";
import { URL as STUDENT_API_URL } from "../../pagesForStudents/api/studentAPI";
import { URL as TEACHER_API_URL } from "../../pagesForTeachers/api/teachersAPI";
import { URL as TEACH_API_URL } from "../../pagesForStudents/api/teachAPI";

const POLL_INTERVAL_MS = 15000;
const REQUEST_TIMEOUT_MS = 2500;

export function isLocalhostOrigin(hostname?: string): boolean {
  const host =
    hostname ?? (typeof window !== "undefined" ? window.location.hostname : "");
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".localhost")
  );
}

function getLocalBackendOrigin(apiUrls: Array<string | undefined>): string | null {
  for (const apiUrl of apiUrls) {
    if (!apiUrl) continue;
    try {
      const parsed = new URL(apiUrl);
      if (isLocalhostOrigin(parsed.hostname)) {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed URL values
    }
  }
  return null;
}

interface LocalBackendBannerProps {
  className?: string;
}

const LocalBackendBanner: React.FC<LocalBackendBannerProps> = ({
  className = "",
}) => {
  const isLocalFrontend = isLocalhostOrigin();
  const localBackendOrigin = getLocalBackendOrigin([
    SCHOOL_API_URL,
    STUDENT_API_URL,
    TEACHER_API_URL,
    TEACH_API_URL,
  ]);
  const [isBackendRunning, setIsBackendRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isLocalFrontend || !localBackendOrigin) {
      setIsBackendRunning(false);
      return;
    }

    let isMounted = true;

    const checkBackend = async () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (isMounted) setIsBackendRunning(false);
        return;
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS
      );

      try {
        const res = await fetch(`${localBackendOrigin}/`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        if (isMounted) {
          setIsBackendRunning(res.ok);
        }
      } catch {
        if (isMounted) {
          setIsBackendRunning(false);
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    const handleOffline = () => {
      if (isMounted) setIsBackendRunning(false);
    };

    void checkBackend();
    const intervalId = window.setInterval(checkBackend, POLL_INTERVAL_MS);
    window.addEventListener("focus", checkBackend);
    window.addEventListener("online", checkBackend);
    window.addEventListener("offline", handleOffline);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", checkBackend);
      window.removeEventListener("online", checkBackend);
      window.removeEventListener("offline", handleOffline);
    };
  }, [isLocalFrontend, localBackendOrigin]);

  if (!isLocalFrontend || !localBackendOrigin || !isBackendRunning) {
    return null;
  }

  const parsedBackend = new URL(localBackendOrigin);
  const protocolPrefix = `${parsedBackend.protocol}//`;
  const hostLabel = parsedBackend.host;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/95 px-2.5 sm:px-3 py-1 text-[12px] font-medium text-red-800 shadow-md backdrop-blur-sm z-30 ${className}`.trim()}
      title={`Backend server is running on ${localBackendOrigin}`}
      role="status"
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
      </span>
      <span className="whitespace-nowrap">
        <span className="hidden md:inline font-bold text-red-500">
          Backend:{" "}
        </span>
        <span className="font-normal">
          <span className="hidden sm:inline text-red-500">{protocolPrefix}</span>
          {hostLabel}
        </span>
      </span>
    </div>
  );
};

export default LocalBackendBanner;
