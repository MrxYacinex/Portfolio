import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Jumps to the #section in the URL, or to the top when a new page opens. */
export const useScrollToHash = () => {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash, key]);
};
