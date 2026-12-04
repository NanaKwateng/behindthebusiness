// Copy taken from https://www.behindthebusiness.io (home, about-us, why-work-with-us, investment, contact-us).

export const NAV = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about-us" },
  { label: "Why Work With Us", to: "/why-work-with-us" },
  { label: "Investment", to: "/investment" },
  { label: "Contact Us", to: "/contact-us" },
];

export const DISCOVERY_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdoDt3Wf0ju2xL79AT5JluU3BxyjoG-J95D4r_pNdAsrIHZOQ/viewform?usp=header";
export const EMAIL = "info@behindthebusiness.io";
export const WHATSAPP = "+1 587 731 1269";
export const WHATSAPP_URL = "https://wa.me/15877311269";

export const TAGLINE = "You take care of the business. We’ll take care of what’s behind it.";

export const STEPS = [
  {
    n: "01",
    title: "Tell Us What You Need",
    text: [
      "Start by telling us about your business, the tasks you need help with, and the type of support you're looking for.",
      "Whether you need help with bookkeeping, administrative work, customer service, or day-to-day business tasks, we'll learn what matters most to you.",
    ],
  },
  {
    n: "02",
    title: "We Find the Right Fit",
    text: [
      "Give us 5 - 7 business days. We review your needs and match you with a qualified virtual assistant based on the skills, experience, and level of support your business requires.",
      "Our goal is simple: the right person, doing the right work, for your business.",
    ],
  },
  {
    n: "03",
    title: "Get Started",
    text: [
      "Once you've found the right fit, we'll get your assistant set up with the information, systems, and priorities they need to begin working with you.",
      "You'll have a clear understanding of what they'll handle and how we'll communicate.",
    ],
  },
  {
    n: "04",
    title: "Delegate With Confidence",
    text: [
      "Your virtual assistant takes care of the tasks you've delegated so you can spend more time focusing on your clients, growing your business, and doing the work only you can do.",
      "From recurring tasks to ongoing support, your assistant becomes a reliable extension of your team.",
    ],
  },
  {
    n: "05",
    title: "Ongoing Support from us",
    text: [
      "As your business changes, your support can change with it.",
      "Need additional help? Have new priorities? We'll work with you to adjust your virtual assistant's responsibilities and make sure the partnership continues to serve your business.",
    ],
  },
];

export const SERVICES = [
  { title: "Administrative Support", text: "Data entry, scheduling, email, documents, and everyday admin." },
  { title: "Customer Support", text: "Phone, email, chat, customer inquiries, and follow-ups." },
  { title: "Quoting & Invoicing", text: "Quotes, invoices, billing administration, and follow-ups." },
  { title: "Operations Support", text: "Back-end administration, processes, systems, and coordination." },
  { title: "Logistics", text: "Scheduling, order coordination, tracking, and vendor communication." },
];

export const PRICING = {
  intro:
    "Part-time support starts at $950/month, while full-time support starts at $1,800/month. Final pricing is tailored to your needs and may vary depending on the role, responsibilities, and services required.",
  partTime: {
    label: "Part-time",
    price: "$950",
    note: "**Pricing varies based on the number of hours, role, services, and level of support required.",
  },
  fullTime: {
    label: "Full-time",
    price: "$1,800",
    note: "**Pricing varies based on the role, services, and level of support required.",
  },
};
