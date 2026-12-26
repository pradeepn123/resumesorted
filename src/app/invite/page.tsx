import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { InvitePage } from "@/components/site/Invite";
import { PageTop } from "@/components/site/PageTop";
import { REWARDS } from "@/lib/rewards";
import { seo } from "@/lib/seo";
export const metadata = seo({ title: "Invite friends", description: `Share your link. For each friend who joins, you both get ${REWARDS.perFriend}% off a download.`, path: "/invite" });
export default function Page() { return (<><SiteHeader /><main><PageTop title="Invite friends, pay less">Share your link. When a friend joins, you both get points off a download.</PageTop><InvitePage /></main><SiteFooter /></>); }
