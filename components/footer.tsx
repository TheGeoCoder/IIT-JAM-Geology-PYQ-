import { ArrowUp, ArrowUpRight, Compass, Pickaxe } from "lucide-react";
import { creator } from "@/lib/creator";
import { Crystal } from "./crystal";
import { MotionPreference } from "./motion-preference";
import Link from "next/link";
import "./footer.css";

const marks = {
  LinkedIn: <path d="M3 8h4v13H3zM5 2a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 1 1 5 2Zm5 6h3.8v1.8a4.4 4.4 0 0 1 4-2.1c3.5 0 4.2 2.3 4.2 5.6V21h-4v-7c0-1.7-.3-2.9-1.9-2.9-2 0-2.1 1.7-2.1 3.2V21h-4z"/>,
  GitHub: <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.57.1.78-.25.78-.55v-2.12c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.28-1.67-1.28-1.67-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.73.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.4-5.26 5.68.42.36.78 1.06.78 2.14v3.11c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>,
  Facebook: <path d="M14.4 22v-9h3.1l.5-3.6h-3.6V7.1c0-1.2.4-1.9 1.9-1.9H18V2.1a26 26 0 0 0-2.8-.2c-3 0-5 1.8-5 5.1v2.4H7V13h3.2v9z"/>,
  Instagram: <><g stroke="currentColor" strokeWidth="2" fill="none">
    <rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/>
  </g><circle cx="17.6" cy="6.5" r="1.2"/></>,
  X: <path fillRule="evenodd" d="M2 3h6.5l4.9 6.6L19.2 3h2.3l-7 8L22 21h-6.5l-5.3-7.1L4 21H1.7l7.4-8.5zM5.4 4.7l11 14.6h2.2L7.7 4.7z"/>,
};

function publicUrl(value: string) {
  if (!URL.canParse(value)) return;
  const url = new URL(value);
  if (url.protocol === "https:") return url.href;
}

export function Footer() {
  const portfolio = publicUrl(creator.portfolio);
  const profiles = (Object.keys(marks) as Array<keyof typeof marks>).map(name => ({
    name, url: publicUrl(creator.social[name]),
  }));
  const hasProfiles = profiles.some(profile => profile.url);
  return <footer className="creator-footer" id="creator">
    <div className="wrap">
      <div className="creator-main">
        <div className="creator-credit">
          <Crystal/>
          <div>
            <p className="creator-label"><Pickaxe size={15}/> {creator.name ? "BSc Geology student" : "Behind Strata"}</p>
            <h2>Built by <em>{creator.name || "a geology student"}</em><span>.</span></h2>
            <p className="creator-bio">Stay consistent, trust your pace, and I hope it helps you get where you want to be.</p>
          </div>
        </div>
        <div className="creator-links">
          <p className="creator-label">{hasProfiles ? "Connect with me" : "Social profiles · Coming soon"}</p>
          <ul className="creator-socials" aria-label="Social profiles">
            {profiles.map(({name, url}) => {
              const label = <>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="currentColor">{marks[name]}</svg>
                <span className={name === "X" ? "sr-only" : undefined}>{name}</span>
              </>;
              return <li key={name}>
                {url ? <a href={url} aria-label={name} title={name} target="_blank" rel="noopener noreferrer">{label}</a> :
                  <span>{label}{hasProfiles && <small>Coming soon</small>}</span>}
              </li>;
            })}
          </ul>
          {portfolio ?
            <a className="creator-portfolio" href={portfolio} target="_blank" rel="noopener noreferrer">
              <Compass size={20}/> Visit my portfolio <ArrowUpRight size={18}/>
            </a> :
            <p className="creator-portfolio"><Compass size={20}/> My portfolio <small>Coming soon</small></p>}
        </div>
      </div>
      <div className="creator-base">
        <span><strong>Strata</strong> · Independent study resource</span>
        <div className="creator-policies">
          <Link href="/feedback">Give feedback</Link>
          <Link href="/privacy">Privacy &amp; analytics</Link>
        </div>
        <MotionPreference/>
        <a href="#top">Back to top <ArrowUp size={16}/></a>
      </div>
    </div>
  </footer>;
}
