// frontend/pages/_app.js
import "../styles/globals_v3.css";
import "../styles/admin.css";
import "../styles/localization.css";
import { LanguageProvider } from "../contexts/LanguageContext";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Analytics } from "@vercel/analytics/react";
import GA4 from "../components/Analytics/GA4";
import { AuthSessionProvider } from "../contexts/AuthSessionContext";
import apiClient from "../utils/apiClient";

import CookieConsent from "../components/CookieConsent";
import AutoLogout from "../components/AutoLogout";
import { useSessionReason } from "../hooks/useSessionReason";
import { useAuthSession } from "../hooks/useAuthSession";
import {
  isPublicSafePath,
  rememberLastSafePath,
} from "../utils/navigationHistory";


function AppContent({ Component, pageProps }) {
  const router = useRouter();

  const [hasAnalyticsConsent, setHasAnalyticsConsent] =
    useState(false);

  const [theme, setTheme] = useState("light");

  /* Analytics consent is sourced from the same first-party
     decision cookie used by CookieConsent. */
  useEffect(() => {
    if (typeof document === "undefined") return;

    const match = document.cookie.match(
      /(?:^|; )ic_cookie_banner_decided=([^;]+)/
    );

    setHasAnalyticsConsent(
      match?.[1] === "accepted"
    );
  }, []);

  const isAuthPage = router.pathname.startsWith("/auth");

  const { status } = useAuthSession();
  const isLoggedIn = status === "authenticated";

  /* 🎨 Load theme safely (client only) */
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedTheme = localStorage.getItem("iran_theme") || "light";
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } catch {}
  }, []);

  /* 🔄 Session keep-alive (interval-based only) */
  const { isSecurity, isInactive } = useSessionReason();

  useEffect(() => {
    if (!isLoggedIn) return;
    if (isSecurity || isInactive) return;
  
    const interval = setInterval(() => {
      apiClient.get("/auth/ping").catch(() => {});
    }, 60000);
  
    return () => clearInterval(interval);
  }, [isLoggedIn, isSecurity, isInactive]);



  /* 🎨 Toggle theme */
  function toggleTheme() {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("iran_theme", newTheme);
      } catch {}
      document.documentElement.setAttribute("data-theme", newTheme);
    }
  }

  useEffect(() => {
    function handleRouteChangeComplete(url) {
      /*
       * Only successful public routes are stored here.
       *
       * Admin routes are stored by AdminLayout only after
       * authorization succeeds.
       */
      if (isPublicSafePath(url)) {
        rememberLastSafePath(url);
      }
    }
  
    /*
     * Store the initial public page too.
     */
    if (
      router.isReady &&
      isPublicSafePath(router.asPath)
    ) {
      rememberLastSafePath(router.asPath);
    }
  
    router.events.on(
      "routeChangeComplete",
      handleRouteChangeComplete
    );
  
    return () => {
      router.events.off(
        "routeChangeComplete",
        handleRouteChangeComplete
      );
    };
  }, [
    router.isReady,
    router.asPath,
    router.events,
  ]);

  return (
    <>
      {hasAnalyticsConsent && (
        <GA4 measurementId={process.env.NEXT_PUBLIC_GA4_ID} />
      )}
    
      <CookieConsent
        onConsentChange={setHasAnalyticsConsent}
      />
    
      {!isAuthPage && <AutoLogout />}
    
      <Component
        {...pageProps}
        toggleTheme={toggleTheme}
        currentTheme={theme}
      />
      
      <Analytics />
    </>
  );
}

export default function App(props) {
  return (
    <AuthSessionProvider>
      <LanguageProvider>
        <AppContent {...props} />
      </LanguageProvider>
    </AuthSessionProvider>
  );
}

export function reportWebVitals(metric) {
  if (process.env.NODE_ENV !== "production") return;

  navigator.sendBeacon(
    "/api/vitals",
    JSON.stringify({
      id: metric.id,
      name: metric.name,
      value: metric.value,
      label: metric.label,
      route: window.location.pathname,
    })
  );
}
