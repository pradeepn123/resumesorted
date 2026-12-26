import { Account } from "@/components/auth/Account";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { PageTop } from "@/components/site/PageTop";
import { hidden } from "@/lib/seo";
export const metadata = hidden("Account settings");
export default function Page() { return (<><SiteHeader /><main><PageTop title="Account settings" /><div className="wrap min-h-[50vh] !max-w-[680px] py-12"><Account /></div></main><SiteFooter /></>); }
