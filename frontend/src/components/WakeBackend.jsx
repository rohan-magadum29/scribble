"use client";

import { useEffect, useState } from "react";

const WakeBackend = ({ children }) => {
  const [serverOn, setServerOn] = useState(null);

  useEffect(() => {
    let timeout;
    let cancelled = false;

    const isServerOn = sessionStorage.getItem("serverOn") === "true";

    setServerOn(isServerOn);

    if (isServerOn) return;

    const wakeBackend = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SOCKET_URL}/health`
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data.status !== "ok") {
          throw new Error("Backend not ready");
        }

        if (cancelled) return;

        sessionStorage.setItem("serverOn", "true");
        setServerOn(true);
      } catch (error) {
        if (cancelled) return;

        console.error(error);

        timeout = setTimeout(wakeBackend, 60000);
      }
    };

    wakeBackend();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="flex items-center justify-center w-full h-full">
      {serverOn ? (
        children
      ) : (
        <span className="text-2xl animate-pulse">
          Initialising Backend
        </span>
      )}
    </div>
  );
};

export default WakeBackend;