export interface Student {
  name: string
  id: string
  status: string
  counselor: string
  lastContact: string
  files: number
}

export interface Dataset {
  schoolNames?: Record<string, string>
  fallbackSchoolName: string
  appName: string
  nav: { to: string; label: string }[]
  terms: { value: string; label: string }[]
  currentTerm: string
  counselors: string[]
  students: Student[]
  totalStudents: number
  selectedCount: number
  page: number
  lastPage: number
  applications: number
  filesChecked: number
  deposits: number
  visits: number
  filters: string[]
  importCount: number
  missingTranscripts: number
  message: (schoolName: string) => string
  schedule: { date: string; count: number }[]
  notes: string[]
  guides: { title: string; description: string }[]
  tooltip: string
  action: string
  replyTo: string
  replyHint: string
  signature: string
  toast: { title: string; description: string }
}

export type DataKey = "demo" | "worst" | "empty" | "one" | "long"

const NAV = [
  { to: "/", label: "Follow-up list" },
  { to: "/students", label: "Students" },
  { to: "/messages", label: "Messages" },
]

const TERMS = [
  { value: "fall-2027", label: "Fall 2027 entering class" },
  { value: "spring-2027", label: "Spring 2027 transfer students" },
  { value: "fall-2026", label: "Fall 2026 entering class" },
]

const GUIDES = [
  { title: "Deposit extensions", description: "When a student can pay the deposit after May 1." },
  { title: "Transcript problems", description: "What to do when a school sends the wrong file." },
]

const FILTERS = ["Have a missing transcript", "Have not opened the last email", "Applied for need-based aid"]

const demo: Dataset = {
  fallbackSchoolName: "Example University",
  appName: "Admissions follow-up",
  nav: NAV,
  terms: TERMS,
  currentTerm: "Fall 2027 entering class",
  counselors: [
    "Priya Natarajan",
    "Marcus Ellery",
    "Dana Okafor-Whitfield",
    "Jordan Lee",
    "Bartholomew Kingsley-Abernathy",
    "Sofia Mendes",
  ],
  students: [
    { name: "Maya Rodriguez", id: "20271044", status: "Deposited", counselor: "Priya Natarajan", lastContact: "Nov 28, 2026", files: 6 },
    { name: "Maximiliana Alejandra Villanueva-Montgomery", id: "20271187", status: "Admitted", counselor: "Bartholomew Kingsley-Abernathy", lastContact: "Nov 30, 2026", files: 1 },
    { name: "Ethan Park", id: "20270562", status: "Incomplete", counselor: "Marcus Ellery", lastContact: "", files: 3 },
    { name: "Amara Chukwuemeka", id: "20271320", status: "Admitted", counselor: "Dana Okafor-Whitfield", lastContact: "Nov 21, 2026", files: 5 },
    { name: "Liam O’Sullivan", id: "20270918", status: "Withdrawn", counselor: "Jordan Lee", lastContact: "Oct 2, 2026", files: 4 },
    { name: "Hana Yoshida", id: "20271401", status: "Deposited", counselor: "Sofia Mendes", lastContact: "Nov 29, 2026", files: 6 },
  ],
  totalStudents: 214,
  selectedCount: 6,
  page: 2,
  lastPage: 36,
  applications: 3208,
  filesChecked: 64,
  deposits: 412,
  visits: 1,
  filters: FILTERS,
  importCount: 1204,
  missingTranscripts: 38,
  message: (schoolName) =>
    `Hi Maya, this is Priya from ${schoolName} Admissions. We still need your final high school transcript. You can upload it from your applicant portal.`,
  schedule: [
    { date: "Dec 2, 2026", count: 38 },
    { date: "Dec 9, 2026", count: 1 },
    { date: "Dec 16, 2026", count: 112 },
  ],
  notes: [
    "Nov 30: Maya asked if her deposit can wait until her aid letter arrives. I said yes, until May 1.",
    "Nov 21: Transcript received from the counselor’s office.",
    "Nov 14: Called the family. They plan to visit on Dec 9.",
    "Nov 2: Application complete.",
  ],
  guides: GUIDES,
  tooltip: "Export this list",
  action: "Send reminders",
  replyTo: "admissions@example.edu",
  replyHint: "Replies from students go to this address.",
  signature: "Priya Natarajan\nAdmissions counselor",
  toast: { title: "Reminders sent", description: "38 students get a reminder today." },
}

const WORST_COUNSELORS = [
  "Bartholomew Kingsley-Abernathy III",
  "Jo",
  "Đặng Thị Ngọc Hân",
  "Seán O’Brien-Ó Súilleabháin",
  "王秀英",
  "Ólafur Darri Ólafsson",
  "María José de la Cruz y Fernández",
  "dana",
]

const worst: Dataset = {
  schoolNames: {
    dark: "Fernhollow University School of Professional and Continuing Studies at Harrow Point",
    gold: "Calder Ridge College of Nursing, Allied Health and Graduate Professional Studies",
    gray: "Wexmoor State University–Northern Lakes Regional Campus at Port Ellery",
  },
  fallbackSchoolName: "Example University School of Professional and Continuing Studies at Harrow Point",
  appName: "Transfer credit evaluation and admissions follow-up",
  nav: [
    ...NAV,
    { to: "/counselors", label: "Counselor assignments" },
    { to: "/transcripts", label: "Transcript requests" },
  ],
  terms: [
    { value: "fall-2027-ed2", label: "Fall 2027 first-year students, Early Decision II, international applicants" },
    { value: "spring-2027", label: "Spring 2027 transfer students" },
    { value: "fall-2026", label: "Fall 2026 entering class" },
    { value: "summer-2027", label: "Summer 2027 bridge program" },
  ],
  currentTerm: "Fall 2027 first-year students, Early Decision II, international applicants",
  counselors: WORST_COUNSELORS,
  students: [
    { name: "María Fernanda de los Ángeles Villanueva-Montgomery", id: "20271044", status: "Deferred to Regular Decision", counselor: "Bartholomew Kingsley-Abernathy III", lastContact: "Nov 28, 2026", files: 0 },
    { name: "Jo", id: "20271187", status: "Admitted", counselor: "Đặng Thị Ngọc Hân", lastContact: "", files: 1 },
    { name: "王秀英", id: "20270562", status: "Incomplete", counselor: "", lastContact: "Oct 2, 2026", files: 12 },
    { name: "Christopher Alexander Montgomery III", id: "202713201", status: "Withdrawn", counselor: "Seán O’Brien-Ó Súilleabháin", lastContact: "Nov 21, 2026", files: 3 },
    { name: "Konstantin Oberhauser-Wettstein", id: "20270918", status: "Admitted – deposit extended", counselor: "Jo", lastContact: "Sep 14, 2025", files: 1 },
    { name: "Ólafur Darri Ólafsson", id: "20271401", status: "Deposited", counselor: "María José de la Cruz y Fernández", lastContact: "Nov 29, 2026", files: 6 },
  ],
  totalStudents: 3214,
  selectedCount: 1284,
  page: 268,
  lastPage: 536,
  applications: 128406,
  filesChecked: 100,
  deposits: 12847,
  visits: 1284,
  filters: [
    "Have a missing transcript, test score report or counselor recommendation",
    "Have not opened the last email",
    "Applied for need-based aid before the priority deadline",
  ],
  importCount: 12840,
  missingTranscripts: 1284,
  message: (schoolName) =>
    `Hi María Fernanda, this is Bartholomew Kingsley-Abernathy III from ${schoolName} Admissions. We still need your final high school transcript. Upload it at https://apply.fernhollow.example.edu/portal/status/9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f?section=transcripts`,
  schedule: [
    { date: "Dec 2, 2026", count: 3214 },
    { date: "Dec 9, 2026", count: 1 },
    { date: "Wednesday, December 16, 2026", count: 112 },
  ],
  notes: [
    "Nov 30: María asked whether her deposit can wait until her aid letter arrives. I forwarded it to bartholomew.kingsley-abernathy@admissions.fernhollow.example.edu, who approved an extension until June 1.",
    "Nov 21: Transcript received from the counselor’s office.",
  ],
  guides: [
    {
      title: "Deposit extensions for students who still wait for a financial aid award letter",
      description: "When a student can pay the enrollment deposit after the May 1 reply date, who approves it, and how to record the new date in the student’s file.",
    },
    { title: "Transcripts", description: "What to do when a school sends the wrong file." },
  ],
  tooltip: "Export these 3,214 students to a spreadsheet",
  action: "Send reminders to every student with a missing transcript",
  replyTo: "bartholomew.kingsley-abernathy@admissions.fernhollow.example.edu",
  replyHint:
    "Replies from students go to this address. The counselor assigned to each student also gets a copy, unless the student withdrew or deposited before the reminder went out.",
  signature:
    "Bartholomew Kingsley-Abernathy III\nSenior Associate Director of Transfer and International Admissions\nhttps://apply.fernhollow.example.edu/portal/counselors/bartholomew-kingsley-abernathy",
  toast: {
    title: "Reminders sent to 3,214 students with a missing transcript, test score report or counselor recommendation",
    description:
      "Bartholomew Kingsley-Abernathy III gets the replies at bartholomew.kingsley-abernathy@admissions.fernhollow.example.edu.",
  },
}

const empty: Dataset = {
  ...demo,
  counselors: [],
  students: [],
  totalStudents: 0,
  selectedCount: 0,
  page: 1,
  lastPage: 0,
  applications: 0,
  filesChecked: 0,
  deposits: 0,
  visits: 0,
  importCount: 0,
  missingTranscripts: 0,
  schedule: [],
  notes: [],
  replyTo: "",
  signature: "",
}

const one: Dataset = {
  ...demo,
  terms: TERMS.slice(0, 1),
  counselors: ["Priya Natarajan"],
  students: demo.students.slice(0, 1),
  totalStudents: 1,
  selectedCount: 1,
  page: 1,
  lastPage: 1,
  applications: 1,
  filesChecked: 100,
  deposits: 1,
  visits: 1,
  importCount: 1,
  missingTranscripts: 1,
  schedule: [{ date: "Dec 2, 2026", count: 1 }],
  notes: demo.notes.slice(0, 1),
  toast: { title: "Reminder sent", description: "1 student gets a reminder today." },
}

const FIRST = ["Maya", "Ethan", "Amara", "Liam", "Hana", "Noah", "Zainab", "Mateo", "Chloe", "Kwame", "Ananya", "Lucas", "Fatima", "Diego", "Mei", "Oluwaseun", "Isabella", "Tariq", "Sofia", "Jonah"]
const LAST = ["Rodriguez", "Park", "Chukwuemeka", "O’Sullivan", "Yoshida", "Bennett", "Haddad", "Alvarez", "Nguyen", "Mensah", "Raghunathan", "Ferreira", "Okonkwo", "Castillo", "Lindqvist", "Adeyemi-Clarke", "Kowalczyk", "Vasquez", "Thornbury", "Abernathy"]
const STATUSES = ["Deposited", "Admitted", "Incomplete", "Withdrawn"]

function person(i: number) {
  return `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length]}`
}

const LONG_COUNSELORS = Array.from({ length: 120 }, (_, i) => person(i * 3 + 1))

const long: Dataset = {
  ...demo,
  nav: [
    ...NAV,
    { to: "/counselors", label: "Counselors" },
    { to: "/transcripts", label: "Transcripts" },
    { to: "/visits", label: "Visits" },
    { to: "/deposits", label: "Deposits" },
    { to: "/reports", label: "Reports" },
    { to: "/settings", label: "Settings" },
  ],
  terms: Array.from({ length: 14 }, (_, i) => {
    const year = 2027 - Math.floor(i / 2)
    const season = i % 2 === 0 ? "Fall" : "Spring"
    return { value: `${season.toLowerCase()}-${year}-${i}`, label: `${season} ${year} entering class` }
  }),
  counselors: LONG_COUNSELORS,
  students: Array.from({ length: 100 }, (_, i) => ({
    name: person(i),
    id: String(20270000 + i * 37),
    status: STATUSES[i % STATUSES.length] ?? "Admitted",
    counselor: LONG_COUNSELORS[i % LONG_COUNSELORS.length] ?? "",
    lastContact: i % 5 === 2 ? "" : `Nov ${(i % 28) + 1}, 2026`,
    files: (i * 5) % 9,
  })),
  totalStudents: 12840,
  selectedCount: 100,
  page: 2,
  lastPage: 129,
  filters: [...FILTERS, ...GUIDES.map((guide) => guide.title), "Visited campus", "Opened the portal this week", "Asked for a fee waiver"],
  schedule: Array.from({ length: 26 }, (_, i) => {
    const date = new Date(2026, 11, 2 + i * 7)
    return { date: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), count: ((i * 53) % 400) + 1 }
  }),
  notes: Array.from({ length: 48 }, (_, i) => `Nov ${30 - (i % 30)}: ${(demo.notes[i % demo.notes.length] ?? "").replace(/^Nov \d+: /, "")}`),
  guides: Array.from({ length: 8 }, (_, i) => GUIDES[i % GUIDES.length] ?? GUIDES[0]!).map((guide, i) => ({ ...guide, title: `${guide.title} ${i + 1}` })),
}

export const DATASETS: Record<DataKey, Dataset> = { demo, worst, empty, one, long }
