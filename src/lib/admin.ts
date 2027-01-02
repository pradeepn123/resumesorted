/** The people who may open /admin, from ADMIN_EMAILS. Nobody can when it is not set. */
export const isAdminEmail = (email: string) => (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.trim().toLowerCase());
export const GIFT = "gift_";
/** India time, whatever clock the server keeps. */
export const when = (t: number | Date, time = false) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", ...(time ? { hour: "numeric", minute: "2-digit" } : {}) }).format(t);
