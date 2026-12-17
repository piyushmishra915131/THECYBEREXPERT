"use client";

import Script from "next/script";
import { useState, type FormEvent } from "react";

type CheckoutOrder = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: "INR";
};

type CheckoutPayment = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { email: string };
  theme: { color: string };
  handler: (payment: CheckoutPayment) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export default function ProjectPurchase({
  projectKey,
  title,
  pricePaise,
}: {
  projectKey: string;
  title: string;
  pricePaise: number;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [checkoutReady, setCheckoutReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [demoUrl, setDemoUrl] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const githubUsername = String(formData.get("githubUsername") ?? "").trim();
    const RazorpayCheckout = window.Razorpay;

    try {
      if (!checkoutReady || !RazorpayCheckout) {
        throw new Error("Secure checkout is still loading. Please try again in a moment.");
      }

      const orderResponse = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectKey, email, githubUsername }),
      });
      const orderBody: unknown = await orderResponse.json();
      if (
        !orderResponse.ok ||
        typeof orderBody !== "object" ||
        orderBody === null ||
        !("keyId" in orderBody) ||
        typeof orderBody.keyId !== "string" ||
        !("orderId" in orderBody) ||
        typeof orderBody.orderId !== "string" ||
        !("amount" in orderBody) ||
        typeof orderBody.amount !== "number" ||
        !("currency" in orderBody) ||
        orderBody.currency !== "INR"
      ) {
        const errorMessage = typeof orderBody === "object" && orderBody !== null && "error" in orderBody && typeof orderBody.error === "string"
          ? orderBody.error
          : "Could not start checkout.";
        throw new Error(errorMessage);
      }

      const order = orderBody as CheckoutOrder;
      const checkout = new RazorpayCheckout({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "THE CYBER EXPERT",
        description: `Access to ${title}`,
        order_id: order.orderId,
        prefill: { email },
        theme: { color: "#35dcff" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (payment) => {
          setMessage("Payment received. Verifying and arranging access…");
          try {
            const verifyResponse = await fetch("/api/store/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: payment.razorpay_order_id,
                paymentId: payment.razorpay_payment_id,
                signature: payment.razorpay_signature,
              }),
            });
            const verifyBody: unknown = await verifyResponse.json();
            if (
              !verifyResponse.ok ||
              typeof verifyBody !== "object" ||
              verifyBody === null ||
              !("paid" in verifyBody) ||
              verifyBody.paid !== true
            ) {
              const errorMessage = typeof verifyBody === "object" && verifyBody !== null && "error" in verifyBody && typeof verifyBody.error === "string"
                ? verifyBody.error
                : "Payment could not be verified.";
              throw new Error(errorMessage);
            }

            if ("demoUrl" in verifyBody && typeof verifyBody.demoUrl === "string") {
              setDemoUrl(verifyBody.demoUrl);
            }
            const inviteSent = "inviteSent" in verifyBody && verifyBody.inviteSent === true;
            setMessage(inviteSent
              ? "Payment verified. Accept the GitHub invitation sent to your account to access the private project."
              : "Payment verified, but the GitHub invitation could not be sent. Contact the site owner; do not pay again.");
          } catch (error) {
            console.error("Could not verify the project payment.", error);
            setMessage(error instanceof Error
              ? `${error.message} If money was deducted, contact the site owner and do not pay again.`
              : "Payment verification failed. If money was deducted, contact the site owner and do not pay again.");
          } finally {
            setBusy(false);
          }
        },
      });

      checkout.open();
      setMessage("Complete payment in the secure Razorpay window.");
    } catch (error) {
      console.error("Could not open project checkout.", error);
      setMessage(error instanceof Error ? error.message : "Could not open checkout.");
      setBusy(false);
    }
  }

  return (
    <div className="project-purchase">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setCheckoutReady(true)}
        onError={() => setMessage("Secure checkout could not load. Please try again later.")}
      />
      {!formOpen && !demoUrl && (
        <button className="project-buy-button" type="button" onClick={() => setFormOpen(true)}>
          Buy access
        </button>
      )}
      {formOpen && !demoUrl && (
        <form className="project-purchase-form" onSubmit={handleSubmit}>
          <label>
            Email for your receipt
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
          <label>
            GitHub username for the private repository invitation
            <input name="githubUsername" type="text" autoComplete="username" pattern="[A-Za-z0-9-]{1,39}" maxLength={39} required />
          </label>
          <p>After payment, GitHub will send an invitation. Accept it to access the private repository.</p>
          <button className="project-buy-button" type="submit" disabled={busy || !checkoutReady}>
            {busy ? "Please wait…" : checkoutReady ? `Pay ₹${(pricePaise / 100).toFixed(2)}` : "Loading secure checkout…"}
          </button>
          <button className="project-purchase-cancel" type="button" disabled={busy} onClick={() => { setFormOpen(false); setMessage(""); }}>
            Cancel
          </button>
        </form>
      )}
      {message && <p className="project-purchase-message" role="status">{message}</p>}
      {demoUrl && <a className="project-demo-unlock" href={demoUrl} target="_blank" rel="noreferrer">Open unlocked demo ↗</a>}
      <p className="project-purchase-privacy">Your email and GitHub username are used only to process the payment and grant project access.</p>
    </div>
  );
}
