import { useEffect, useState, type AnchorHTMLAttributes } from "react";

/*
 * Tiny hash router. The site is built as a single static file, so the routes
 * live in the hash: /#/about-us, /#/why-work-with-us, /#/investment, /#/contact-us.
 */
export function currentRoute(): string {
  const h = window.location.hash.replace(/^#/, "");
  if (!h.startsWith("/")) return "/";
  const path = h.split("?")[0].replace(/\/+$/, "") || "/";
  return path === "/home" ? "/" : path;
}

export function useRoute(): string {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const onChange = () => setRoute(currentRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string };

export function Link({ to, children, ...rest }: LinkProps) {
  return (
    <a href={`#${to}`} {...rest}>
      {children}
    </a>
  );
}

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
