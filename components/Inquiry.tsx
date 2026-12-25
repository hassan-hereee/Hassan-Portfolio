"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { email } from "@/lib/site";

export function Inquiry() {
  const [feedback, set] = useState("");
  return (
    <form
      className="inquiry"
      method="post"
      action={"mailto:" + email}
      encType="text/plain"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const read = (name: string) => String(fields.get(name) ?? "").trim();
        const name = read("name"),
          sender = read("email"),
          subject = read("subject"),
          message = read("message");
        if (![name, sender, subject, message].every(Boolean)) {
          set("Please complete all four fields.");
          return;
        }
        const body = message + "\n\n" + name + "\n" + sender;
        const draft =
          "mailto:" +
          email +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(body);
        window.location.href = draft;
        set(
          "Send the draft in your email app. If it didn’t open, copy the address and message manually.",
        );
      }}
    >
      <label>
        Your name
        <input name="name" autoComplete="name" required maxLength={90} />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={180}
          spellCheck={false}
        />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={120} />
      </label>
      <label>
        Message
        <textarea name="message" rows={5} required maxLength={1500} />
      </label>
      <p>Your email app will open with a draft for you to review and send.</p>
      <button className="cta">
        Open email app <ArrowUpRight size={18} />
      </button>
      <p role="status">{feedback}</p>
    </form>
  );
}
