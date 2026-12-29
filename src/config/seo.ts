// One place for identity and page metadata. "K" is an initial, not a surname: never expand it or add a familyName.
const url = import.meta.env.SITE; // set in astro.config.mjs

export const site = {
  name: "Kumaresan K",
  givenName: "Kumaresan",
  alternateNames: ["Kumaresan", "kuman002"],
  jobTitle: "Associate Software Developer",
  description:
    "Backend and cloud engineer working with Node.js, TypeScript, NestJS, PostgreSQL and AWS, with a focus on applied AI.",
  locale: "en_US",
  portrait: `${url}/Kumaresan%20K.jpg`,
  shareImage: {
    url: `${url}/og.png`,
    width: 1200,
    height: 630,
    alt: "Kumaresan K — Backend & Cloud Systems Engineer",
  },
  github: "https://github.com/kuman002",
  linkedin: "https://www.linkedin.com/in/kumaresan-k-4289452b4",
  certificates: [
    { name: "Machine Learning for Data Science Projects", date: "2026-03", shown: "March 2026" },
    { name: "Enterprise Data Science in Practice", date: "2026-02", shown: "February 2026" },
    { name: "Data Fundamentals", date: "2025-09", shown: "September 2025" },
  ],
};

export interface PageMeta {
  title: string;
  description: string;
  /** Date of the last real content change. The sitemap shows it, so don't touch it for styling. */
  updated: string;
}

export const pages = {
  "/": {
    title: "Kumaresan K | Backend & Cloud Engineer",
    description:
      "Official portfolio of Kumaresan K, a backend and cloud engineer specializing in Node.js, TypeScript, NestJS, PostgreSQL and AWS.",
    updated: "2026-12-29",
  },
  "/about/": {
    title: "About Kumaresan K | Associate Software Developer",
    description:
      "Who Kumaresan K is: an Associate Software Developer in India working on Node.js, PostgreSQL and AWS backends, with a data science degree.",
    updated: "2026-12-29",
  },
  "/projects/": {
    title: "Projects by Kumaresan K | Backend & Applied AI",
    description:
      "Open source projects by Kumaresan K, with case studies on a PostgreSQL RAG chatbot, an offline voice assistant and a LangGraph agent backend.",
    updated: "2026-12-29",
  },
} satisfies Record<string, PageMeta>;

export interface Crumb {
  name: string;
  path: string;
}

type Schema = Record<string, unknown>;

const ref = (id: string) => ({ "@id": `${url}/#${id}` });
export const personRef = ref("person");

const person = {
  "@type": "Person",
  ...personRef,
  name: site.name,
  givenName: site.givenName,
  alternateName: site.alternateNames,
  url: `${url}/`,
  image: site.portrait,
  jobTitle: site.jobTitle,
  description: site.description,
  worksFor: { "@type": "Organization", name: "Meyi Cloud Solutions Private Limited" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Annamalai University" },
  knowsAbout: [
    "Backend engineering",
    "Cloud engineering",
    "Node.js",
    "TypeScript",
    "NestJS",
    "PostgreSQL",
    "Amazon Web Services",
    "Retrieval-augmented generation",
  ],
  hasCredential: site.certificates.map(({ name, date }) => ({
    "@type": "EducationalOccupationalCredential",
    name,
    credentialCategory: "certificate",
    dateCreated: date,
    recognizedBy: { "@type": "Organization", name: "IBM" },
  })),
  mainEntityOfPage: ref("webpage"),
  sameAs: [site.github, site.linkedin],
};

const website = {
  "@type": "WebSite",
  ...ref("website"),
  url: `${url}/`,
  name: site.name,
  alternateName: site.alternateNames,
  inLanguage: "en",
  publisher: personRef,
};

/** The JSON-LD for one page. Every page repeats the same Person and WebSite, joined by @id. */
export function pageGraph(
  page: PageMeta & { url: string; isProfile: boolean; crumbs: Crumb[]; schema: Schema[] },
) {
  const id = `${page.url}#webpage`;
  const breadcrumbId = `${page.url}#breadcrumb`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": page.isProfile ? "ProfilePage" : "WebPage",
        "@id": id,
        url: page.url,
        name: page.title,
        description: page.description,
        inLanguage: "en",
        dateModified: page.updated,
        isPartOf: ref("website"),
        ...(page.isProfile ? { mainEntity: personRef } : { author: personRef }),
        ...(page.crumbs.length && { breadcrumb: { "@id": breadcrumbId } }),
      },
      person,
      website,
      ...(page.crumbs.length
        ? [
            {
              "@type": "BreadcrumbList",
              "@id": breadcrumbId,
              itemListElement: page.crumbs.map((crumb, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: crumb.name,
                item: url + crumb.path,
              })),
            },
          ]
        : []),
      ...page.schema.map((item) => ({ ...item, mainEntityOfPage: { "@id": id } })),
    ],
  };
}
