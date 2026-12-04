import { DISCOVERY_URL } from "../content";
import Chars from "./Chars";
import { ArrowUpRight } from "./Icons";
import LensCard from "./LensCard";
import d from "./display.module.css";
import s from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={s.hero} id="top">
      <h1
        className={`${d.headline} ${s.headline}`}
        aria-label="Meet Path, the Founder"
        data-reveal="headline"
      >
        <span className={d.line} data-line aria-hidden="true">
          <Chars text="Meet " />
          <span className={d.serif}>
            <Chars text="Path" />
          </span>
        </span>
        <span className={`${d.line} ${d.indent}`} data-line aria-hidden="true">
          <Chars text="the Founder" />
        </span>
      </h1>

      <div className={s.lead} data-reveal="lead">
        <p className={d.body}>Founder of Behind the Business, born and raised in the Philippines.</p>
        <p className={d.body}>
          A company shaped by my work, my travels, and the people I’ve met along the way.
        </p>
      </div>

      <div className={s.demoRow}>
        <a className={s.demo} href={DISCOVERY_URL} target="_blank" rel="noreferrer" data-reveal="demo">
          <span className={s.demoPill}>
            <span className={d.body}>Book a Free Call</span>
          </span>
          <span className={s.demoCircle}>
            <ArrowUpRight className={s.arrow} />
          </span>
        </a>
      </div>

      <LensCard />

      <a
        className={s.discover}
        href="#/about-us"
        data-reveal="discover"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("clarity")?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        <span className={s.down}>↓</span>
        <span className={s.discoverText}>Discover more</span>
      </a>
    </section>
  );
}
