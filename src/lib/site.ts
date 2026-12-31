export const SITE = {
  name: "ResumeSorted",
  tagline: "The resume builder for everyone",
  /** Shown to everyone on the contact, privacy, terms and refund pages. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "pradeepkumar.neginhal@gmail.com",
};
/** The Jobs page, its links, its search and what the privacy page says about it. Hidden until the Adzuna plan is paid for: change this to true to bring it all back. */
export const JOBS_ON: boolean = false;
