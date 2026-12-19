import { EMAIL, SITE_NAME } from "./site";

export interface Doc { title: string; updated?: boolean; intro?: string; sections: { h: string; p: string[] }[] }

export const DOCS: Record<string, Doc> = {
  about: {
    title: "About us",
    intro: `${SITE_NAME} is a free set of PDF and image tools that work right in your browser.`,
    sections: [
      { h: "Why we built it", p: ["Most online PDF tools ask you to upload your files to a server. We wanted something simpler and more private: pick a tool, drop in your file, and get the result without anything leaving your device."] },
      { h: "What you can do", p: ["Convert images to PDF, merge and split PDFs, compress, rotate, crop, add page numbers and watermarks, turn PDF pages into JPG images, and convert between PDF and Word (text only). We keep adding more tools."] },
      { h: "Free, with no sign-up", p: ["Every tool is free. There are no accounts, no limits on how many files you process, and no watermarks added by us."] },
    ],
  },
  privacy: {
    title: "Privacy policy", updated: true,
    sections: [
      { h: "Your files stay with you", p: [`When you use a tool on ${SITE_NAME}, your files are processed inside your own browser. They are not uploaded to our servers, not stored in a database and not shared with anyone. Closing or leaving the page releases the temporary data.`] },
      { h: "What we collect", p: ["We do not ask you to create an account and we do not collect your name, email or documents. We do not run advertising or tracking scripts.", "Our hosting provider may keep standard technical logs of visits (such as IP address, browser type and the pages requested) for security and reliability. We do not use these logs to identify you."] },
      { h: "If you email us", p: [`If you contact us at ${EMAIL}, we receive the information you choose to send, such as your email address and message. We use it only to reply to you.`] },
      { h: "Changes", p: ["We may update this policy from time to time. The date at the top shows the latest version."] },
      { h: "Contact", p: [`Questions about privacy? Write to ${EMAIL}.`] },
    ],
  },
  terms: {
    title: "Terms & conditions", updated: true,
    sections: [
      { h: "Using the service", p: [`By using ${SITE_NAME} you agree to these terms. The tools are provided free of charge for personal and commercial use.`] },
      { h: "Your content", p: ["You are responsible for the files you process and for having the right to use them. Do not use the service for anything unlawful. Because files are processed in your browser, we do not receive or review them."] },
      { h: "No warranty", p: ["The service is provided as is, without any guarantee that it will be error-free, always available, or that results will suit a particular purpose. Always keep a copy of your original files and check the result before relying on it."] },
      { h: "Limitation of liability", p: ["To the extent permitted by law, we are not liable for any loss or damage arising from your use of the service, including loss of data."] },
      { h: "Changes and contact", p: [`We may change these terms or the tools at any time. Questions? Write to ${EMAIL}.`] },
    ],
  },
  cookies: {
    title: "Cookies", updated: true,
    sections: [
      { h: "Our use of cookies", p: [`${SITE_NAME} does not set advertising or tracking cookies, and we do not show a cookie banner because we have nothing to ask you to accept.`] },
      { h: "Your browser and hosting", p: ["Your browser may store ordinary technical data needed to load the site faster, such as cached files. Our hosting provider may use strictly necessary technical measures for security and delivery."] },
      { h: "Questions", p: [`Write to ${EMAIL}.`] },
    ],
  },
  security: {
    title: "Security",
    sections: [
      { h: "Local processing", p: ["The safest file is one that never leaves your device. All conversions run in your browser, so your documents are not sent over the internet to be processed."] },
      { h: "Secure connection", p: ["The site is served over HTTPS so that the pages and tools you load cannot be tampered with in transit."] },
      { h: "Report a problem", p: [`If you find a security issue, please email ${EMAIL} and we will look into it.`] },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    sections: [
      { h: "Is it really free?", p: ["Yes. All tools are free, with no sign-up and no usage limits."] },
      { h: "Are my files uploaded anywhere?", p: ["No. Everything is processed in your browser and nothing is sent to a server."] },
      { h: "Which image formats can I convert?", p: ["JPG, JPEG, PNG and WEBP."] },
      { h: "Does it work on my phone?", p: ["Yes, on Android and iPhone browsers. On iPhone, if Download does not start, tap Open, then the share icon and Save to Files."] },
      { h: "Why does Word to PDF only keep the text?", p: ["Faithful Word conversion needs heavy server software. To keep your files private, we convert in the browser, which keeps text but not images, tables or fonts."] },
      { h: "Why can't a PDF be opened?", p: ["It may be password-protected or damaged. Remove the password first, then try again."] },
      { h: "Why did Compress PDF remove my text selection?", p: ["Compression turns pages into images to shrink the file, so text can no longer be selected. Use the Light level for the best quality."] },
      { h: "How do I contact you?", p: [`Use the Contact page or email ${EMAIL}.`] },
    ],
  },
};
