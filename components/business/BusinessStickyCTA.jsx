import { usePageCopy } from "../../locales/pageCopy";
import { useEffect, useRef, useState } from "react";
import {
  Phone,
  Lock,
} from "lucide-react";

import SocialBrandIcon from "./contact/SocialBrandIcon";

export default function BusinessStickyCTA({
  biz,
  contactModel,
  isVisible,
  isLoggedIn,
}) {
  const { ui, lang, dir } = usePageCopy();

  const ctaRef = useRef(null);
  const [focusObstructed, setFocusObstructed] =
    useState(false);
  const [focusWithin, setFocusWithin] =
    useState(false);

  const shouldShow =
    (isVisible || focusWithin) && !focusObstructed;

  const canRenderCTA =
    Boolean(biz) &&
    (!isLoggedIn || Boolean(contactModel?.hasPrimaryCTA));

  // Keep the hidden CTA outside keyboard navigation
  // and the accessibility tree.
  // Native attribute avoids React-version-specific
  // inert prop serialization.
  const attachCTA = (node) => {
    ctaRef.current = node;

    if (node) {
      node.toggleAttribute("inert", !shouldShow);
    }
  };

  useEffect(() => {
    const node = ctaRef.current;

    if (node) {
      node.toggleAttribute("inert", !shouldShow);
    }
  }, [shouldShow, canRenderCTA]);

  useEffect(() => {
    const node = ctaRef.current;

    if (!node || !canRenderCTA) return;

    const root = document.documentElement;

    const previousPadding =
      root.style.getPropertyValue("scroll-padding-bottom");

    const previousPriority =
      root.style.getPropertyPriority("scroll-padding-bottom");

    const basePadding =
      parseFloat(
        window.getComputedStyle(root).scrollPaddingBottom
      ) || 0;

    let frame = 0;
    let paddingOwned = false;
    let appliedPadding = "";

    const restorePadding = () => {
      if (!paddingOwned) return;

      if (
        root.style.getPropertyValue("scroll-padding-bottom")
          === appliedPadding
      ) {
        if (previousPadding) {
          root.style.setProperty(
            "scroll-padding-bottom",
            previousPadding,
            previousPriority
          );
        } else {
          root.style.removeProperty("scroll-padding-bottom");
        }
      }

      paddingOwned = false;
      appliedPadding = "";
    };

    const measure = () => {
      const rendered =
        window.getComputedStyle(node).display !== "none";

      const height = rendered ? node.offsetHeight : 0;
      const active = document.activeElement;

      const inside =
        rendered && Boolean(active && node.contains(active));

      setFocusWithin(inside);

      let obstructed = false;

      if (
        rendered &&
        height > 0 &&
        isVisible &&
        active instanceof HTMLElement &&
        active !== document.body &&
        active !== root &&
        !inside
      ) {
        const rect = active.getBoundingClientRect();
        const viewportBottom = window.innerHeight;
        const ctaTop = viewportBottom - height;

        obstructed =
          rect.width > 0 &&
          rect.height > 0 &&
          rect.right > 0 &&
          rect.left < window.innerWidth &&
          rect.bottom > ctaTop &&
          rect.top < viewportBottom;
      }

      setFocusObstructed(obstructed);

      if (
        rendered &&
        height > 0 &&
        (isVisible || inside) &&
        !obstructed
      ) {
        const value =
          Math.max(basePadding, height + 12) + "px";

        if (
          root.style.getPropertyValue("scroll-padding-bottom")
            !== value
        ) {
          root.style.setProperty(
            "scroll-padding-bottom",
            value
          );

          appliedPadding = value;
          paddingOwned = true;
        }
      } else {
        restorePadding();
      }
    };

    const scheduleMeasure = () => {
      if (frame) window.cancelAnimationFrame(frame);

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    document.addEventListener("focusin", scheduleMeasure);
    document.addEventListener("focusout", scheduleMeasure);
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, {
      passive: true
    });

    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(scheduleMeasure)
        : null;

    observer?.observe(node);

    measure();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);

      document.removeEventListener(
        "focusin",
        scheduleMeasure
      );

      document.removeEventListener(
        "focusout",
        scheduleMeasure
      );

      window.removeEventListener(
        "resize",
        scheduleMeasure
      );

      window.removeEventListener(
        "scroll",
        scheduleMeasure
      );

      observer?.disconnect();
      restorePadding();
    };
  }, [isVisible, canRenderCTA, isLoggedIn]);

  if (!biz) {
    return null;
  }

  const {
    phone,
    whatsapp,
    hasPrimaryCTA,
  } = contactModel;

  if (!isLoggedIn) {
    return (
      <div
        data-cta data-ic-content="" lang={lang} dir={dir}
        ref={attachCTA}
        aria-hidden={!shouldShow ? true : undefined}
        className={`
          fixed bottom-0 left-0 right-0 z-[9999] md:hidden
          transition-all duration-300 motion-reduce:transition-none
          ${
            shouldShow
              ? "visible translate-y-0 opacity-100"
              : "invisible pointer-events-none translate-y-full opacity-0"
          }
        `}
      >
        <div className="px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-lg">
          <a
            href={`/auth/login?redirect=/business/${biz.slug}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 py-3 font-medium text-navy transition hover:bg-teal-400"
          >
            <Lock size={18} />
            {ui("Sign in to view contact details")}
          </a>
        </div>
      </div>
    );
  }

  if (!hasPrimaryCTA) {
    return null;
  }

  return (
    <div
      data-cta data-ic-content="" lang={lang} dir={dir}
        ref={attachCTA}
        aria-hidden={!shouldShow ? true : undefined}
      className={`
        fixed bottom-0 left-0 right-0 z-[9999] md:hidden
        transition-all duration-300 motion-reduce:transition-none
        ${
          shouldShow
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-full opacity-0"
        }
      `}
    >
      <div className="flex gap-3 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-lg">
        {phone.available && (
          <a
            href={phone.href}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-500 py-3 font-medium text-navy transition hover:bg-teal-400"
          >
            <Phone size={18} />
            {ui("Call")}
          </a>
        )}

        {whatsapp.available && (
          <a
            href={whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-500 py-3 font-medium text-navy transition hover:bg-teal-400"
          >
            <SocialBrandIcon
              platform="whatsapp"
              size={18}
            />
            {ui("WhatsApp")}
          </a>
        )}
      </div>
    </div>
  );
}
