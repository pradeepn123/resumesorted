/** Ready-made wording, written for this site. [brackets] mark what the person must fill in. */
export interface Role { name: string; match: RegExp; summary: string[]; points: string[]; skills: string }
export const ROLES: Role[] = [
  { name: "Frontend developer", match: /front|ui dev|react|web dev|shopify|theme/i, skills: "JavaScript, TypeScript, React, Next.js, HTML, CSS, Accessibility, Git",
    summary: ["Frontend developer with [number] years of experience building fast, accessible websites in [main technology]. I turn designs into clean components and care about how a page feels on a cheap phone."],
    points: ["Built [feature or page] in [technology], used by [number] people a month", "Cut page load time from [number]s to [number]s by [what you changed]", "Turned Figma designs into responsive pages for [number] clients", "Created a shared component library used by [number] teams", "Fixed accessibility issues across [number] pages to meet WCAG AA", "Reviewed code for a team of [number] and set up shared style rules"] },
  { name: "Backend developer", match: /back|api|java dev|python dev|node/i, skills: "Node.js, Python, Java, PostgreSQL, Redis, Docker, REST APIs, Git",
    summary: ["Backend developer with [number] years of experience designing APIs and data models in [main technology]. I like simple systems that are easy to run and easy to change."],
    points: ["Designed and built [number] REST endpoints serving [number] requests a day", "Reduced average response time from [number]ms to [number]ms by [what you changed]", "Migrated [system] from [old technology] to [new technology] without downtime", "Wrote automated tests that raised coverage from [number]% to [number]%", "Integrated [payment, email or other service] for [number] customers", "Resolved production issues on an on-call rota of [number] engineers"] },
  { name: "Full-stack developer", match: /full.?stack|software|developer|engineer|programmer|sde/i, skills: "JavaScript, TypeScript, React, Node.js, SQL, Docker, AWS, Git",
    summary: ["Full-stack developer with [number] years of experience taking features from idea to production in [main technologies]. Comfortable talking to users, writing the code and looking after it once it ships."],
    points: ["Shipped [feature] from design to release in [number] weeks", "Built an internal tool that saved the team [number] hours a week", "Led [number] developers to deliver [project] on time", "Automated releases, reducing deployment time from [number] to [number] minutes", "Improved [measure] by [number]% by [what you changed]", "Mentored [number] junior developers through code reviews and pairing"] },
  { name: "Student or intern", match: /student|intern|graduate|fresher|trainee/i, skills: "Python, Java, JavaScript, SQL, Git, Microsoft Excel, Teamwork, Presentation",
    summary: ["[Year] year [subject] student looking for an internship in [field]. I have built [number] projects outside class and learn new tools quickly."],
    points: ["Built [project] with [technology] as part of a team of [number]", "Completed a [number]-week internship working on [area]", "Presented [project] to an audience of [number] at [event]", "Organised [event] for [number] students with a budget of [amount]", "Won [prize] out of [number] entries at [competition]", "Taught [subject] to [number] younger students"] },
  { name: "Data analyst", match: /data|analyst|analytics|scien/i, skills: "SQL, Excel, Python, Power BI, Tableau, Statistics, Data cleaning, Reporting",
    summary: ["Data analyst with [number] years of experience turning [type of data] into decisions. I write clear SQL, build dashboards people open, and explain results without jargon."],
    points: ["Built a [topic] dashboard used by [number] people every week", "Automated a monthly report, saving [number] hours each time", "Analysed [number] records to find [what you learned]", "Improved forecast accuracy from [number]% to [number]%", "Presented findings that led to [decision or change]", "Reduced data errors by [number]% with automatic checks"] },
  { name: "QA and testing", match: /qa|test|quality/i, skills: "Manual testing, Selenium, Playwright, Postman, Jira, API testing, SQL, Bug reporting",
    summary: ["QA engineer with [number] years of experience testing [type of product]. I find the problems users would find first, and automate the checks nobody should repeat by hand."],
    points: ["Wrote [number] automated tests covering [area]", "Reduced bugs reaching customers by [number]%", "Cut the regression cycle from [number] days to [number]", "Tested [number] releases across web and mobile", "Created a bug report template adopted by [number] teams"] },
  { name: "Designer", match: /design|ux|graphic/i, skills: "Figma, Prototyping, User research, Wireframes, Design systems, Illustrator, Photoshop",
    summary: ["Designer with [number] years of experience making [type of product] easier to use. I start with research, test early and hand over files developers enjoy."],
    points: ["Redesigned [page or flow], raising completion by [number]%", "Interviewed [number] users to shape [product]", "Created a design system of [number] components", "Designed [number] campaigns for [client or brand]", "Delivered prototypes tested with [number] people"] },
  { name: "Project manager", match: /project|product man|scrum|program/i, skills: "Planning, Agile, Scrum, Jira, Budgeting, Risk management, Stakeholder communication",
    summary: ["Project manager with [number] years of experience delivering [type of project] on time. I keep plans short, risks visible and people informed."],
    points: ["Managed [number] projects worth [amount] in total", "Delivered [project] [number] weeks early", "Led a team of [number] across [number] locations", "Reduced overdue tasks by [number]% with weekly planning", "Handled reporting for [number] senior stakeholders"] },
  { name: "Sales and marketing", match: /sales|market|business dev|seo|account man/i, skills: "Lead generation, CRM, Negotiation, SEO, Google Analytics, Social media, Presentations",
    summary: ["[Sales or marketing] professional with [number] years of experience growing [type of business]. I set clear targets, follow up well and report honestly."],
    points: ["Achieved [number]% of target for [number] quarters in a row", "Won [number] new clients worth [amount]", "Increased website visits from [number] to [number] a month", "Managed an advertising budget of [amount]", "Trained [number] new team members"] },
  { name: "Customer support", match: /support|customer|service|call/i, skills: "Communication, Problem solving, Zendesk, CRM, Email support, Live chat, Patience",
    summary: ["Customer support specialist with [number] years of experience helping [type of customer]. I listen first, solve the problem once and write it down for the next person."],
    points: ["Resolved [number] customer requests a day by [phone, email or chat]", "Achieved a satisfaction score of [number]%", "Wrote [number] help articles that reduced repeat questions", "Trained [number] new agents", "Reduced average reply time from [number] to [number] hours"] },
  { name: "Teacher", match: /teach|tutor|lectur|professor/i, skills: "Lesson planning, Classroom management, Assessment, Curriculum design, Communication",
    summary: ["[Subject] teacher with [number] years of experience teaching ages [range]. I plan clear lessons and make sure quiet students are heard."],
    points: ["Taught [subject] to [number] students across [number] classes", "Improved average results from [number]% to [number]%", "Planned [number] lessons a week", "Organised [club or event] for [number] students", "Introduced [method or tool] adopted by [number] colleagues"] },
  { name: "Accounts and finance", match: /account|financ|audit|bank|tax/i, skills: "Tally, Excel, GST, Reconciliation, Budgeting, Financial reporting, Auditing",
    summary: ["Accountant with [number] years of experience in [area]. Careful with detail, on time at month end, and clear when explaining numbers."],
    points: ["Managed accounts for [number] clients", "Completed month-end closing within [number] days", "Reduced overdue invoices by [number]%", "Prepared tax returns for [number] businesses", "Saved [amount] a year by [what you changed]"] },
  { name: "Healthcare", match: /nurse|health|care|medic|pharm/i, skills: "Patient care, Record keeping, Medication, First aid, Teamwork, Communication",
    summary: ["[Role] with [number] years of experience in [ward or setting]. Calm under pressure, careful with records and kind to patients and families."],
    points: ["Handled care for [number] patients a shift", "Trained [number] new staff on [procedure]", "Maintained accurate records for [number] patients", "Improved [process], saving [number] minutes a shift", "Coordinated with [number] departments on discharge plans"] },
];
export const roleFor = (title: string) => ROLES.find((r) => r.match.test(title)) ?? ROLES[2];
export const DEGREES = ["B.Tech", "B.E.", "B.Sc", "B.Com", "B.A.", "BCA", "BBA", "M.Tech", "M.E.", "M.Sc", "MCA", "MBA", "M.Com", "M.A.", "Ph.D", "Diploma", "ITI", "Class XII", "Class X", "Bachelor's degree", "Master's degree", "Associate degree", "High school diploma"];
export const LEVELS = ["Native", "Fluent", "Advanced", "Intermediate", "Basic"];
/** Extra headings people often want; each becomes a custom section. */
export const EXTRAS = ["Awards", "Volunteering", "Publications", "Interests", "Memberships", "Software", "References"];
