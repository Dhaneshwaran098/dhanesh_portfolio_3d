"use client";

import { useEffect, useRef, useState } from "react";
import { pointerGlow } from "@/components/ui/pointerGlow";
import SectionHeader from "@/components/ui/SectionHeader";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

const CARD = "glow-card relative overflow-hidden rounded-2xl border border-line bg-surface p-6 hover:border-violet-400/40 sm:p-8";
const ROW = "flex min-h-14 items-center justify-between gap-6 py-3";
const FIELD =
  "w-full rounded-lg border border-line-strong bg-ink px-4 py-3 text-base text-white transition-colors placeholder:text-muted focus:border-violet-400";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  // The draft was handed to the visitor's email app. Whether it gets sent is not known here.
  const [draftOpened, setDraftOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      return; // Copying was blocked; the address stays on screen to select by hand
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const openEmailDraft = () => {
    const name = formState.name.trim();
    const subject = `Portfolio enquiry from ${name}`;
    const body = `${formState.message.trim()}\n\n${name}\n${formState.email.trim()}`.replace(/\r?\n/g, "\r\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openEmailDraft();
    setDraftOpened(true);
  };

  const reveal = `transition-all duration-700 ${revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`;

  return (
    <section ref={sectionRef} id="contact" className="relative z-10 scroll-mt-20 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader label="Contact" title="Get in touch" revealed={revealed}>
          Open to full-stack developer opportunities, software internships and technical collaborations.
        </SectionHeader>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className={`${reveal} delay-150`}>
            <div {...pointerGlow} className={CARD}>
              <h3 className="relative text-xl font-semibold text-white">Direct contact</h3>
              <p className="relative mt-2 text-base leading-relaxed text-muted">
                Email is the quickest way to reach me about Full Stack and Software Developer roles.
              </p>

              <dl className="relative mt-6 divide-y divide-line border-t border-line text-base">
                <div className={ROW}>
                  <dt className="text-muted">Email</dt>
                  <dd className="flex min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-2">
                    <a href={`mailto:${CONTACT_EMAIL}`} className="break-all text-white transition-colors hover:text-violet-300">
                      {CONTACT_EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="min-h-9 cursor-pointer rounded-md border border-line-strong px-3 text-sm text-body transition-colors hover:border-violet-400 hover:text-white"
                    >
                      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </dd>
                </div>
                <div className={ROW}>
                  <dt className="text-muted">GitHub</dt>
                  <dd>
                    <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-white transition-colors hover:text-violet-300">
                      {GITHUB_URL.replace("https://github.com/", "")}
                    </a>
                  </dd>
                </div>
                <div className={ROW}>
                  <dt className="text-muted">LinkedIn</dt>
                  <dd>
                    {LINKEDIN_URL ? (
                      <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-white transition-colors hover:text-violet-300">
                        View profile
                      </a>
                    ) : (
                      <span className="text-muted">Not added yet</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className={`${reveal} delay-300`}>
            <div {...pointerGlow} className={CARD}>
              {draftOpened ? (
                <div role="status" className="animate-fadeIn relative space-y-4 py-6">
                  <h3 className="text-xl font-semibold text-white">Finish in your email app</h3>
                  <p className="text-base leading-relaxed text-body">
                    Your message isn&apos;t sent yet. A draft should have opened in your email app; press send there to deliver it.
                  </p>
                  <p className="text-base leading-relaxed text-body">
                    Nothing opened? Email <span className="select-all text-gold-300">{CONTACT_EMAIL}</span> directly.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2 text-base">
                    <button
                      type="button"
                      onClick={openEmailDraft}
                      className="min-h-11 cursor-pointer rounded-lg bg-gold-400 px-5 font-semibold text-ink transition-colors hover:bg-gold-200"
                    >
                      Open draft again
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftOpened(false)}
                      className="min-h-11 cursor-pointer rounded-lg border border-line-strong px-5 text-white transition-colors hover:border-violet-400"
                    >
                      Edit message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="relative space-y-5">
                  <h3 className="text-xl font-semibold text-white">Write a message</h3>
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-body">Your name</label>
                    <input
                      id="name"
                      required
                      maxLength={100}
                      type="text"
                      autoComplete="name"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-body">Your email</label>
                    <input
                      id="email"
                      required
                      type="email"
                      autoComplete="email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="you@example.com"
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="mb-2 block text-sm font-medium text-body">Message</label>
                    <textarea
                      id="message"
                      required
                      // Email apps drop or cut very long drafts
                      maxLength={1500}
                      rows={4}
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      placeholder="Describe your project, internship opportunity or question"
                      className={`${FIELD} resize-none`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="min-h-12 w-full cursor-pointer rounded-lg bg-gold-400 px-6 text-base font-semibold text-ink transition-colors hover:bg-gold-200"
                  >
                    Continue in email app
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
