import { emptyBasics, itemHasContent, newItem, newSection, type Basics, type Item, type ResumeData } from "./types";

/** Drawn portraits, so example resumes show where a photo goes. */
export const SAMPLE_PHOTOS = ["/examples/ananya.jpg", "/examples/rohan.jpg", "/examples/sara.jpg"] as const;

/** Fixed ids, so the server and the browser render identical HTML. */
const fixed = (d: ResumeData): ResumeData => ({ ...d, sections: d.sections.map((s, n) => ({ ...s, id: `s${n}`, items: s.items.map((i, m) => ({ ...i, id: `s${n}i${m}` })) })) });

export const developerSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/ananya.jpg", name: "Ananya Rao", title: "Full-Stack Developer", email: "ananya@example.com", phone: "+91 98 5550 0142", location: "Bengaluru, India", website: "ananyarao.example.com", linkedin: "linkedin.com/in/example", github: "github.com/example" },
  sections: [
    newSection("summary", [{ text: "Full-stack developer with five years of experience building commerce and logistics products in React and Node.js. Comfortable owning a feature from the first sketch to the on-call rota." }]),
    newSection("experience", [
      { title: "Senior Software Engineer", subtitle: "Northwind Logistics", location: "Bengaluru", start: "Mar 2023", end: "Present", text: "Rebuilt the shipment tracking page in Next.js, cutting median load time from 4.1s to 1.3s\nLed a team of three moving 40 API endpoints to typed contracts\nIntroduced visual regression tests that caught 26 layout bugs before release" },
      { title: "Frontend Developer", subtitle: "Contoso Retail", location: "Pune", start: "Jun 2020", end: "Feb 2023", text: "Built a shared component library used by four product teams\nReduced checkout drop-off by 12% by simplifying the address form\nMentored two interns who both joined full time" },
    ]),
    newSection("projects", [{ title: "Tidepool", subtitle: "TypeScript, SQLite", url: "github.com/example/tidepool", text: "Offline-first notes app with conflict-free sync between devices\nDesigned a compact change log that keeps sync payloads under 5 KB" },
      { title: "Shiplog", subtitle: "Go, PostgreSQL", url: "github.com/example/shiplog", text: "Command-line tool that turns merged pull requests into release notes\nPublished with full tests and used in 30 open-source projects" }]),
    newSection("skills", [
      { title: "Languages", text: "TypeScript, JavaScript, Python, SQL" },
      { title: "Frontend", text: "React, Next.js, CSS, Accessibility" },
      { title: "Backend", text: "Node.js, PostgreSQL, Redis, Docker" },
    ]),
    newSection("education", [{ title: "B.E.", field: "Computer Science", subtitle: "State Institute of Technology", location: "Mysuru", start: "2016", end: "2020", text: "CGPA 8.6 / 10" }]),
    newSection("certifications", [{ title: "Cloud Developer Associate", subtitle: "Online exam", start: "2024" }, { title: "Web Accessibility", subtitle: "Online course", start: "2022" }]),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Kannada", subtitle: "Native" }, { title: "Hindi", subtitle: "Fluent" }]),
  ],
});

export const studentSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/rohan.jpg", name: "Rohan Mehta", title: "Computer Science Student", email: "rohan@example.com", phone: "+91 98 5550 0177", location: "Hyderabad, India", linkedin: "linkedin.com/in/example", github: "github.com/example" },
  sections: [
    newSection("summary", [{ text: "Final-year computer science student looking for a software internship. I like small, well-tested tools and have shipped two projects used by people on campus." }]),
    newSection("education", [
      { title: "B.Tech", field: "Computer Science", subtitle: "City Engineering College", location: "Hyderabad", start: "2023", end: "2027", text: "CGPA 8.9 / 10\nCoursework: Data Structures, Operating Systems, Databases, Machine Learning" },
      { title: "Class XII, Science", subtitle: "Green Valley School", start: "2021", end: "2023", text: "92.4%" },
    ]),
    newSection("projects", [
      { title: "Mess Menu", subtitle: "React Native, Firebase", url: "github.com/example/mess-menu", text: "Built an app showing daily hostel menus, used by 600 students\nAdded ratings that helped the kitchen cut food waste by 15%" },
      { title: "Bus Tracker", subtitle: "Python, Leaflet", url: "github.com/example/bus-tracker", text: "Mapped live positions of 14 college buses from GPS data\nPresented the project at the state-level student tech fair" },
    ]),
    newSection("experience", [{ title: "Web Development Intern", subtitle: "Fabrikam Studio", location: "Remote", start: "May 2026", end: "Jul 2026", text: "Delivered five landing pages in HTML, CSS and JavaScript\nImproved average Lighthouse performance score from 61 to 93" }]),
    newSection("skills", [{ title: "Programming", text: "Python, Java, JavaScript, C++" }, { title: "Tools", text: "Git, React, Firebase, MySQL, Figma" }]),
    newSection("certifications", [{ title: "Cloud Fundamentals", subtitle: "Online course", start: "2025" }]),
    newSection("custom", [{ title: "Coding Club Lead", subtitle: "City Engineering College", start: "2025", end: "Present", text: "Run weekly practice sessions for 40 members\nOrganised a 24-hour hackathon with 18 teams" }], "Activities"),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Telugu", subtitle: "Native" }, { title: "Hindi", subtitle: "Fluent" }]),
  ],
});

export const blankResume = (): ResumeData => ({
  basics: emptyBasics(),
  sections: [newSection("summary"), newSection("experience"), newSection("education"), newSection("projects"), newSection("skills")],
});

export const analystSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/sara.jpg", name: "Sara Khan", title: "Data Analyst", email: "sara@example.com", phone: "+91 98 5550 0163", location: "Mumbai, India", linkedin: "linkedin.com/in/example" },
  sections: [
    newSection("summary", [{ text: "Data analyst with three years of experience turning sales and support data into decisions. I write clear SQL, build dashboards people open every week, and explain results without jargon." }]),
    newSection("experience", [
      { title: "Data Analyst", subtitle: "Fabrikam Foods", location: "Mumbai", start: "Aug 2024", end: "Present", text: "Built a weekly sales dashboard used by 45 store managers\nReduced report preparation from two days to three hours with scheduled SQL jobs\nPresented monthly findings to the leadership team" },
      { title: "Junior Analyst", subtitle: "Tailspin Travel", location: "Pune", start: "Jul 2022", end: "Jul 2024", text: "Analysed 18,000 support tickets to find the five most common booking problems\nDesigned a survey that raised response rates from 9% to 21%" },
      { title: "Data Intern", subtitle: "Harbour College", location: "Mumbai", start: "Jan 2022", end: "Jun 2022", text: "Cleaned and merged five years of admissions records\nBuilt a spreadsheet model the office still uses for forecasts" },
    ]),
    newSection("projects", [{ title: "City Air Watch", subtitle: "Python, Power BI", text: "Combined readings from 12 public air sensors into one daily report\nShared the findings with a local residents' group" }]),
    newSection("skills", [{ title: "Analysis", text: "SQL, Excel, Python, Statistics" }, { title: "Reporting", text: "Power BI, Tableau, Google Sheets" }]),
    newSection("education", [{ title: "B.Sc", field: "Statistics", subtitle: "Harbour College", location: "Mumbai", start: "2019", end: "2022", text: "First class" }]),
    newSection("certifications", [{ title: "Data Analytics Certificate", subtitle: "Online course", start: "2023" }]),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Hindi", subtitle: "Native" }, { title: "Marathi", subtitle: "Conversational" }]),
  ],
});

const print = (i: Item) => [i.title, i.subtitle, i.text].join("|");
/** Contact details that can only be ours. Job titles and cities are left out, since real ones often match. */
const OURS = { name: "name", email: "email", phone: "phone", linkedin: "LinkedIn", github: "GitHub", website: "website", photo: "photo" } as const;
let known: { basics: Set<string>; items: Set<string> } | null = null;
const samples = () => {
  if (!known) {
    const all = [developerSample(), studentSample(), analystSample()];
    known = { basics: new Set([...SAMPLE_PHOTOS, ...all.flatMap((s) => (Object.keys(OURS) as (keyof typeof OURS)[]).map((k) => s.basics[k])).filter(Boolean)]), items: new Set(all.flatMap((s) => s.sections.flatMap((x) => x.items.map(print)))) };
  }
  return known;
};
const ourFields = (b: Basics) => (Object.keys(OURS) as (keyof typeof OURS)[]).filter((k) => samples().basics.has(b[k]));
const ourItem = (i: Item) => samples().items.has(print(i));
/** Which parts still hold example text: "basics" and section ids. Skills and languages are left out, since real ones often match. */
export function exampleParts(d: ResumeData): Set<string> {
  const out = new Set<string>();
  if (ourFields(d.basics).length) out.add("basics");
  for (const s of d.sections) if (["summary", "experience", "projects", "education"].includes(s.type) && s.items.some(ourItem)) out.add(s.id);
  return out;
}
/** For showing progress: while example text remains, untouched skills and languages count as example too. */
export function untouched(d: ResumeData): Set<string> {
  const out = exampleParts(d);
  if (out.size) for (const s of d.sections) if (s.items.length && s.items.every(ourItem)) out.add(s.id);
  return out;
}
/** Names what is still example text in these parts, once some of it has been replaced. Empty while all of it is. */
export function leftovers(d: ResumeData, ids: string[]): string[] {
  const found = untouched(d), left: string[] = []; let mine = false;
  for (const id of ids) {
    if (id === "basics") {
      const f = ourFields(d.basics); left.push(...f.map((k) => OURS[k]));
      if ((["name", "email", "phone"] as const).some((k) => d.basics[k] && !f.includes(k))) mine = true;
    } else {
      const s = d.sections.find((x) => x.id === id); if (!s) continue;
      const own = s.items.filter((i) => itemHasContent(i) && !(found.has(id) && ourItem(i)));
      if (own.length) mine = true;
      if (found.has(id)) left.push(...s.items.filter(ourItem).map((i) => i.title || s.title));
    }
  }
  return mine ? left : [];
}
/** Takes out example text and keeps everything the person wrote. Every section stays, with at least one empty box. */
export function cleared(d: ResumeData, ids?: string[]): ResumeData {
  const found = untouched(d), hit = (id: string) => found.has(id) && (!ids || ids.includes(id)), f = ourFields(d.basics);
  const basics = !hit("basics") ? d.basics : ["name", "email", "phone"].every((k) => f.includes(k as "name")) ? emptyBasics() : { ...d.basics, ...Object.fromEntries(f.map((k) => [k, ""])) };
  return { basics, sections: d.sections.map((s) => { if (!hit(s.id)) return s; const items = s.items.filter((i) => !ourItem(i)); return { ...s, items: items.length ? items : [newItem()] }; }) };
}
