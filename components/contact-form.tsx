"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

type FormState = "idle" | "sending" | "success" | "error";

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The message could not be sent.");
      form.reset();
      setState("success");
      setMessage("Your message has been sent. Thank you for reaching out.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="field"><label htmlFor="contact-name">Your name</label><input id="contact-name" name="name" autoComplete="name" placeholder="Name" minLength={2} maxLength={80} required /></div>
        <div className="field"><label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required /></div>
      </div>
      <div className="field"><label htmlFor="contact-subject">Subject</label><input id="contact-subject" name="subject" placeholder="What would you like to discuss?" maxLength={120} required /></div>
      <div className="field"><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" placeholder="Write your message..." minLength={10} maxLength={4000} required /></div>
      <div className="honeypot" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      {message && <p className={`form-status ${state}`} role={state === "error" ? "alert" : "status"} aria-live={state === "error" ? "assertive" : "polite"}>{message}</p>}
      <button className="button-primary form-submit" type="submit" disabled={state === "sending"}>
        {state === "sending" ? <><LoaderCircle size={15} className="animate-spin" /> Sending...</> : <>Send message <ArrowUpRight size={15} /> </>}
      </button>
      <p className="form-status">Your email address is used only to reply to this message.</p>
    </form>
  );
}
