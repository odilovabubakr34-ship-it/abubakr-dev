import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <main className="login-wrap"><div className="login-card"><div className="section-kicker">404 / Not found</div><h1 style={{ fontSize: 54 }}>This page<br />is elsewhere.</h1><p>The page you’re looking for may have moved or may not exist.</p><Link className="button-primary" href="/" style={{ width: "fit-content" }}><ArrowLeft size={15} /> Back home</Link></div></main>;
}
