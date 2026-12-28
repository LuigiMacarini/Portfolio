"use client";

import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/layout/Section";
import { SOCIALS, RESUME_EMAIL } from "@/lib/socials";
import type { Dictionary } from "@/app/[locale]/dictionaries";

const MESSAGE_LIMIT = 500;

type Status = "idle" | "sending" | "success" | "fallback" | "error";

export function Contact({ dict }: { dict: Dictionary["contact"] }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [fallbackHref, setFallbackHref] = useState("");
  const activeSocials = SOCIALS.filter((social) => social.href);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const company = String(formData.get("company") ?? "");
    const messageValue = String(formData.get("message") ?? "");
    const website = String(formData.get("website") ?? "");

    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, message: messageValue, website }),
      });

      if (!response.ok) throw new Error("request failed");

      const data = (await response.json()) as { ok: boolean; delivered?: boolean };

      if (data.delivered) {
        setStatus("success");
        form.reset();
        setMessage("");
        return;
      }

      const subject = encodeURIComponent(`Portfolio contact: ${name}`);
      const bodyLines = [company ? `Company: ${company}` : null, `Email: ${email}`, "", messageValue]
        .filter((line): line is string => line !== null)
        .join("\n");
      setFallbackHref(
        `mailto:${RESUME_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyLines)}`
      );
      setStatus("fallback");
    } catch {
      setStatus("error");
    }
  }

  return (
    <Section id="contact" tone="ink">
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionHeading eyebrow={dict.eyebrow} heading={dict.heading} muted />
          </Reveal>
          <Reveal delay={80}>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-paper/70">{dict.body}</p>
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-12">
              <p className="font-mono text-[10px] uppercase tracking-wider text-paper/40">
                {dict.altHeading}
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {activeSocials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target={social.href.startsWith("http") ? "_blank" : undefined}
                      rel={social.href.startsWith("http") ? "noreferrer noopener" : undefined}
                      className="inline-flex items-center gap-2 font-display text-lg uppercase tracking-tight transition-colors hover:text-signal"
                    >
                      {social.label} <span aria-hidden>↗</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={`mailto:${RESUME_EMAIL}`}
                    className="inline-flex items-center gap-2 font-display text-lg uppercase tracking-tight transition-colors hover:text-signal"
                  >
                    {RESUME_EMAIL} <span aria-hidden>↗</span>
                  </a>
                </li>
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100} className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="border border-paper/15">
            {/* Trap for bots: hidden from people and from screen readers. */}
            <div className="hidden" aria-hidden>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="grid grid-cols-1 divide-y divide-paper/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <Field label={dict.form.name} name="name" autoComplete="name" maxLength={100} required />
              <Field label={dict.form.email} name="email" type="email" autoComplete="email" maxLength={200} required />
            </div>
            <div className="border-t border-paper/15">
              <Field label={dict.form.company} name="company" autoComplete="organization" maxLength={150} />
            </div>
            <div className="border-t border-paper/15 p-5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="message"
                  className="font-mono text-[10px] uppercase tracking-wider text-paper/40"
                >
                  {dict.form.message}
                </label>
                <span className="font-mono text-[10px] text-paper/40">
                  {message.length}/{MESSAGE_LIMIT}
                </span>
              </div>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                maxLength={MESSAGE_LIMIT}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="mt-2 w-full resize-none bg-transparent font-sans text-sm text-paper outline-none transition-colors focus:bg-paper/5 placeholder:text-paper/30"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 p-5">
              <Button type="submit" variant="signal" disabled={status === "sending"}>
                {status === "sending" ? dict.form.sending : dict.form.submit}
              </Button>
              {status === "success" && (
                <p className="font-mono text-xs uppercase tracking-wide text-signal">
                  {dict.form.success}
                </p>
              )}
              {status === "fallback" && (
                <a
                  href={fallbackHref}
                  className="font-mono text-xs uppercase tracking-wide text-signal underline underline-offset-4"
                >
                  {dict.form.fallback} ↗
                </a>
              )}
              {status === "error" && (
                <p className="font-mono text-xs uppercase tracking-wide text-danger">
                  {dict.form.error}
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  maxLength,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  maxLength?: number;
}) {
  return (
    <div className="p-5">
      <label htmlFor={name} className="font-mono text-[10px] uppercase tracking-wider text-paper/40">
        {label}
        {required && <span className="text-signal"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        maxLength={maxLength}
        className="mt-2 w-full bg-transparent font-sans text-sm text-paper outline-none transition-colors focus:bg-paper/5 placeholder:text-paper/30"
      />
    </div>
  );
}
