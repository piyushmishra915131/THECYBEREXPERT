"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export default function ProblemIntake() {
  const [messageLink, setMessageLink] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessageLink(null);
    setStatus("");

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const issueType = String(formData.get("issueType") ?? "");
    const priority = String(formData.get("priority") ?? "");
    const contact = String(formData.get("contact") ?? "").trim();
    const problem = String(formData.get("problem") ?? "").trim();
    const screenshotValue = formData.get("screenshot");
    const screenshot = screenshotValue instanceof File && screenshotValue.size > 0 ? screenshotValue : null;

    if (screenshot && !["image/jpeg", "image/png", "image/webp"].includes(screenshot.type)) {
      setStatus("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (screenshot && screenshot.size > 5 * 1024 * 1024) {
      setStatus("The screenshot must be 5 MB or smaller.");
      return;
    }

    const message = [
      "Hello Piyush, I'd like help with a problem.",
      `Name: ${name}`,
      `Issue type: ${issueType}`,
      `Priority: ${priority}`,
      contact ? `Contact: ${contact}` : "",
      "",
      "Problem:",
      problem,
    ].filter((line) => line !== "").join("\n");

    const whatsappLink = `https://wa.me/918853882765?text=${encodeURIComponent(message)}`;

    if (screenshot && navigator.share && navigator.canShare?.({ files: [screenshot] })) {
      try {
        await navigator.share({
          title: "Problem request",
          text: message,
          files: [screenshot],
        });
        setStatus("Choose WhatsApp in the share menu to send your request and screenshot.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setStatus("Sharing was cancelled. You can still open WhatsApp and attach the screenshot manually.");
        } else {
          console.error("Could not share the problem screenshot.", error);
          setStatus("This browser could not share the screenshot. Attach it manually in WhatsApp.");
        }
      }
    } else if (screenshot) {
      setStatus("This browser cannot attach the screenshot automatically. Attach it manually in WhatsApp.");
    }

    setMessageLink(whatsappLink);
  }

  return (
    <div className="problem-desk" id="help">
      <h3>Problem Desk</h3>
      <form className="problem-intake-form" onSubmit={handleSubmit} onChange={() => { setMessageLink(null); setStatus(""); }}>
        <label className="problem-intake-field">
          YOUR NAME
          <input name="name" type="text" autoComplete="name" maxLength={80} required />
        </label>
        <label className="problem-intake-field">
          WHAT DO YOU NEED HELP WITH?
          <select name="issueType" defaultValue="" required>
            <option value="" disabled>Select a topic</option>
            <option>Website or app</option>
            <option>Computer or phone</option>
            <option>Data recovery</option>
            <option>Cybersecurity</option>
            <option>Other</option>
          </select>
        </label>
        <label className="problem-intake-field">
          PRIORITY
          <select name="priority" defaultValue="Normal" required>
            <option>Normal</option>
            <option>Urgent</option>
          </select>
        </label>
        <label className="problem-intake-field">
          YOUR CONTACT (OPTIONAL)
          <input name="contact" type="text" maxLength={120} />
        </label>
        <label className="problem-intake-field">
          DESCRIBE THE PROBLEM
          <textarea name="problem" rows={4} maxLength={1500} required />
        </label>
        <label className="problem-intake-field">
          SCREENSHOT (OPTIONAL, JPG/PNG/WEBP, MAX 5 MB)
          <input name="screenshot" type="file" accept="image/jpeg,image/png,image/webp" />
        </label>
        <p className="problem-intake-note">Screenshots are not stored on this website. Please don&apos;t share passwords, OTPs, or other sensitive information.</p>
        <button className="button button-primary problem-intake-submit" type="submit">
          Prepare WhatsApp message <span>↗</span>
        </button>
        {status && <p className="problem-intake-note" role="status">{status}</p>}
        {messageLink && (
          <a className="problem-intake-send" href={messageLink} target="_blank" rel="noreferrer">
            Open WhatsApp to review and send your request <span>↗</span>
          </a>
        )}
      </form>
    </div>
  );
}
