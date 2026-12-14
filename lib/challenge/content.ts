export type Article = { title: string; paragraphs: string[] }

export type ChallengeDay = {
  index: number // 1-based and contiguous: 1, 2, ... days.length
  title: string
  description: string
  badge: string // category label, e.g. "Mobility"
  durationMinutes: number
  videoUrl: string // YouTube or Vimeo page URL
  thumbnail?: string // path under /public, e.g. "/days/day-1.jpg"
  article: Article
}

export type Challenge = {
  brand: string // header wordmark
  title: string
  description: string // meta description
  startsAt: string // ISO 8601 with offset; day 1 unlocks at this instant
  timeZone: string // IANA name, used only to format unlock dates
  days: ChallengeDay[]
  footer: {
    copyright: string
    company: string
    privacyUrl: string
    cookieUrl: string
  }
}

// Placeholder sample video shared by every day until real content lands.
const SAMPLE_VIDEO_URL = "https://www.youtube.com/watch?v=aqz-KE-bpKQ"

export const challenge: Challenge = {
  brand: "The Energy Lab",
  title: "7-Day Energy Reset",
  description:
    "A free 7-day guided fitness challenge with one short follow-along session a day to rebuild your energy, strength and mobility.",
  startsAt: "2026-12-14T06:00:00+01:00",
  timeZone: "Europe/Rome",
  footer: {
    copyright: "© 2026 All rights reserved",
    company: "The Energy Lab. Company details go here.",
    privacyUrl: "#",
    cookieUrl: "#",
  },
  days: [
    {
      index: 1,
      title: "Wake up your body: full-body mobility",
      description:
        "You start gently, moving every major joint through its full range. By the end you will feel looser, warmer and ready for the week ahead.",
      badge: "Mobility",
      durationMinutes: 15,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "Why mobility comes first",
        paragraphs: [
          "Most of us spend the day in a handful of positions: sitting at a desk, sitting in a car, sitting on a sofa. Over time the body adapts to those shapes, and the ranges we stop using start to feel stiff and unfamiliar.",
          "Mobility work is the simplest way to reclaim them. Rather than stretching passively, you move each joint slowly and deliberately through as much range as it comfortably allows, under your own control.",
          "Today's session travels from the neck down to the ankles. Treat it as a check-in: notice which areas glide easily and which ones feel sticky, without judging either.",
          "Breathe steadily throughout. If you catch yourself holding your breath, it is a sign to ease off a little and let the movement become smaller and smoother.",
          "There is no need to push into discomfort. A mild sense of stretch is useful; sharp or pinching sensations are a signal to back away and try a smaller version of the movement.",
          "Repeat the routine on any day this week when you feel stiff. Fifteen minutes is short enough to fit before breakfast and long enough to change how the rest of your day feels.",
        ],
      },
    },
    {
      index: 2,
      title: "Build your base: lower-body strength",
      description:
        "You build strength in your legs and hips with squats, lunges and bridges. These are the muscles that carry you through every day, so a little work goes a long way.",
      badge: "Strength",
      durationMinutes: 30,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "Strong legs, steady days",
        paragraphs: [
          "Your legs and hips do more work than any other part of your body. Standing up, climbing stairs, carrying shopping and catching your balance all depend on them.",
          "Today's session uses only your body weight. The aim is quality rather than speed: slow on the way down, controlled on the way up, and a brief pause where the effort is greatest.",
          "In the squat, think about sitting back as if towards a chair, keeping your weight spread across the whole foot. Let your knees travel in the same direction as your toes.",
          "Lunges challenge balance as much as strength. Hold on to a wall or the back of a chair if you need to; support is not cheating, it lets you focus on the muscles you are training.",
          "Glute bridges finish the session by working the back of the hips, a group that often switches off after long hours of sitting.",
          "Expect to feel some muscle soreness tomorrow, especially if this kind of training is new to you. It is normal, and gentle movement tends to ease it faster than rest.",
          "Keep a note of how many repetitions felt comfortable today. Repeating the session at the end of the week is a simple way to see your progress.",
        ],
      },
    },
    {
      index: 3,
      title: "Stand tall: core and posture",
      description:
        "You train the deep muscles that support your spine and help you stand and sit tall. Expect slow, focused work rather than endless crunches.",
      badge: "Core",
      durationMinutes: 20,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "Your core is more than your abs",
        paragraphs: [
          "When people talk about the core they often picture a set of visible abdominal muscles. In practice the core is a whole system that wraps around your trunk, including deep muscles you will never see in a mirror.",
          "Its main job is not to bend you forwards but to keep you stable while your arms and legs move. That is why today's exercises focus on holding good positions rather than on repeated crunches.",
          "Planks, dead bugs and bird dogs all share one idea: keep the trunk still while something else moves. It sounds simple, and it is surprisingly hard to do well.",
          "Keep breathing during every hold. Bracing your core does not mean holding your breath; aim for steady, quiet breaths while the muscles stay switched on.",
          "Good posture grows out of this kind of control. You do not need to hold yourself rigidly upright all day; a stronger core simply makes tall positions feel easier to return to.",
        ],
      },
    },
    {
      index: 4,
      title: "Open up: shoulders and upper back",
      description:
        "You release the tension that builds up in your shoulders and upper back from screens and desks. The session mixes gentle mobility with light strengthening.",
      badge: "Mobility",
      durationMinutes: 20,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "Undoing the desk hunch",
        paragraphs: [
          "Hours spent looking at screens tend to pull the head forward and round the shoulders. Over time the chest tightens and the muscles between the shoulder blades get long and weak.",
          "Today's session works on both sides of that pattern. You will open the front of the chest and shoulders, then wake up the upper back so it can hold the new position.",
          "Thoracic rotations are the heart of the routine. Move from the middle of your back rather than twisting from the lower back or the neck, and let your eyes follow your hand.",
          "Wall slides and band-free pull-aparts teach the shoulder blades to move freely. Keep the movement slow and notice whether one side feels different from the other.",
          "If you work at a desk, try a mini version of these drills every hour or two. Even a minute of movement breaks the hold that a fixed position has on your body.",
          "Pay attention to your neck as you go. Many people find that when the upper back moves well, neck tension eases on its own.",
        ],
      },
    },
    {
      index: 5,
      title: "Find your rhythm: low-impact cardio",
      description:
        "You raise your heart rate with a joint-friendly cardio flow that needs no jumping. Work at a pace where you can still speak in short sentences.",
      badge: "Cardio",
      durationMinutes: 30,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "Cardio without the pounding",
        paragraphs: [
          "Cardio does not have to mean running or jumping. Low-impact movement raises your heart rate just as effectively while keeping stress on your knees, ankles and back to a minimum.",
          "Today's session strings together marches, side steps, reaches and step-backs into a continuous flow. The goal is to keep moving rather than to move as fast as possible.",
          "Use the talk test to find your intensity. You should be breathing harder than at rest but still able to speak in short sentences. If you can sing, speed up; if you cannot talk, slow down.",
          "Each block repeats so you can learn the pattern before adding energy to it. Bigger arm movements and deeper knee bends are easy ways to turn the effort up.",
          "Regular moderate cardio supports heart health, mood and sleep. It is also one of the most reliable ways to feel more energetic during the day.",
          "Finish with the cool-down rather than stopping abruptly. Letting your heart rate come down gradually helps you feel steady and clear-headed afterwards.",
          "If thirty minutes feels like too much today, do one or two blocks and come back to the rest later. Accumulated movement still counts.",
        ],
      },
    },
    {
      index: 6,
      title: "Breathe deeper: breathwork and recovery",
      description:
        "You slow down with breathing drills and restorative stretches. Today is about recovery, so your body can absorb the work of the past five days.",
      badge: "Recovery",
      durationMinutes: 25,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "Recovery is part of the training",
        paragraphs: [
          "Training is a stimulus; recovery is when the body adapts to it. Without enough recovery, effort piles up as fatigue instead of turning into strength and energy.",
          "Today's session starts with breathing. Slow breaths through the nose, with a longer exhale than inhale, nudge the nervous system towards a calmer state.",
          "Try placing one hand on your chest and one on your belly. On each inhale, let the lower hand rise first, then feel the ribs widen to the sides.",
          "The second half of the session uses long, supported stretches. Settle into each position, let the breath do the work and allow the muscles to soften rather than forcing them.",
          "Recovery also happens outside the session. Sleep, hydration and regular meals do more for how you feel tomorrow than any single exercise.",
          "If you notice a busy mind during the quieter parts, that is normal. Gently bring your attention back to the breath each time it wanders; that return is the practice.",
        ],
      },
    },
    {
      index: 7,
      title: "Put it together: full-body flow",
      description:
        "You combine mobility, strength, core and breath into one continuous flow. It is a celebration of the week and a routine you can keep coming back to.",
      badge: "Flow",
      durationMinutes: 30,
      videoUrl: SAMPLE_VIDEO_URL,
      article: {
        title: "One week, one flow",
        paragraphs: [
          "Over the past six days you have explored mobility, strength, core control, cardio and recovery. Today brings them together into one session that moves from one element to the next.",
          "A flow links movements so the end of one becomes the start of the next. It trains coordination and keeps your heart rate gently raised without stopping for long breaks.",
          "You will recognise many of the shapes from earlier in the week. Notice how they feel now compared with the first time you tried them.",
          "Move at your own pace. If a transition feels rushed, pause in the position you are in, take a breath and join the flow again when you are ready.",
          "When the session ends, take a moment to look back on the week. Showing up for seven days in a row is an achievement in itself.",
          "From here, a simple plan works best: pick two or three sessions from this week that you enjoyed and repeat them regularly. Consistency beats intensity in the long run.",
          "Thank you for taking part in the 7-Day Energy Reset. Keep moving, keep breathing, and come back to these sessions whenever you need a reset.",
        ],
      },
    },
  ],
}
