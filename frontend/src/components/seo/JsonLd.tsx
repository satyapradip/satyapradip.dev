import { siteUrl } from "@/lib/site";
import { personalData as me } from "@/constants/personal";

export function JsonLd() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: me.name,
    jobTitle: me.role,
    description: me.tagline,
    url: siteUrl,
    image: siteUrl + "/signal/satyapradip.jpeg",
    sameAs: [me.contact.github, me.contact.linkedin],
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "Brainware University",
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(person).replace(/</g, "\\u003c"),
      }}
    />
  );
}
