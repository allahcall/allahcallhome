import type { Page } from "../types";

export const legalPages: Page[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    description:
      "How AllahCall handles the information you share through our forms, WhatsApp and email, and what our hosting and analytics collect.",
    hero: {
      label: "Legal",
      title: "Privacy policy",
      lede: "How AllahCall handles the information you share with us. Last updated 2 December 2026.",
    },
    blocks: [
      {
        type: "prose",
        label: "Who we are",
        title: "AllahCall Institute",
        body: [
          "This website is run by AllahCall Institute (EIN 86-2956026). If you have any question about this policy or your information, email allahcall786@gmail.com.",
        ],
      },
      {
        type: "prose",
        label: "What we collect",
        title: "Only what you choose to send",
        body: [
          "Contact form: your name, email address, the topic you pick and your message.",
          "Volunteer form: your name, email address, phone number if you give one, the role you are interested in and your message.",
          "Event updates: your email address, and your name if you give one.",
          "Ask AllahCall sends your question, recent conversation and relevant public library passages through Vercel AI Gateway to the model provider to generate a reply. Please leave out names, contact details and sensitive personal information.",
          "WhatsApp and email: if you message us directly, we receive your phone number or email address, your name as you have set it, and what you write.",
          "You do not need an account to use this site. Neither we nor the services below set cookies.",
        ],
      },
      {
        type: "prose",
        label: "Who processes it",
        title: "The services behind this site",
        body: [
          "Formspree receives form submissions, emails them to our team and stores them on our behalf. It also screens submissions for spam.",
          "Vercel hosts the website. Like any web host, it processes technical data such as IP addresses to deliver pages and protect the site from abuse.",
          "Vercel Web Analytics counts page views so we can see which pages are useful, and Vercel Speed Insights measures how quickly pages load. Neither uses cookies or builds a profile of you.",
          "WhatsApp (Meta) and Google (Gmail) carry the messages you send us directly, under their own privacy policies.",
        ],
      },
      {
        type: "prose",
        label: "How we use it",
        title: "To help you, and nothing else",
        body: [
          "We use what you send to reply to you, to arrange volunteering, and to send the event updates you asked for.",
          "We never sell your information or use it for advertising.",
          "If you tell us you are thinking about Islam or have accepted it, we keep that between you and the team members helping you. We never publish it, or a testimony from you, without your clear permission.",
        ],
      },
      {
        type: "prose",
        label: "How long we keep it",
        title: "No longer than we need it",
        body: [
          "We keep messages for as long as we need them to respond and follow up. We keep your email on the event updates list until you ask us to remove it.",
          "The chat runs without an account. The site keeps the visible conversation in the current page’s memory and does not maintain a chat transcript database. Vercel and the model provider process requests under their own data policies.",
          "Our team works from Pakistan and the United States, and the services above may store data in other countries, so your information may be handled outside the country you live in.",
        ],
      },
      {
        type: "prose",
        label: "Your choices",
        title: "See, correct or delete your information",
        body: [
          "Email allahcall786@gmail.com to ask what we hold about you, to correct it, or to have it deleted, and we will do so.",
          "This site is not meant for children under 13. If a child has sent us information, ask us and we will delete it.",
          "If we change this policy, we will update it on this page and change the date at the top.",
        ],
      },
    ],
  },
];
