import type { ReactNode } from "react";
import SiteNav from "./SiteNav";
import Footer from "./Footer";
import Cursor from "./Cursor";
import { b } from "./blocks";

/** Frame for the inner portale pages: white nav, content, footer, cursor. */
export default function Shell({ active, children }: { active: string; children: ReactNode }) {
  return (
    <div className="theme-portale">
      <SiteNav theme="white" active={active} />
      <main className={b.page}>{children}</main>
      <Footer />
      <Cursor />
    </div>
  );
}
