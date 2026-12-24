import { auth, dbReady } from "@/lib/server/auth";
const handle = async (req: Request) => { await dbReady(); return auth.handler(req); };
export { handle as GET, handle as POST };
