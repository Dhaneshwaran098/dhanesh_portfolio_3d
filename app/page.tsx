import PortfolioExperience from "@/components/ui/PortfolioExperience";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/data/site";
import { GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Dhaneshwaran",
      inLanguage: "en",
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: SITE_URL,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Dhaneshwaran",
      url: SITE_URL,
      jobTitle: "Full Stack Developer",
      affiliation: { "@type": "CollegeOrUniversity", name: "Rajalakshmi Engineering College" },
      knowsAbout: ["Full stack web development", "Cyber security", "Python", "JavaScript", "Node.js", "Three.js"],
      sameAs: [GITHUB_URL, LINKEDIN_URL].filter(Boolean),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c") }}
      />
      <PortfolioExperience />
    </>
  );
}
