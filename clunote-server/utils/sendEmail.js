const { Resend } = require("resend");

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey || apiKey === "re_replace_me") {
    return null;
  }

  return new Resend(apiKey);
}

async function sendEmail(to, subject, html) {
  try {
    const resend = getResendClient();

    if (!resend) {
      console.log("Email skipped (RESEND_API_KEY not configured)", {
        to,
        subject,
        html,
      });
      return true;
    }

    const response = await resend.emails.send({
      from: "CluNote <onboarding@resend.dev>",  
      to: [to],
      subject,
      html
    });

    console.log("Email sent:", response);
    return true;
  } catch (error) {
    console.error("Email send error:", error);
    return false;
  }
}

module.exports = sendEmail;
