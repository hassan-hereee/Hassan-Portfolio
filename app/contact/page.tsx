import { Inquiry } from "@/components/Inquiry";
import { CopyEmail, LocalTime } from "@/components/Shell";
import { PageTitle } from "@/components/PageTitle";
import { meta, email } from "@/lib/site";

export const metadata = meta(
  "/contact",
  "Contact",
  "Get in touch with Hassan Irfan to discuss a product, a development role or an engineering collaboration.",
);
export default function Contact() {
  return (
    <div className="wrap contact duo">
      <div className="page-head">
        <PageTitle title={"Get in\ntouch"} />
        <p>Tell me what you’re building, where you are in the process and how I can help.</p>
        <div className="email-row">
          <a href={"mailto:" + email}>{email}</a>
          <CopyEmail />
        </div>
        <LocalTime />
      </div>
      <Inquiry />
    </div>
  );
}
