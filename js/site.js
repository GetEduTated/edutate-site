/* EduTate site behaviour: booking embed and message form.
   The two settings below are the only things to fill in before launch. */

// Google Calendar appointment schedule: paste the booking page link here.
// Empty = the page offers the message form only. Set = the calendar appears beside it.
const BOOKING_URL = "";

// Where the message form posts: a Google Apps Script web app in the EduTate Google account
// ("EduTate website message form") that emails each message to Jarrett.
// Empty = the form opens the visitor's email app with the message filled in.
const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbwHqjZxKPvAiEd5YtUgGgkDQXvE4xnGPMDGkDfXZRs7zQHyYTLGbqMcLMcuxTkxQimj/exec";

const CONTACT_EMAIL = "jarrett@edutate.org";

(function bookingEmbed() {
  const slot = document.getElementById("booking-embed");
  if (!slot || !BOOKING_URL) return;
  const frame = document.createElement("iframe");
  frame.src = BOOKING_URL;
  frame.title = "Book a 30-minute call with Jarrett Tate";
  frame.className = "booking-frame";
  frame.loading = "lazy";
  slot.replaceChildren(frame);
  slot.closest(".book-col").hidden = false;
})();

(function messageForm() {
  const form = document.getElementById("message-form");
  if (!form) return;
  const status = form.querySelector(".form-status");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (data.get("website")) return; // honeypot: bots fill this, people never see it

    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const school = (data.get("school") || "").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    if (!FORM_ENDPOINT) {
      const subject = "EduTate enquiry" + (school ? " from " + school : "");
      const body = message + "\n\n" + name + (school ? "\n" + school : "") + "\n" + email;
      window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.textContent = "Your email app should open with the message ready to send.";
      return;
    }

    status.textContent = "Sending…";
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        // Sent as plain text on purpose: Apps Script cannot answer the browser's pre-flight check for JSON.
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name, email, school, message }),
      });
      if (!response.ok) throw new Error("Request failed: " + response.status);
      form.reset();
      status.textContent = "Thanks. Your message is on its way to Jarrett.";
    } catch (error) {
      status.textContent = "That did not send. Please email " + CONTACT_EMAIL + " instead.";
    }
  });
})();
