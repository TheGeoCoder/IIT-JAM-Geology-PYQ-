import Link from "next/link";
import { MessageSquareText, ShieldCheck } from "lucide-react";
import { FeedbackForm } from "./form";
import "../community.css";

export const metadata={title:"Give feedback"};
export default function Feedback(){
  return <div className="wrap community feedback-layout">
    <div className="community-intro">
      <p className="kicker"><MessageSquareText size={17}/> Field notes</p>
      <h1>Help improve <em>Strata</em><span>.</span></h1>
      <p>Spot a problem in a paper? Have an idea for the next Visual Lab? Tell me what would help you study.</p>
      <p className="feedback-privacy"><ShieldCheck size={19}/> <span>Your note goes to the site owner. No name or email needed. <Link href="/privacy">Read the privacy policy</Link>.</span></p>
    </div>
    <FeedbackForm/>
  </div>;
}
