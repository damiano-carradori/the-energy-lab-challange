export type GuideEntry = {
  id: string // slug, unique across the whole guide; the accordion item's value
  question: string
  answer: string[] // paragraphs
}

export type GuideCategory = {
  id: string // slug; the id of the category heading, so /how-it-works#your-account works
  title: string
  entries: GuideEntry[]
}

export type GuideStep = { title: string; text: string }

export type Guide = {
  title: string
  subtitle: string
  description: string // meta description
  categories: GuideCategory[]
  supportEmail?: string // the contact line is rendered only when set
}

// The "How it works" page. Every answer must be true of the site as it is
// today: a feature that is not built yet gets no entry, and adds its own when
// it ships. The three steps at the top of the page are not here, because their
// numbers are computed from the challenge content.
export const guide: Guide = {
  title: "How it works",
  subtitle: "Everything you need to know to get the most out of the challenge.",
  description:
    "How the 7-Day Energy Reset works: one lesson a day, what an account adds, and answers to common questions.",
  categories: [
    {
      id: "the-challenge",
      title: "The challenge",
      entries: [
        {
          id: "what-is-it",
          question: "What is the 7-Day Energy Reset?",
          answer: [
            "A free 7-day guided fitness challenge. Each day brings one short follow-along session to rebuild your energy, strength and mobility.",
          ],
        },
        {
          id: "how-it-works",
          question: "How does the challenge work?",
          answer: [
            "A new lesson unlocks every 24 hours, for seven days. Each lesson has a video to follow and a short article to read.",
            "The home page lists all seven lessons. The ones still locked show the date and time they open.",
          ],
        },
        {
          id: "who-is-it-for",
          question: "Is it suitable for beginners? And if I already train?",
          answer: [
            "Yes to both. The sessions use your own body weight and need no equipment, and every exercise can be made smaller or slower.",
            "If you already train, use the week to work on control and range of movement, and add effort where the video suggests it.",
            "If you have an injury or a medical condition, check with your doctor before you start.",
          ],
        },
        {
          id: "is-it-free",
          question: "Is it really free?",
          answer: [
            "Yes. The lessons are free, an account is free, and you are never asked for payment details.",
          ],
        },
        {
          id: "missed-a-day",
          question: "What if I miss a day?",
          answer: [
            "Nothing is lost. A lesson stays open once it has unlocked, so you can do it the next day or do two in a row.",
          ],
        },
        {
          id: "after-the-challenge",
          question: "What happens when the seven days are over?",
          answer: [
            "All seven lessons stay open, so you can come back and repeat the ones you liked.",
          ],
        },
      ],
    },
    {
      id: "your-account",
      title: "Your account",
      entries: [
        {
          id: "need-an-account",
          question: "Do I need to sign up to take part?",
          answer: [
            "No. Every unlocked lesson is open without an account, video included.",
            "Signing up is free and recommended. The comparison at the top of this page shows what an account adds.",
          ],
        },
        {
          id: "log-in-with-code",
          question: "How do I sign up or log in?",
          answer: [
            'Press "Log in or sign up" at the top of the page and enter your email address. We send you a 6-digit code; type it in and you are in. There is no password to remember.',
            "The first time, you are also asked for your name and your consent to the privacy policy.",
          ],
        },
        {
          id: "no-code",
          question: "I did not get the code. What can I do?",
          answer: [
            "Wait a minute, then check your spam folder. Make sure the email address you typed is correct.",
            'The code is valid for a few minutes. If it has expired, press "Resend code" to get a new one.',
          ],
        },
        {
          id: "finish-sign-up",
          question: "I closed the window before finishing my sign-up.",
          answer: [
            'Press "Finish sign-up" at the top of the page to add your name and confirm your consent. Until then your account is not complete.',
          ],
        },
        {
          id: "log-out",
          question: "How do I log out?",
          answer: [
            'Press the round button with your initial at the top right of the page, then "Log out".',
          ],
        },
        {
          id: "several-devices",
          question: "Can I use my account on more than one device?",
          answer: [
            "Yes. Log in with the same email address on each device; you get a new code each time.",
          ],
        },
      ],
    },
    {
      id: "lessons-and-videos",
      title: "Lessons and videos",
      entries: [
        {
          id: "open-a-lesson",
          question: "How do I open a lesson?",
          answer: [
            "On the home page, press any unlocked lesson. A locked lesson cannot be opened until its date.",
          ],
        },
        {
          id: "next-unlock",
          question: "When does the next lesson unlock?",
          answer: [
            "Each locked lesson shows the date and time it opens. Times are in Italian time (Europe/Rome).",
          ],
        },
        {
          id: "earlier-lessons",
          question: "Can I watch earlier lessons again?",
          answer: [
            'Yes, as often as you like. Inside a lesson, use the numbered buttons at the top or "Previous" and "Next" at the bottom to move between lessons.',
          ],
        },
        {
          id: "back-to-list",
          question: "How do I get back to the list of lessons?",
          answer: [
            'Press the house button at the top of a lesson, "Home" at the bottom, or the site name in the header.',
          ],
        },
        {
          id: "video-not-loading",
          question: "The video does not load. What can I do?",
          answer: [
            "Reload the page and check your internet connection. If that does not help, try another browser or device.",
            "The videos are played from YouTube or Vimeo. An ad blocker, or a network that blocks those sites, can stop them from loading.",
          ],
        },
        {
          id: "offline",
          question: "Can I watch the lessons offline?",
          answer: [
            "No. The videos are streamed, so you need an internet connection.",
          ],
        },
      ],
    },
  ],
}
