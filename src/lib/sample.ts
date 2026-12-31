import { emptyBasics, itemHasContent, newItem, newSection, type Basics, type Item, type ResumeData } from "./types";

/** Drawn portraits, so example resumes show where a photo goes. */
export const SAMPLE_PHOTOS = ["/examples/ananya.jpg", "/examples/rohan.jpg", "/examples/sara.jpg", "/examples/kavita.jpg", "/examples/daniel.jpg", "/examples/vikram.jpg", "/examples/nisha.jpg"] as const;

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

export const teacherSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/kavita.jpg", name: "Kavita Joshi", title: "Primary School Teacher", email: "kavita@example.com", phone: "+91 98 5550 0118", location: "Jaipur, India", linkedin: "linkedin.com/in/example" },
  sections: [
    newSection("summary", [{ text: "Primary school teacher with four years of experience teaching English and maths to children aged 6 to 10. I plan clear lessons, keep parents informed, and make sure quiet children are heard." }]),
    newSection("experience", [
      { title: "Primary Teacher", subtitle: "Maple Grove School", location: "Jaipur", start: "Jun 2024", end: "Present", text: "Taught English and maths to 64 children across two classes\nRaised the share of children reading at grade level from 68% to 87% in one year\nOrganised a reading week with 12 parent volunteers" },
      { title: "Assistant Teacher", subtitle: "Little Oaks School", location: "Ajmer", start: "Jun 2022", end: "Apr 2024", text: "Planned 10 lessons a week with the lead teacher\nCreated picture cards that three other classes now use\nSupported five children who needed extra help with reading" },
    ]),
    newSection("education", [
      { title: "B.Ed", field: "Primary Education", subtitle: "Lakeside College of Education", location: "Jaipur", start: "2020", end: "2022", text: "First class" },
      { title: "B.A.", field: "English", subtitle: "Lakeside College", location: "Jaipur", start: "2017", end: "2020" },
    ]),
    newSection("skills", [{ title: "Teaching", text: "Lesson planning, Classroom management, Phonics, Assessment" }, { title: "Tools", text: "Google Classroom, Microsoft Office, Canva" }]),
    newSection("certifications", [{ title: "Child Safety and First Aid", subtitle: "Two-day course", start: "2024" }]),
    newSection("custom", [{ title: "Weekend Reading Club", subtitle: "Volunteer", start: "2023", end: "Present", text: "Read with 20 children at a local library every Saturday" }], "Volunteering"),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Hindi", subtitle: "Native" }]),
  ],
});

export const nurseSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/daniel.jpg", name: "Daniel Thomas", title: "Registered Nurse", email: "daniel@example.com", phone: "+91 98 5550 0126", location: "Kochi, India", linkedin: "linkedin.com/in/example" },
  sections: [
    newSection("summary", [{ text: "Registered nurse with five years of experience on surgical and general wards. Calm under pressure, careful with records, and kind to patients and their families." }]),
    newSection("experience", [
      { title: "Staff Nurse, Surgical Ward", subtitle: "Bayview Hospital", location: "Kochi", start: "Apr 2023", end: "Present", text: "Cared for 12 patients a shift before and after surgery\nTrained 8 new nurses on the digital records system\nReduced late medication rounds by 30% with a new handover checklist" },
      { title: "Staff Nurse, General Ward", subtitle: "Hillside Clinic", location: "Thrissur", start: "Aug 2021", end: "Mar 2023", text: "Monitored vital signs and gave medication to 15 patients a shift\nCoordinated discharge plans with doctors, pharmacists and families\nMaintained records that passed two yearly audits" },
    ]),
    newSection("education", [{ title: "B.Sc", field: "Nursing", subtitle: "Coastal College of Nursing", location: "Kochi", start: "2017", end: "2021", text: "First class" }]),
    newSection("skills", [{ title: "Clinical", text: "Patient care, Wound care, Medication, IV therapy" }, { title: "Working with others", text: "Record keeping, Handover, Family communication" }]),
    newSection("certifications", [{ title: "Basic Life Support", subtitle: "Practical course", start: "2025" }, { title: "Infection Control", subtitle: "Online course", start: "2023" }]),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Malayalam", subtitle: "Native" }, { title: "Hindi", subtitle: "Conversational" }]),
  ],
});

export const salesSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/vikram.jpg", name: "Vikram Singh", title: "Sales Manager", email: "vikram@example.com", phone: "+91 98 5550 0139", location: "Delhi, India", linkedin: "linkedin.com/in/example" },
  sections: [
    newSection("summary", [{ text: "Sales manager with nine years of experience selling home appliances to shops and dealers. I set clear targets, follow up well, and build teams that stay." }]),
    newSection("experience", [
      { title: "Area Sales Manager", subtitle: "Northwind Appliances", location: "Delhi", start: "Jan 2022", end: "Present", text: "Grew sales in the north region by 18% in one year\nLed a team of 12 sales executives across five cities\nOpened 40 new dealer accounts, with 34 still active" },
      { title: "Sales Executive", subtitle: "Contoso Home", location: "Gurugram", start: "Jul 2017", end: "Dec 2021", text: "Achieved more than 100% of target in 14 of 18 quarters\nNegotiated a yearly supply contract with a chain of 22 shops\nTrained six new team members, two of whom now lead teams" },
    ]),
    newSection("skills", [{ title: "Sales", text: "Negotiation, Dealer management, Forecasting, Key accounts" }, { title: "Tools", text: "CRM, Excel, Presentations" }]),
    newSection("education", [{ title: "MBA", field: "Marketing", subtitle: "Capital Business School", location: "Delhi", start: "2015", end: "2017" }, { title: "B.Com", subtitle: "Riverside College", location: "Chandigarh", start: "2012", end: "2015" }]),
    newSection("custom", [{ title: "Regional Sales Award", subtitle: "Northwind Appliances", start: "2024", text: "Highest growth among eight regions" }], "Awards"),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Hindi", subtitle: "Native" }, { title: "Punjabi", subtitle: "Native" }]),
  ],
});

export const accountantSample = (): ResumeData => fixed({
  basics: { ...emptyBasics(), photo: "/examples/nisha.jpg", name: "Nisha Patel", title: "Senior Accountant", email: "nisha@example.com", phone: "+91 98 5550 0154", location: "Ahmedabad, India", linkedin: "linkedin.com/in/example" },
  sections: [
    newSection("summary", [{ text: "Accountant with seven years of experience in month-end closing, GST and audits for trading companies. Careful with detail, on time every month, and clear when explaining numbers." }]),
    newSection("experience", [
      { title: "Senior Accountant", subtitle: "Fabrikam Traders", location: "Ahmedabad", start: "Apr 2022", end: "Present", text: "Reduced month-end closing from nine days to four\nManaged accounts for three companies with 150 suppliers\nPrepared GST returns with no late filings in four years" },
      { title: "Accounts Executive", subtitle: "Tailspin Textiles", location: "Surat", start: "Jul 2019", end: "Mar 2022", text: "Recovered 80% of invoices more than 90 days overdue\nMatched 600 bank entries a month across four accounts\nPrepared files for two yearly audits" },
    ]),
    newSection("education", [{ title: "M.Com", field: "Accounting", subtitle: "Riverside University", location: "Ahmedabad", start: "2017", end: "2019", text: "First class" }, { title: "B.Com", subtitle: "Riverside University", location: "Ahmedabad", start: "2014", end: "2017" }]),
    newSection("skills", [{ title: "Accounting", text: "GST, Month-end closing, Reconciliation, Budgeting, Audits" }, { title: "Tools", text: "Tally, Excel, SAP" }]),
    newSection("certifications", [{ title: "Advanced Excel", subtitle: "Online course", start: "2023" }, { title: "GST Practice", subtitle: "Evening course", start: "2020" }]),
    newSection("languages", [{ title: "English", subtitle: "Fluent" }, { title: "Gujarati", subtitle: "Native" }, { title: "Hindi", subtitle: "Fluent" }]),
  ],
});

/** Every example, by who it is for. Add one here and its text is also recognised as an example, so nobody sends it by mistake. */
export const SAMPLES = { teacher: teacherSample, nurse: nurseSample, sales: salesSample, accountant: accountantSample, student: studentSample, developer: developerSample, analyst: analystSample };
export type Who = keyof typeof SAMPLES;
export const SAMPLE_NAMES: Record<Who, string> = { teacher: "Teacher", nurse: "Nurse", sales: "Sales manager", accountant: "Accountant", student: "Student", developer: "Developer", analyst: "Data analyst" };
/** Made once, for the many small previews. */
export const SAMPLE_DATA = Object.fromEntries(Object.entries(SAMPLES).map(([k, make]) => [k, make()])) as Record<Who, ResumeData>;

const print = (i: Item) => [i.title, i.subtitle, i.text].join("|");
/** Contact details that can only be ours. Job titles and cities are left out, since real ones often match. */
const OURS = { name: "name", email: "email", phone: "phone", linkedin: "LinkedIn", github: "GitHub", website: "website", photo: "photo" } as const;
let known: { basics: Set<string>; items: Set<string> } | null = null;
const samples = () => {
  if (!known) {
    const all = Object.values(SAMPLE_DATA);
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
  return { ...d, basics, sections: d.sections.map((s) => { if (!hit(s.id)) return s; const items = s.items.filter((i) => !ourItem(i)); return { ...s, items: items.length ? items : [newItem()] }; }) };
}
