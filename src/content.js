/** Site copy and structured content. Unknown facts stay marked [placeholder]. */

const news = [
  {
    slug: "northern-health-drug-advisory",
    title: "Northern Health drug advisory",
    date: "2026-11-30",
    until: "2026-12-04",
    tags: ["News"],
    html: `
      <p>Northern Health drug advisory, in effect until December 4, 2026. Medetomidine and benzodiazepines are being found in the local drug supply, raising overdose risk. Don't use alone, carry naloxone, and call 911 in an emergency.</p>
      <p><a href="https://www.princegeorgecitizen.com/latest/drug-advisory-issued-for-northern-health-region-13051181">Prince George Citizen</a></p>
    `,
  },
  {
    slug: "patients-first-review-2026-11-26",
    title: "The 100-day Patients First review",
    date: "2026-11-26",
    tags: ["News"],
    html: `
      <p>B.C.'s new Health Minister has been asked to finish a 100-day 'Patients First' review of the health system, including keeping rural ERs open. The Chetwynd MSA will be watching it closely and speaking up for our community.</p>
      <p><a href="https://thetyee.ca/News/2026/11/26/Doerkson-Mandate-Letters/">The Tyee, November 26, 2026</a></p>
    `,
  },
  {
    slug: "rural-care-priority-2026-11-23",
    title: "Keep rural doctors, and keep the ERs open",
    date: "2026-11-23",
    tags: ["News"],
    html: `
      <p>The BC College of Family Physicians is asking the new provincial government to make rural care a priority: keep rural doctors, keep our ERs open, and cut the paperwork that takes time away from patients. Chetwynd's physicians support that call.</p>
      <p><a href="https://www.cjdctv.com/news/article/bc-family-doctors-urge-action-on-rural-health-care-as-ongoing-staffing-challenges-continue-in-northeast-bc/">CJDC TV, November 23, 2026</a></p>
    `,
  },
  {
    slug: "welcome-to-the-chetwynd-medical-site",
    title: "A first public page for Chetwynd medical staff",
    date: "2026-10-22",
    tags: ["News"],
    html: `
      <p>This is the first public version of our site. It's where we share news, and where you can reach us.</p>
      <p>We don't have a public phone line or mailing address here yet. If we don't know something, we say so.</p>
      <p>If you need care, please use the hospital. We can't book an appointment from this page, and we don't want your private health details sent here.</p>
    `,
  },
  {
    slug: "onboarding-notes-for-new-physicians",
    title: "Onboarding notes for physicians new to Chetwynd",
    date: "2026-08-20",
    tags: ["Onboarding"],
    html: `
      <p>If you're arranging work at the hospital, we want a short local checklist here one day: who to call first, how privileges are requested, and what the first month is actually like.</p>
      <p>Those steps aren't confirmed yet, so we aren't pretending they are.</p>
      <p>Northern Health still handles hospital privileges and orientation. We'll point to that. We won't replace it.</p>
    `,
  },
  {
    slug: "cultural-safety-on-treaty-8-territory",
    title: "Cultural safety learning, once dates are set",
    date: "2026-07-09",
    tags: ["Education"],
    html: `
      <p>We work on the traditional territory of the Treaty 8 Nations, which is how Northern Health describes this community. Learning about cultural safety belongs in our life here.</p>
      <p>No session is booked. No facilitator is named. This note is a marker, not an invitation to a class.</p>
      <p>A paragraph on a website is not guidance from Treaty 8 Nations.</p>
    `,
  },
];

const events = [
  {
    slug: "remembrance-day-2026-11-11",
    title: "Remembrance Day",
    date: "2026-11-11",
    time: "Statutory holiday",
    tag: "Holiday",
    place: "Public holiday in British Columbia",
    holiday: true,
    html: "",
  },
  {
    slug: "christmas-day-2026-12-25",
    title: "Christmas Day",
    date: "2026-12-25",
    time: "Statutory holiday",
    tag: "Holiday",
    place: "Public holiday in British Columbia",
    holiday: true,
    html: "",
  },
  {
    slug: "boxing-day-2026-12-26",
    title: "Boxing Day",
    date: "2026-12-26",
    time: "Statutory holiday",
    tag: "Holiday",
    place: "Public holiday in British Columbia",
    holiday: true,
    html: "",
  },
];

const board = [
  ["president", "President", "PR"],
  ["vice-president", "Vice President", "VP"],
  ["treasurer", "Treasurer", "TR"],
  ["past-president", "Past President", "PP"],
  ["member-at-large", "Member at Large", "ML"],
];

const support = [
  ["physician-lead", "Physician Lead", "PL"],
  ["lead-administrator", "Lead Administrator", "LA"],
  ["administrative-support", "Administrative Support", "AS"],
  ["finance-support", "Finance Support", "FS"],
];

const roles = [
  {
    id: "president",
    title: "President",
    html: `<p>The president chairs medical staff meetings, keeps discussion orderly, and is the usual voice between members and health-authority leaders. How the seat is chosen, and the length of the term, should follow the association's own rules.</p><p>[placeholder] Those rules are not posted yet.</p>`,
  },
  {
    id: "vice-president",
    title: "Vice President",
    html: `<p>The vice president chairs when the president is away and takes on tasks the board assigns. The seat is there so one absence does not stall a decision.</p>`,
  },
  {
    id: "treasurer",
    title: "Treasurer",
    html: `<p>The treasurer keeps the association's books, reports them to the board, and checks that money goes only where members have agreed. No balances are shown on this public site.</p>`,
  },
  {
    id: "past-president",
    title: "Past President",
    html: `<p>The past president stays available through a handover so projects and relationships are not dropped when officers change.</p>`,
  },
  {
    id: "member-at-large",
    title: "Member at Large",
    html: `<p>A member at large adds another physician voice on the board without holding a named office.</p><p>[placeholder] How Chetwynd fills this seat is not confirmed.</p>`,
  },
  {
    id: "physician-lead",
    title: "Physician Lead",
    html: `<p>The physician lead helps members understand joint work with the health authority and keeps that work tied to the association's priorities.</p><p>[placeholder] Whether Chetwynd has named a physician lead is not confirmed.</p>`,
  },
  {
    id: "lead-administrator",
    title: "Lead Administrator",
    html: `<p>The lead administrator looks after day-to-day coordination: meetings, records, and the follow-up the board assigns.</p><p>[placeholder] Hours and who this person reports to are not set on this draft.</p>`,
  },
  {
    id: "administrative-support",
    title: "Administrative Support",
    html: `<p>Administrative support prepares agendas, notes, and routine correspondence so meeting time can stay on decisions.</p>`,
  },
  {
    id: "finance-support",
    title: "Finance Support",
    html: `<p>Finance support helps the treasurer with invoices, receipts, and simple tracking.</p><p>[placeholder] It is not confirmed whether Chetwynd uses a separate finance seat or folds this work into another role.</p>`,
  },
];

const partners = [
  {
    group: "Provincial",
    id: "provincial",
    items: [
      {
        name: "Doctors of BC",
        href: "https://www.doctorsofbc.ca/",
        mark: "DB",
        html: `<p>Doctors of BC is the provincial physician association. Across B.C., facility engagement funding and advice often sit with programs connected to Doctors of BC.</p><p>[placeholder] Say here which of those programs, if any, Chetwynd medical staff actually use.</p>`,
      },
      {
        name: "Rural Coordination Centre of BC",
        href: "https://rccbc.ca/",
        mark: "RC",
        html: `<p>The Rural Coordination Centre of BC is a provincial network focused on rural health equity, relationships, and learning.</p><p>[placeholder] Confirm whether Chetwynd medical staff take part in a specific program before describing one.</p>`,
      },
    ],
  },
  {
    group: "Regional",
    id: "regional",
    items: [
      {
        name: "Northern Health",
        href: "https://www.northernhealth.ca/our-communities/chetwynd",
        mark: "NH",
        html: `<p>Northern Health operates the Chetwynd Hospital and Health Centre. It is the health authority local medical staff work with on privileges, facility planning, and day-to-day care in this community.</p><p>Its public page for Chetwynd is the right place for service information. This association site does not republish clinical policies.</p>`,
      },
    ],
  },
  {
    group: "Community",
    id: "community",
    items: [
      {
        name: "[placeholder — local Division of Family Practice]",
        href: "",
        mark: "DF",
        html: `<p>Family physicians in B.C. often organize through a local division that works on community projects alongside the health authority.</p><p>[placeholder] The division name that covers Chetwynd, and any current joint projects, still need to be confirmed. No link is shown until that name is certain.</p>`,
      },
    ],
  },
];

const photos = [
  {
    file: "hero-hospital.jpg",
    caption: "Hospital corridor, used on the homepage",
    href: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d",
  },
  {
    file: "hero-clinic.jpg",
    caption: "Hospital room, used on the homepage",
    href: "https://images.unsplash.com/photo-1538108149393-fbbd81895907",
  },
  {
    file: "hero-forest.jpg",
    caption: "Sunlit forest, used on the homepage",
    href: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e",
  },
  {
    file: "hero-hills.jpg",
    caption: "Forested ridge, used on the homepage and in link previews",
    href: "https://images.unsplash.com/photo-1469474968028-56623f02e42e",
  },
  {
    file: "footer-trees.jpg",
    caption: "Trees in fog, used as a faint footer texture",
    href: "https://images.unsplash.com/photo-1448375240586-882707db888b",
  },
  {
    file: "banner-care.jpg",
    caption: "Clinician with a tablet, used behind inner-page titles",
    href: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d",
  },
];

module.exports = { news, events, board, support, roles, partners, photos };
