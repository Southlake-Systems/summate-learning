import Link from "next/link";
import SmartLink from "@/components/site/SmartLink";

const PARTNER_URL = "https://www.ellow.io/launchpad";

const ready = [
  { title: "Work you can show", text: "A new deliverable on your GitHub every Friday." },
  { title: "Interview practice", text: "Coding problems and mock interviews in the weekly Interview Lab." },
  { title: "A reviewed profile", text: "Resume and LinkedIn feedback from HR and recruitment professionals." },
];

const launchpad = [
  { title: "Resume review", text: "AI analysis and HR professionals check your content, structure, keywords and ATS readiness." },
  { title: "LinkedIn profile review", text: "Clear, personal suggestions to help recruiters find you and see your strengths." },
  { title: "3 mock interviews", text: "Practise with experienced HR and recruitment professionals, and get personal feedback each time." },
  { title: "Job recommendations", text: "Suggestions for roles that fit your profile." },
  { title: "Recruiter connections", text: "For suitable roles, your profile goes to recruitment professionals in ellow's network." },
  { title: "Career manager and community", text: "A dedicated career manager, career webinars and the Launchpad community." },
];

const summate = [
  { title: "Weekly Interview Lab", text: "Coding and technical problems one week, mock interviews and resume work the next." },
];

const roles = [
  {
    course: "Forward Deployed Engineer",
    href: "/courses/ai-augmented-forward-deployed-engineer",
    jobs: ["Solutions, implementation or integration engineer", "Associate FDE", "Junior AI developer", "Full-stack or DevOps engineer"],
  },
  {
    course: "Full-Stack Developer",
    href: "/courses/ai-augmented-full-stack-developer",
    jobs: ["Junior full-stack developer", "Front-end developer", "Back-end developer", "Software engineer trainee"],
  },
  {
    course: "DevOps Engineer",
    href: "/courses/devops-engineering",
    jobs: ["DevOps engineer", "Cloud engineer", "Site reliability (SRE) trainee", "Build and release engineer"],
  },
];

export const placementSupportFaqs = [
  { q: "Who gets this support?", a: "Every learner, on all three courses, in the offline and online batches." },
  { q: "When do internship opportunities come up?", a: "Towards the end of the course, when you have project work to show." },
  { q: "How many mock interviews will I get?", a: "Three with HR and recruitment professionals through ellow Launchpad, plus regular practice in the weekly Interview Lab." },
  { q: "Does support stop when the course ends?", a: "No. Placement support continues after you finish." },
];

function Cards({ items, one }: { items: { title: string; text: string }[]; one?: boolean }) {
  return (
    <ul className={one ? "sip-grid sip-one" : "sip-grid"}>
      {items.map((c) => (
        <li key={c.title}>
          <h4>
            <svg className="sip-tick" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8.5l3.2 3L13 4.5" />
            </svg>
            {c.title}
          </h4>
          <p>{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

const css = `
.sip{--sip-teal:#1d5f6e;--sip-ink:#16343b;--sip-body:#47595f;--sip-line:#d9e6e4;--sip-mint:#a0dfb0;background:#f3faf8;color:var(--sip-body);padding:clamp(56px,8vw,104px) clamp(20px,3.2vw,32px);font-size:16px;line-height:1.6;scroll-margin-top:76px}
.sip *{box-sizing:border-box;margin:0}
.sip-in{max-width:1200px;margin:0 auto}
.sip h1,.sip h2,.sip h3,.sip h4{font-family:var(--font-display,"Bricolage Grotesque"),sans-serif;color:var(--sip-teal);letter-spacing:-.02em;text-wrap:balance}
.sip h1{font-size:clamp(32px,4.4vw,52px);line-height:1.08;font-weight:700;max-width:17em}
.sip p{text-wrap:pretty}
.sip-lead{margin-top:18px;max-width:60ch;font-size:17px}
.sip-work{margin-top:44px;background:var(--sip-teal);color:#e3f1ef;border-radius:28px;padding:clamp(26px,4vw,48px);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:clamp(28px,5vw,64px)}
.sip-work h3{color:#fff;font-size:clamp(26px,3vw,36px);line-height:1.12;font-weight:700}
.sip-work p{margin-top:14px;max-width:46ch}
.sip-work .sip-label{margin-top:0;color:#fff;font-weight:600;font-size:17px}
.sip-btn{display:inline-flex;align-items:center;min-height:48px;margin-top:24px;padding:0 26px;border-radius:999px;background:#f2a93b;color:#16343b;font-weight:600;text-decoration:none;transition:background .2s}
.sip-btn:hover{background:#ffbe5c}
.sip-btn+.sip-btn{margin-left:12px}
.sip-ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6)}
.sip-ghost:hover{background:rgba(255,255,255,.12)}
.sip a:focus-visible{outline:3px solid #f2a93b;outline-offset:3px}
.sip-ready{list-style:none;padding:0;margin-top:22px!important}
.sip-ready li{padding:18px 0;border-top:1px solid rgba(255,255,255,.22)}
.sip-ready li:first-child{border-top:0;padding-top:0}
.sip-ready li:last-child{padding-bottom:0}
.sip-ready h4{color:#fff;font-size:19px;line-height:1.3;font-weight:600}
.sip-ready p{margin-top:4px}
.sip-head{margin-top:clamp(52px,7vw,80px);display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px 48px}
.sip-head h3{font-size:clamp(26px,3vw,36px);line-height:1.12;font-weight:700}
.sip-head p{margin-top:12px;max-width:54ch}
.sip-partner{display:inline-flex;align-items:center;gap:12px;min-height:56px;padding:10px 22px;background:#fff;border:1px solid var(--sip-line);border-radius:18px;color:var(--sip-body);font-size:14px;text-decoration:none}
.sip-partner strong{color:var(--sip-ink);font-size:16px}
.sip-partner:hover{border-color:#46aba8}
.sip-grid{list-style:none;padding:0;margin-top:30px!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.sip-grid li{background:#fff;border:1px solid var(--sip-line);border-radius:24px;padding:24px}
.sip-grid h4{display:flex;align-items:center;gap:12px;font-size:19px;line-height:1.3;font-weight:600}
.sip-grid p{margin-top:12px;font-size:15.5px}
.sip-tick{flex:none;width:28px;height:28px;padding:6px;border-radius:50%;background:#e3f1ec;color:var(--sip-teal)}
.sip .sip-one{grid-template-columns:minmax(0,1fr);margin-top:20px!important}
.sip .sip-sub{margin-top:40px;font-size:24px;line-height:1.2;font-weight:700}
.sip .sip-far{margin-top:clamp(48px,6vw,68px)}
.sip-roles{margin-top:22px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 32px}
.sip-roles>div{border-top:3px solid #46aba8;padding-top:16px}
.sip-roles h4{font-size:19px;line-height:1.3;font-weight:600}
.sip-roles a{color:inherit;text-decoration:underline;text-decoration-color:#9fc9c4;text-underline-offset:4px}
.sip-roles a:hover{text-decoration-color:currentColor}
.sip-roles ul{list-style:none;padding:0;margin-top:10px}
.sip-roles li{padding:5px 0}
.sip-faq{margin-top:22px!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 48px}
.sip-faq dt{color:var(--sip-ink);font-weight:600;font-size:17px}
.sip-faq dd{margin-top:6px;max-width:52ch}
.sip-foot{margin-top:44px;max-width:88ch;font-size:14.5px}
@media(max-width:980px){.sip-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.sip-roles,.sip-faq{grid-template-columns:minmax(0,1fr)}.sip-btn+.sip-btn{margin:12px 0 0}.sip-btn{display:flex;justify-content:center}.sip-work{grid-template-columns:minmax(0,1fr)}.sip-grid{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.sip-btn{transition:none}}
`;

export default function InternshipsPlacements({
  applyHref,
  applyLabel,
  whatsappHref,
}: {
  applyHref: string;
  applyLabel: string;
  whatsappHref: string;
}) {
  return (
    <section id="placements" className="sip" aria-labelledby="sip-title">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="sip-in">
        <h1 id="sip-title">Internship opportunities and dedicated placement support.</h1>
        <p className="sip-lead">
          It is part of every Summate course, not an extra, and it continues after you finish. You practise for interviews each week while you build your portfolio.
        </p>

        <div className="sip-work" id="internships">
          <div>
            <h3>Internship opportunities, for real work experience.</h3>
            <p>Towards the end of your course, you get access to internship opportunities. By then you have a portfolio and interview practice behind you.</p>
            <SmartLink className="sip-btn" href={applyHref}>
              {applyLabel}
            </SmartLink>
            <SmartLink className="sip-btn sip-ghost" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Ask on WhatsApp
            </SmartLink>
          </div>
          <div className="sip-side">
            <p className="sip-label">What you will have ready to show employers</p>
            <ul className="sip-ready">
              {ready.map((r) => (
                <li key={r.title}>
                  <h4>{r.title}</h4>
                  <p>{r.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="sip-head">
          <div>
            <h3>Dedicated placement support</h3>
            <p>Offered to every learner, in collaboration with ellow Launchpad.</p>
          </div>
          <SmartLink className="sip-partner" href={PARTNER_URL} target="_blank" rel="noopener noreferrer">
            Our partner <strong>ellow Launchpad</strong>
          </SmartLink>
        </div>
        <Cards items={launchpad} />

        <h3 className="sip-sub">Plus, at Summate</h3>
        <Cards items={summate} one />

        <h3 className="sip-sub sip-far">Roles each course prepares you for</h3>
        <div className="sip-roles">
          {roles.map((r) => (
            <div key={r.course}>
              <h4>
                <Link href={r.href}>{r.course}</Link>
              </h4>
              <ul>
                {r.jobs.map((j) => (
                  <li key={j}>{j}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h3 className="sip-sub sip-far">Common questions</h3>
        <dl className="sip-faq">
          {placementSupportFaqs.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>

        <p className="sip-foot">
          ellow Launchpad is the career programme of ellow Technologies, an AI-native talent agency that works with large enterprises, global capability centres and funded startups. Summate director Jyothis Joseph is building ellow.io.
        </p>
      </div>
    </section>
  );
}
