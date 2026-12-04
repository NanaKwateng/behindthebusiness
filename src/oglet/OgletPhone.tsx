import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { z } from "zod";
import { Character, Stars } from "./Crew";
import { CREW, STARS, heartAt, sweatAt, type Member } from "./cast";
import { clamp, lerp } from "./math";
import { SPRINGS, spring, step, type Spring } from "./spring";
import { sendContactEmail } from "../lib/resend";
import s from "./OgletPhone.module.css";

const BACK = CREW.filter((m) => m.layer === "back");
const FRONT = CREW.filter((m) => m.layer === "front");

const contactFormSchema = z.object({
  name: z.string().trim().max(120, "Name is too long").optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Please check this email address"),
  message: z
    .string()
    .trim()
    .min(5, "Please enter a brief message or topic")
    .max(2000, "Message is too long"),
});

export interface OgletPhoneProps {
  prefillTopic?: string;
  focusTrigger?: number;
}

interface EyeRig {
  x: number;
  y: number;
  r: number;
  white: SVGCircleElement;
  clip: SVGCircleElement;
  pupil: SVGCircleElement;
  lid: SVGRectElement;
  happy: SVGPathElement;
  brow: SVGPathElement;
  px: number;
  py: number;
  vx: number;
  vy: number;
}

interface Rig {
  m: Member;
  root: SVGGElement;
  face: SVGGElement;
  eyes: EyeRig[];
  mouth: SVGPathElement;
  sweat: SVGPathElement;
  blush: SVGPathElement;
  heart: SVGPathElement;
  tongue: SVGEllipseElement;
  sweatAt: [number, number];
  heartAt: [number, number];
  hop: Spring;
  lean: Spring;
  shake: Spring;
  sq: Spring;
  turnX: Spring;
  turnY: Spring;
}

interface PopupState {
  visible: boolean;
  kind: "success" | "error";
  title: string;
  detail: string;
}

const make = (conf: readonly [number, number]) => spring(conf[0], conf[1]);

export function OgletPhone({ prefillTopic = "", focusTrigger = 0 }: OgletPhoneProps) {
  const phoneRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [activeField, setActiveField] = useState<"name" | "email" | "message" | null>(null);
  const [emailErrorText, setEmailErrorText] = useState<string>("");
  const [popup, setPopup] = useState<PopupState | null>(null);

  useEffect(() => {
    if (prefillTopic) {
      setMessage(prefillTopic);
    }
  }, [prefillTopic]);

  useEffect(() => {
    if (focusTrigger > 0) {
      setActiveField("message");
      messageInputRef.current?.focus();
    }
  }, [focusTrigger]);

  const stateRef = useRef({
    name,
    email,
    message,
    status,
    activeField,
    mouse: [200, 480] as [number, number],
  });

  useEffect(() => {
    stateRef.current = {
      name,
      email,
      message,
      status,
      activeField,
      mouse: stateRef.current.mouse,
    };
  }, [name, email, message, status, activeField]);

  const isEmailCurrentlyValid = (value: string): boolean =>
    z.string().trim().email().safeParse(value).success;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;

    const parsed = contactFormSchema.safeParse({
      name,
      email,
      message,
    });

    if (!parsed.success) {
      const emailIssue = parsed.error.issues.find((issue) => issue.path[0] === "email");
      const firstIssue = parsed.error.issues[0];

      setEmailErrorText(emailIssue ? emailIssue.message : "");
      setStatus("error");
      setPopup({
        visible: true,
        kind: "error",
        title: "Message Not Sent",
        detail: firstIssue?.message ?? "Please check your inputs and try again.",
      });

      window.setTimeout(() => {
        setStatus((prev) => (prev === "error" ? "idle" : prev));
      }, 2400);
      return;
    }

    setEmailErrorText("");
    setStatus("loading");

    const res = await sendContactEmail({
      name: parsed.data.name ?? "",
      email: parsed.data.email,
      message: parsed.data.message,
    });

    const responseRecord = res as unknown as {
      ok?: boolean;
      sent?: boolean;
      message?: string;
    };
    const isActuallySent = Boolean(res.ok && responseRecord.sent === true);
    const responseMessage =
      typeof responseRecord.message === "string" && responseRecord.message.length > 0
        ? responseRecord.message
        : isActuallySent
          ? "Your message has been delivered to our inbox."
          : "Message could not be sent. Verify backend and RESEND_API_KEY.";

    if (isActuallySent) {
      setStatus("success");
      setPopup({
        visible: true,
        kind: "success",
        title: "Message Sent",
        detail: responseMessage,
      });
    } else {
      setStatus("error");
      setPopup({
        visible: true,
        kind: "error",
        title: "Sending Failed",
        detail: responseMessage,
      });

      window.setTimeout(() => {
        setStatus((prev) => (prev === "error" ? "idle" : prev));
      }, 2400);
    }
  };

  useLayoutEffect(() => {
    const root = phoneRef.current;
    if (!root) return;

    const one = <E extends Element>(part: string, scope: ParentNode = root): E => {
      const found = scope.querySelector<E>(`[data-part="${part}"]`);
      if (!found) {
        throw new Error(`Missing required part: ${part}`);
      }
      return found;
    };

    const all = <E extends Element>(part: string): E[] => [
      ...root.querySelectorAll<E>(`[data-part="${part}"]`),
    ];

    const stars = all<SVGGElement>("star");
    const rigs: Rig[] = CREW.map((m) => {
      const g = root.querySelector<SVGGElement>(`[data-member="${m.id}"]`);
      if (!g) {
        throw new Error(`Missing crew member element: ${m.id}`);
      }

      const eyes: EyeRig[] = [...g.querySelectorAll<SVGGElement>('[data-part="eye"]')].map(
        (eg, k) => {
          const eyeTuple = m.eyes[k] ?? m.eyes[0] ?? ([0, 0, 16] as const);
          return {
            x: eyeTuple[0],
            y: eyeTuple[1],
            r: eyeTuple[2],
            white: one<SVGCircleElement>("white", eg),
            clip: one<SVGCircleElement>("clip", eg),
            pupil: one<SVGCircleElement>("pupil", eg),
            lid: one<SVGRectElement>("lid", eg),
            happy: one<SVGPathElement>("happy", eg),
            brow: one<SVGPathElement>("brow", eg),
            px: 0,
            py: 0,
            vx: 0,
            vy: 0,
          };
        }
      );

      return {
        m,
        root: g,
        face: one<SVGGElement>("face", g),
        eyes,
        mouth: one<SVGPathElement>("mouth", g),
        sweat: one<SVGPathElement>("sweat", g),
        blush: one<SVGPathElement>("blush", g),
        heart: one<SVGPathElement>("heart", g),
        tongue: one<SVGEllipseElement>("tongue", g),
        sweatAt: sweatAt(m),
        heartAt: heartAt(m),
        hop: make(SPRINGS.hop),
        lean: make(SPRINGS.lean),
        shake: make(SPRINGS.shake),
        sq: make(SPRINGS.squash),
        turnX: make(SPRINGS.turn),
        turnY: make(SPRINGS.turn),
      };
    });

    const worry = make(SPRINGS.worry);
    const joy = make(SPRINGS.joy);
    const relief = make(SPRINGS.relief);

    let last: number | null = null;
    let hopTriggered = false;
    const look: [number, number] = [200, 420];
    let rafId = 0;

    const draw = (now: number) => {
      const T = now / 1000;
      const dt = last === null ? 1 / 60 : Math.min(0.05, T - last);
      last = T;

      const {
        email: curEmail,
        status: curStatus,
        activeField: curActive,
        mouse,
      } = stateRef.current;

      const valid = isEmailCurrentlyValid(curEmail);
      const isErr = curStatus === "error";
      const isDone = curStatus === "success";

      if (!isDone) {
        hopTriggered = false;
      }

      let targetGaze: [number, number] = mouse;
      if (curActive === "name") targetGaze = [180, 360];
      if (curActive === "email") targetGaze = [180, 440];
      if (curActive === "message") targetGaze = [180, 540];
      if (isDone) targetGaze = [200, 240];

      const lookX = look[0];
      const lookY = look[1];
      look[0] = lookX + (targetGaze[0] - lookX) * Math.min(1, dt * 7);
      look[1] = lookY + (targetGaze[1] - lookY) * Math.min(1, dt * 7);

      step(worry, isErr ? 1 : 0, dt);
      step(joy, isDone ? 1 : 0, dt);
      step(relief, valid && !isDone && !isErr ? 1 : 0, dt);

      const er = clamp(worry.x, 0, 1.2);
      const jy = clamp(joy.x, 0, 1.2);
      const okk = clamp(relief.x, 0, 1.2);

      if (isDone && !hopTriggered) {
        hopTriggered = true;
        rigs.forEach((c, ci) => {
          window.setTimeout(() => {
            c.hop.v -= 440;
            c.sq.v -= 12;
          }, ci * 80);
          window.setTimeout(() => {
            c.hop.v -= 360;
            c.sq.v -= 10;
          }, 600 + ci * 80);
        });
      }

      if (isErr) {
        rigs.forEach((c, ci) => {
          c.shake.v += (ci % 2 ? -1 : 1) * 22;
          c.sq.v -= 1.2;
        });
      }

      rigs.forEach((c, ci) => {
        const m = c.m;
        step(c.hop, 0, dt);
        step(c.shake, 0, dt);
        step(c.sq, 0, dt);

        const dx = look[0] - m.x;
        const dy = look[1] - m.y;
        step(c.lean, clamp(dx / 300, -1, 1) * 5, dt);

        const vy = c.hop.v;
        const stretch = clamp(-vy / 1800, -0.12, 0.14) + c.sq.x * 0.012;
        const sx = (1 - stretch * 0.6) * (1 + Math.sin(T * 2 + ci) * 0.012);
        const sy = (1 + stretch) * (1 - er * 0.04) * (1 + Math.sin(T * 2 + ci + 1) * 0.012);

        c.root.setAttribute(
          "transform",
          `translate(${m.x} ${m.y + c.hop.x * 0.06}) rotate(${
            m.rot + c.lean.x + c.shake.x * 0.06 + Math.sin(T * 1.1 + ci) * 1.2
          }) scale(${sx.toFixed(4)},${sy.toFixed(4)})`
        );

        const ang = (-m.rot * Math.PI) / 180;
        const rx0 = dx * Math.cos(ang) - dy * Math.sin(ang);
        const ry0 = dx * Math.sin(ang) + dy * Math.cos(ang);
        const dd = Math.hypot(rx0, ry0) || 1;
        step(c.turnX, (rx0 / dd) * 7, dt);
        step(c.turnY, (ry0 / dd) * 5, dt);
        c.face.setAttribute(
          "transform",
          `translate(${c.turnX.x.toFixed(2)} ${c.turnY.x.toFixed(2)})`
        );

        c.eyes.forEach((e, k) => {
          const ex = look[0] - (m.x + e.x);
          const ey = look[1] - (m.y + e.y);
          const rx = ex * Math.cos(ang) - ey * Math.sin(ang);
          const ry = ex * Math.sin(ang) + ey * Math.cos(ang);
          const d = Math.hypot(rx, ry) || 1;
          const reach = e.r * 0.42;
          const tx = (rx / d) * reach * Math.min(1, d / 70);
          const ty = (ry / d) * reach * Math.min(1, d / 70);

          e.vx += (140 * (tx - e.px) - 8.5 * e.vx) * dt;
          e.vy += (140 * (ty - e.py) - 8.5 * e.vy) * dt + c.hop.v * 0.0016;
          e.vx += c.shake.v * 0.0012;
          e.px += e.vx * dt;
          e.py += e.vy * dt;

          const pr = Math.hypot(e.px, e.py);
          if (pr > reach * 1.15) {
            e.px *= (reach * 1.15) / pr;
            e.py *= (reach * 1.15) / pr;
          }

          const pupR = e.r * (0.52 - 0.12 * er + 0.04 * okk);
          e.pupil.setAttribute("cx", e.px.toFixed(2));
          e.pupil.setAttribute("cy", e.py.toFixed(2));
          e.pupil.setAttribute("r", pupR.toFixed(2));

          const ph = (T + ci * 0.83) % 4.6;
          const bl = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0;
          const lidH = Math.max(bl, er * 0.3);
          e.lid.setAttribute("height", ((2 * e.r + 4) * lidH).toFixed(2));

          const hj = clamp(jy);
          [e.white, e.pupil, e.lid].forEach((z) =>
            z.setAttribute("opacity", (1 - hj).toFixed(3))
          );
          e.happy.setAttribute("opacity", hj.toFixed(3));

          const big = 1 + er * 0.1;
          e.white.setAttribute("r", String(e.r * big));
          e.clip.setAttribute("r", String(e.r * big + 1.5));
          const side = c.eyes.length === 1 ? 0 : k === 0 ? 1 : -1;
          e.brow.setAttribute("opacity", clamp(er).toFixed(3));
          e.brow.setAttribute(
            "transform",
            `translate(0 ${(-3 * er).toFixed(2)}) rotate(${(side * -18 * er).toFixed(2)})`
          );
        });

        const sw = (T * 0.9 + ci * 0.3) % 1;
        c.sweat.setAttribute(
          "transform",
          `translate(${c.sweatAt[0]} ${(c.sweatAt[1] + sw * 14).toFixed(1)})`
        );
        c.sweat.setAttribute("opacity", (clamp(er) * (1 - sw)).toFixed(3));
        c.blush.setAttribute("opacity", (clamp(jy) * 0.9).toFixed(3));

        const hf = (T * 0.7 + ci * 0.37) % 1;
        c.heart.setAttribute(
          "transform",
          `translate(${(c.heartAt[0] + Math.sin(hf * 6) * 3).toFixed(1)} ${
            (c.heartAt[1] - hf * 22).toFixed(1)
          }) scale(${(0.8 + 0.3 * hf).toFixed(2)})`
        );
        c.heart.setAttribute("opacity", (clamp(jy) * Math.sin(Math.PI * hf)).toFixed(3));

        const [mx, my, mw] = m.mouth;
        const sm =
          lerp(0.25, -0.85, clamp(er)) * (1 - Math.max(okk * 0.7, jy)) +
          Math.max(okk * 0.55, jy);
        const op = clamp(jy);
        const w = mw * (1 + 0.15 * jy - 0.15 * er);
        const cy1 = my + w * 0.85 * sm + op * w * 0.5;
        const cy2 = my + op * w * 0.25;

        c.mouth.setAttribute(
          "d",
          `M${(mx - w).toFixed(1)} ${my} Q${mx} ${cy1.toFixed(1)} ${(mx + w).toFixed(
            1
          )} ${my} Q${mx} ${cy2.toFixed(1)} ${(mx - w).toFixed(1)} ${my}Z`
        );
        c.mouth.setAttribute("fill", `rgba(21,18,28,${op.toFixed(3)})`);
        c.tongue.setAttribute("cx", String(mx));
        c.tongue.setAttribute("cy", (my + w * 0.6 * op).toFixed(1));
        c.tongue.setAttribute("opacity", (op * 0.9).toFixed(3));
        c.tongue.setAttribute("rx", (w * 0.45 * op).toFixed(2));
      });

      stars.forEach((g, i) => {
        const star = STARS[i];
        if (!star) return;
        const tw = 0.75 + 0.25 * Math.sin(T * 3 + i * 1.7);
        const b = 1 + jy * (0.6 + 0.4 * Math.sin(T * 9 + i));
        g.setAttribute(
          "transform",
          `translate(${star[0]} ${star[1]}) rotate(${T * 20 + i * 30}) scale(${tw * b})`
        );
      });

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!phoneRef.current) return;
    const rect = phoneRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 820;
    stateRef.current.mouse = [x, y];
  };

  const emailValid = isEmailCurrentlyValid(email);
  const messageLength = message.trim().length;
  const messageProgress = Math.min(100, Math.round((messageLength / 40) * 100));
  const isMessageGood = messageLength >= 15;
  const displayName = name.trim() || "there";

  return (
    <div className={s.wrapper}>
      <div ref={phoneRef} className={s.phone} onMouseMove={handleMouseMove}>
        <svg className={s.layer}>
          <Stars />
          {BACK.map((m) => (
            <Character key={m.id} member={m} />
          ))}
        </svg>

        <div className={s.time}>9:41</div>
        <div className={s.island} />
        <div className={s.status}>
          <svg width="18" height="11" fill="currentColor">
            <rect x="0" y="7" width="3" height="4" rx="1" />
            <rect x="5" y="5" width="3" height="6" rx="1" />
            <rect x="10" y="2.5" width="3" height="8.5" rx="1" />
            <rect x="15" y="0" width="3" height="11" rx="1" />
          </svg>
          <svg width="26" height="12">
            <rect
              x=".5"
              y=".5"
              width="22"
              height="11"
              rx="3.5"
              fill="none"
              stroke="currentColor"
              opacity=".4"
            />
            <rect x="2.5" y="2.5" width="16" height="7" rx="2" fill="currentColor" />
          </svg>
        </div>

        <div className={s.headingArea}>
          <h2 className={s.title}>
            {status === "success" ? `Sent, ${displayName}!` : "Send us a note"}
          </h2>
          <p className={s.subtitle}>
            {status === "success"
              ? "Verified delivery to our inbox"
              : status === "error"
                ? "Check the status pop-up below"
                : "They'll keep an eye on things"}
          </p>
        </div>

        <form className={s.form} onSubmit={handleSubmit} noValidate>
          <div className={s.fieldGroup}>
            <label className={s.label}>Your Name</label>
            <div className={`${s.field} ${activeField === "name" ? s.fieldFocus : ""}`}>
              <input
                type="text"
                className={s.input}
                placeholder="e.g. Mira Scott"
                value={name}
                onFocus={() => setActiveField("name")}
                onBlur={() => setActiveField(null)}
                onChange={(e) => setName(e.target.value)}
                disabled={status === "loading"}
              />
            </div>
          </div>

          <div className={s.fieldGroup}>
            <label className={s.label}>Email Address</label>
            <div
              className={`${s.field} ${activeField === "email" ? s.fieldFocus : ""} ${
                status === "error" && !emailValid ? s.fieldError : ""
              }`}
            >
              <input
                type="email"
                className={s.input}
                placeholder="mira@company.com"
                value={email}
                onFocus={() => setActiveField("email")}
                onBlur={() => setActiveField(null)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailErrorText) setEmailErrorText("");
                }}
                disabled={status === "loading"}
                required
              />
              {emailValid && <span className={s.check}>✓</span>}
            </div>
            {status === "error" && emailErrorText && (
              <span className={s.errorHint}>{emailErrorText}</span>
            )}
          </div>

          <div className={s.fieldGroup}>
            <label className={s.label}>Topic / Message</label>
            <div
              className={`${s.field} ${s.fieldArea} ${
                activeField === "message" ? s.fieldFocus : ""
              } ${status === "error" && message.trim().length < 5 ? s.fieldError : ""}`}
            >
              <textarea
                ref={messageInputRef}
                className={s.textarea}
                placeholder="Tell us about the tasks or support you need..."
                value={message}
                rows={3}
                onFocus={() => setActiveField("message")}
                onBlur={() => setActiveField(null)}
                onChange={(e) => setMessage(e.target.value)}
                disabled={status === "loading"}
                required
              />
            </div>
            <div className={s.meter}>
              <div
                className={s.meterBar}
                style={{
                  width: `${messageProgress}%`,
                  background: isMessageGood
                    ? "var(--ok, #22c55e)"
                    : "var(--weak, #f59e0b)",
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            className={`${s.button} ${status === "success" ? s.buttonSuccess : ""} ${
              status === "error" ? s.buttonError : ""
            }`}
            disabled={status === "loading"}
          >
            {status === "loading" ? (
              <>
                <span>Sending</span>
                <svg className={s.spinner} viewBox="0 0 20 20">
                  <circle className={s.spinnerTrack} cx="10" cy="10" r="8" />
                  <path className={s.spinnerArc} d="M10 2a8 8 0 0 1 8 8" />
                </svg>
              </>
            ) : status === "success" ? (
              <span>Sent ✓ · Send Another</span>
            ) : (
              <span>Send Message</span>
            )}
          </button>
        </form>

        {popup?.visible && (
          <div
            className={`${s.toastPopup} ${
              popup.kind === "success" ? s.toastSuccess : s.toastError
            }`}
            role="status"
          >
            <div className={s.toastIcon}>{popup.kind === "success" ? "✓" : "!"}</div>
            <div className={s.toastBody}>
              <strong className={s.toastTitle}>{popup.title}</strong>
              <p className={s.toastText}>{popup.detail}</p>
            </div>
            <button
              type="button"
              className={s.toastClose}
              aria-label="Dismiss message status"
              onClick={() => setPopup(null)}
            >
              ×
            </button>
          </div>
        )}

        <p className={s.footerNote}>
          We typically reply within <b>24 hours</b>.
        </p>

        <svg className={`${s.layer} ${s.front}`}>
          {FRONT.map((m) => (
            <Character key={m.id} member={m} />
          ))}
        </svg>
      </div>
    </div>
  );
}