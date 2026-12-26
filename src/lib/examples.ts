import type { Who } from "./sample";

export interface Example {
  slug: string; who: Who; template: string;
  /** Used in headings, as in "Accountant resume example". */
  job: string;
  description: string; intro: string;
  why: string[];
  /** A weak line, and the stronger one the example uses. */
  swaps: [string, string][];
  skills: [string, string][];
  add: string[]; avoid: string[];
}
export const EXAMPLES: Example[] = [
  {
    slug: "fresher", who: "student", template: "orbit", job: "Fresher",
    description: "A one-page fresher resume example for a B.Tech student, with projects, an internship and skills. See why each part works and edit it as your own.",
    intro: "This one is for a final-year B.Tech student with one short internship. Education and projects come first, because they are the strongest proof you have before a full-time job.",
    why: ["Education is near the top, with CGPA and the coursework that matches the job.", "Each project says what was built, with which tools, and who used it.", "The internship is short, but both lines end in a result.", "Running the coding club shows responsibility that a marksheet cannot."],
    swaps: [["Made an app for the hostel mess", "Built an app showing daily hostel menus, used by 600 students"], ["Worked on website speed", "Improved average Lighthouse performance score from 61 to 93"], ["Member of the coding club", "Run weekly practice sessions for 40 members"]],
    skills: [["Programming", "Python, Java, JavaScript, C++, SQL"], ["Tools", "Git, React, Firebase, MySQL, Figma"], ["For non-technical roles", "Excel, presentations, report writing, spoken English"]],
    add: ["A link to your GitHub, portfolio or LinkedIn, if there is something good to see.", "Your graduation year, so employers know when you can join.", "College projects, volunteering, events you ran and part-time work. They all count."],
    avoid: ["An objective that could be on anyone’s resume, such as “seeking a challenging position in a reputed company”.", "Rating yourself in stars or percentages. Name the skill and show it in a project instead.", "Listing every subject you studied. Choose four or five that match the job."],
  },
  {
    slug: "software-developer", who: "developer", template: "commit", job: "Software developer",
    description: "A full-stack developer resume example with five years of experience: projects, tech stack and results in numbers. Learn why it works and edit it.",
    intro: "This one is for a full-stack developer with five years of experience in React and Node.js. It shows what changed because of the work, as well as which tools were used.",
    why: ["Each job starts with the biggest result, measured in seconds, bugs or percent.", "Skills are grouped by front end and back end, so they are quick to scan.", "Two side projects have links, and each says what makes it interesting.", "Leading three people and mentoring interns shows readiness for a senior role."],
    swaps: [["Worked on the tracking page", "Rebuilt the shipment tracking page in Next.js, cutting median load time from 4.1s to 1.3s"], ["Wrote test cases", "Introduced visual regression tests that caught 26 layout bugs before release"], ["Made reusable components", "Built a shared component library used by four product teams"]],
    skills: [["Languages", "TypeScript, JavaScript, Python, Java, SQL"], ["Front end", "React, Next.js, CSS, accessibility"], ["Back end", "Node.js, PostgreSQL, Redis, REST APIs"], ["Delivery", "Docker, CI/CD, automated tests, cloud services"]],
    add: ["The size of what you worked on: users, requests, data or team.", "Your own part in a team project. “Led”, “designed” and “fixed” are clearer than “involved in”.", "Tools named in the job advert, if you have really used them."],
    avoid: ["A long wall of technologies. Leave out anything you could not discuss in an interview.", "Links to empty or unfinished repositories.", "Describing the company’s product and forgetting to say what you did."],
  },
  {
    slug: "data-analyst", who: "analyst", template: "margin", job: "Data analyst",
    description: "A data analyst resume example with three years of experience in SQL, Excel and Power BI. See how to describe dashboards and results, then edit it.",
    intro: "This one is for an analyst with three years of experience. It links each report or query to what the business did with it, which is what hiring managers want to know.",
    why: ["The summary names the kind of data and the people who use the results.", "Every dashboard has an audience and a purpose.", "Time saved is given as a before and an after.", "One public-data project shows curiosity outside work."],
    swaps: [["Responsible for making dashboards", "Built a weekly sales dashboard used by 45 store managers"], ["Automated reports", "Reduced report preparation from two days to three hours with scheduled SQL jobs"], ["Analysed customer data", "Analysed 18,000 support tickets to find the five most common booking problems"]],
    skills: [["Analysis", "SQL, Excel, Python, statistics"], ["Reporting", "Power BI, Tableau, Google Sheets"], ["Working with people", "Gathering requirements, presenting findings, writing clear summaries"]],
    add: ["The size of the data, such as rows, tickets or stores.", "The decision your analysis led to, even a small one.", "A link to one or two finished projects if you are applying for your first analyst job."],
    avoid: ["Listing tools without saying what you made with them.", "Sharing private company figures. A percentage is usually enough.", "Unexplained short forms. The first reader may work in HR."],
  },
  {
    slug: "teacher", who: "teacher", template: "metro", job: "Teacher",
    description: "A primary school teacher resume example with B.Ed, classroom results and volunteering. See what schools look for, then edit it as your own.",
    intro: "This one is for a primary teacher with four years of experience. It gives the classes, subjects and ages taught, then shows how the children improved.",
    why: ["The summary states the subjects and age group straight away.", "Reading results are given as a before and an after.", "Parents and other teachers appear, because schools hire for teamwork too.", "The reading club shows care beyond the timetable."],
    swaps: [["Taught English and maths", "Taught English and maths to 64 children across two classes"], ["Helped children read better", "Raised the share of children reading at grade level from 68% to 87% in one year"], ["Prepared teaching material", "Created picture cards that three other classes now use"]],
    skills: [["Teaching", "Lesson planning, classroom management, phonics, assessment"], ["Tools", "Google Classroom, Microsoft Office, Canva, smart boards"], ["With families", "Parent meetings, progress reports, support for extra needs"]],
    add: ["Your B.Ed or D.El.Ed, and CTET or state TET if you have passed one.", "The boards you have taught, such as CBSE, ICSE or a state board.", "Events, clubs or exams you organised."],
    avoid: ["Repeating normal duties such as taking attendance.", "Leaving out the classes and subjects you taught.", "Naming or describing individual pupils."],
  },
  {
    slug: "nurse", who: "nurse", template: "harbour", job: "Nurse",
    description: "A staff nurse resume example with five years on surgical and general wards. See how to show patient care, training and records, then edit it.",
    intro: "This one is for a registered nurse with five years on surgical and general wards. The ward, the number of patients and the clinical skills are easy to find.",
    why: ["Each job title includes the ward, so the experience is clear at once.", "Patients per shift shows the workload.", "Training new nurses and passing audits shows trust.", "Life support and infection control have their own section with dates."],
    swaps: [["Took care of patients", "Cared for 12 patients a shift before and after surgery"], ["Improved handovers", "Reduced late medication rounds by 30% with a new handover checklist"], ["Did paperwork", "Maintained records that passed two yearly audits"]],
    skills: [["Clinical", "Patient care, wound care, medication, IV therapy, vital signs"], ["Working with others", "Record keeping, handover, family communication"], ["Extra training", "Basic Life Support, infection control"]],
    add: ["Your nursing council registration, with the state. This example leaves it out, so add your own.", "The number of beds, the type of hospital and any special units.", "Languages you can use with patients."],
    avoid: ["Any detail that could identify a patient.", "Expired certificates without a renewal date.", "Leaving gaps unexplained. A short note such as “family care, 2023” is fine."],
  },
  {
    slug: "sales-manager", who: "sales", template: "studio", job: "Sales manager",
    description: "A sales manager resume example with nine years of experience: targets, team size and new accounts. See how to show results, then edit it.",
    intro: "This one is for a sales manager with nine years of experience selling through shops and dealers. Growth, targets and team size come first, since those are the first things a sales head looks for.",
    why: ["Growth is tied to a region and a time period, so it can be believed.", "Targets are given as a track record over 18 quarters.", "Accounts opened are followed by how many are still active.", "Trained people who now lead teams show management ability."],
    swaps: [["Increased sales", "Grew sales in the north region by 18% in one year"], ["Always met targets", "Achieved more than 100% of target in 14 of 18 quarters"], ["Handled dealers", "Opened 40 new dealer accounts, with 34 still active"]],
    skills: [["Sales", "Negotiation, dealer management, forecasting, key accounts"], ["Leading", "Hiring, coaching, target setting, territory planning"], ["Tools", "CRM, Excel, presentations"]],
    add: ["What you sold and to whom: shops, companies or families.", "Your region, and how many people reported to you.", "Awards, with what they were for."],
    avoid: ["Percentages without a time period or starting point.", "Words such as “dynamic” and “go-getter” in place of results.", "Sharing a past employer’s private revenue or client names."],
  },
  {
    slug: "accountant", who: "accountant", template: "summit", job: "Accountant",
    description: "An accountant resume example with GST, Tally, audits and month-end closing. See how to show accuracy in numbers, then edit it as your own.",
    intro: "This one is for a senior accountant with seven years in trading companies. It shows speed and accuracy: faster closing, on-time GST returns and overdue money recovered.",
    why: ["GST, month-end closing and audits are in the summary, where a recruiter looks first.", "The number of companies and suppliers shows the size of the work.", "On-time filing over four years is strong proof of reliability.", "Software has its own line, so Tally, Excel and SAP are easy to spot."],
    swaps: [["Did month-end closing", "Reduced month-end closing from nine days to four"], ["Followed up on payments", "Recovered 80% of invoices more than 90 days overdue"], ["Bank reconciliation", "Matched 600 bank entries a month across four accounts"]],
    skills: [["Accounting", "GST, TDS, month-end closing, reconciliation, budgeting, audits"], ["Tools", "Tally, Excel, SAP"], ["Working with others", "Auditors, suppliers, banks, management reports"]],
    add: ["The returns you have prepared yourself, such as GST or TDS.", "Turnover or number of entries, if you are allowed to share them.", "CA, CMA or other exams, including the stage you have cleared."],
    avoid: ["Saying “all accounts work”. Name the tasks.", "Spelling and number mistakes. They hurt more in this job than in most.", "Leaving out the software you use every day."],
  },
];
export const getExample = (slug: string) => EXAMPLES.find((e) => e.slug === slug);
