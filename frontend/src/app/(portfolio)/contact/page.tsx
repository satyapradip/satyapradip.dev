import { Title, Wave } from "@/components/signal/shared";
import { Contact } from "@/components/signal/Contact";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "Get in touch",
  "/contact",
  "Contact me about software and web development roles. I’m based in Kolkata and open to relocating.",
);
export default function ContactPage() {
  return (
    <>
      <div className="mast">
        <Title>Get in touch</Title>
        <Wave />
      </div>
      <Contact />
    </>
  );
}
