import { PageTop } from "./PageTop";
import { SiteFooter, SiteHeader } from "./Chrome";
export const Legal = ({ title, parts }: { title: string; parts: [string, string][] }) => (<><SiteHeader /><main><PageTop title={title} /><div className="wrap !max-w-[760px] py-14">{parts.map(([h, t]) => <section key={h} className="mb-7"><h2 className="mb-1.5 text-xl font-bold">{h}</h2><p className="leading-relaxed">{t}</p></section>)}</div></main><SiteFooter /></>);
