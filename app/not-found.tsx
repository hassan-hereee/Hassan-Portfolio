import Link from "next/link";
import { Particles } from "@/components/Particles";
import { ArrowLeft } from "lucide-react";
export default function NotFound() {
  return (
    <div className="wrap page-head missing">
      <div className="mode-display">
        <h1>404</h1>
        <Particles label="404" />
      </div>
      <p>I couldn’t find that page.</p>
      <Link href="/" className="text-link">
        <ArrowLeft size={18} /> Return home
      </Link>
    </div>
  );
}
