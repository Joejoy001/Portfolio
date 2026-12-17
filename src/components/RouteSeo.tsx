import { useEffect } from "react";
import { useLocation } from "../lib/router";
import { useContent } from "../lib/store";
import { getServiceLanding, serviceHubMeta, serviceLandings } from "../lib/servicePages";

const LEGACY_TITLE = "Joseph Ayomide — AI Automation Specialist";
const LEGACY_LAGOS_TITLE = "AI Automation Specialist in Lagos, Nigeria | Ayomide Joseph";
const LEGACY_DESCRIPTION =
  "AI Automation Specialist and Workflow Strategist. I help businesses build systems that remove repetitive work and scale without extra effort.";
const LEGACY_LAGOS_DESCRIPTION =
  "AI automation specialist in Lagos, Nigeria. I build n8n workflows, AI agents and CRM systems that reduce manual work and help teams grow.";
function cleanText(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function snippet(value: string, max = 158) {
  const text = cleanText(value);
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.65 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function setMeta(name: string, value: string, kind: "name" | "property" = "name") {
  const attribute = kind === "property" ? "property" : "name";
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.append(element);
  }
  element.content = value;
}

function setCanonical(url: string | null) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!url) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.append(element);
  }
  element.href = url;
}

export function RouteSeo() {
  const { pathname } = useLocation();
  const content = useContent();

  useEffect(() => {
    const { identity, about, contact, projects, services, seo } = content;
    const siteUrl = (seo.siteUrl || window.location.origin).replace(/\/+$/, "");
    const locationLabel = identity.location || "Nigeria";
    const country = /\bnigeria\b/i.test(locationLabel)
      ? "Nigeria"
      : locationLabel.split(",").at(-1)?.trim() || locationLabel;
    const defaultHomeDescription = `Based in ${country}, I work remotely worldwide building n8n workflows, AI agents and CRM automations that reduce manual work for growing teams.`;
    const canonical = `${siteUrl}${pathname === "/" ? "/" : pathname}`;
    const personId = `${siteUrl}/#person`;
    const websiteId = `${siteUrl}/#website`;
    const project = pathname.startsWith("/portfolio/")
      ? projects.find((item) => item.slug === pathname.slice("/portfolio/".length))
      : undefined;
    const service = pathname.startsWith("/services/")
      ? getServiceLanding(pathname.slice("/services/".length))
      : undefined;
    const isServicesHub = pathname === "/services";
    const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
    const isKnown = pathname === "/" || pathname === "/about" || pathname === "/portfolio" || pathname === "/contact" || isServicesHub || Boolean(project) || Boolean(service);

    let title = seo.title || `${identity.role} in ${country} | ${identity.name}`;
    let description = seo.description || defaultHomeDescription;
    let schemaType = "WebPage";

    if (title === LEGACY_TITLE || title === LEGACY_LAGOS_TITLE) title = `${identity.role} in ${country} | ${identity.name}`;
    if (description === LEGACY_DESCRIPTION || description === LEGACY_LAGOS_DESCRIPTION) description = defaultHomeDescription;

    if (pathname === "/about") {
      title = `About ${identity.name} | ${identity.role}`;
      description = about.intro.join(" ");
      if (!/remote|worldwide/i.test(description)) description += " Based in Nigeria, I work remotely with clients worldwide.";
      schemaType = "AboutPage";
    } else if (pathname === "/portfolio") {
      title = `AI Automation Projects & Case Studies | ${identity.name}`;
      description = `Explore real-world n8n workflows, AI agents, CRM automations and business systems built by ${identity.name}. See the problem, approach and outcome behind each project.`;
      schemaType = "CollectionPage";
    } else if (pathname === "/contact") {
      title = `Remote AI Automation Specialist in ${country} | ${identity.name}`;
      description = contact.intro;
      if (!/remote|worldwide/i.test(description)) description += " Based in Nigeria, available to work remotely worldwide.";
      schemaType = "ContactPage";
    } else if (isServicesHub) {
      title = serviceHubMeta.title;
      description = serviceHubMeta.description;
      schemaType = "CollectionPage";
    } else if (service) {
      title = service.metaTitle.replaceAll("Ayomide Joseph", identity.name);
      description = service.metaDescription;
    } else if (project) {
      title = `${project.title} | AI Automation Case Study by ${identity.name}`;
      description = project.overview || project.problem;
    } else if (isAdmin) {
      title = `Admin | ${identity.name}`;
      description = "Private site administration.";
    } else if (!isKnown) {
      title = `Page not found | ${identity.name}`;
      description = "The page you requested could not be found.";
    }

    const metaDescription = snippet(description);
    const noIndex = isAdmin || !isKnown;
    const pageCanonical = noIndex ? null : canonical;
    const configuredImage = seo.ogImage || identity.heroImage || "/portraits/hero.webp";
    const imagePath = configuredImage.startsWith("asset:") ? "/portraits/hero.webp" : configuredImage;
    const imageUrl = /^(https?:)?\/\//i.test(imagePath)
      ? imagePath
      : new URL(imagePath.startsWith("/") ? imagePath : `/${imagePath}`, `${siteUrl}/`).href;

    document.title = title;
    setMeta("description", metaDescription);
    setMeta("robots", noIndex ? "noindex, nofollow" : "index, follow");
    setCanonical(pageCanonical);

    if (pageCanonical) {
      setMeta("og:title", title, "property");
      setMeta("og:description", metaDescription, "property");
      setMeta("og:type", project ? "article" : "website", "property");
      setMeta("og:url", pageCanonical, "property");
      setMeta("og:site_name", identity.name, "property");
      setMeta("og:image", imageUrl, "property");
      setMeta("og:image:alt", `${identity.name} — ${identity.role}`, "property");
      setMeta("twitter:card", "summary_large_image");
      setMeta("twitter:title", title);
      setMeta("twitter:description", metaDescription);
      setMeta("twitter:image", imageUrl);
    }

    const graph: Record<string, unknown>[] = [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${siteUrl}/`,
        name: identity.name,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: identity.name,
        jobTitle: identity.role,
        description: defaultHomeDescription,
        homeLocation: { "@type": "Country", name: country },
        url: `${siteUrl}/`,
        image: imageUrl,
        sameAs: contact.links
          .filter((link) => (link.kind === "linkedin" || link.kind === "upwork") && link.href.startsWith("https://"))
          .map((link) => link.href),
        knowsAbout: [...new Set([
          ...(seo.keywords || "AI automation, n8n, workflow automation, AI agents, CRM automation")
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean),
          "AI automation specialist",
          "no-code and low-code automation",
          "AI integration development",
          "n8n workflow automation",
          "AI chatbots",
          "voice agents",
          "CRM and lead automation",
        ])],
      },
    ];

    if (!noIndex) {
      graph.push({
        "@type": schemaType,
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: title,
        description: metaDescription,
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        about: { "@id": personId },
        ...(project
          ? { mainEntity: { "@id": `${canonical}#case-study` } }
          : service
            ? { mainEntity: { "@id": `${canonical}#service` } }
            : isServicesHub
              ? { mainEntity: { "@id": `${canonical}#service-list` } }
              : {}),
      });

      if (pathname === "/") {
        for (const service of services.items) {
          graph.push({
            "@type": "Service",
            name: service.title,
            description: service.desc,
            serviceType: service.title,
            provider: { "@id": personId },
          });
        }
      }

      if (isServicesHub) {
        graph.push({
          "@type": "ItemList",
          "@id": `${canonical}#service-list`,
          name: "AI automation services",
          numberOfItems: serviceLandings.length,
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          itemListElement: serviceLandings.map((landing, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: landing.title,
            url: `${siteUrl}/services/${landing.slug}`,
          })),
        });
      }

      if (service) {
        graph.push(
          {
            "@type": "Service",
            "@id": `${canonical}#service`,
            name: service.title,
            serviceType: service.title,
            description: metaDescription,
            url: canonical,
            provider: { "@id": personId },
          },
          {
            "@type": "FAQPage",
            "@id": `${canonical}#faq`,
            url: canonical,
            name: `${service.title} FAQs`,
            isPartOf: { "@id": `${canonical}#webpage` },
            about: { "@id": `${canonical}#service` },
            mainEntity: service.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          },
        );
      }

      if (isServicesHub || service) {
        graph.push({
          "@type": "BreadcrumbList",
          "@id": `${canonical}#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/services` },
            ...(service ? [{ "@type": "ListItem", position: 3, name: service.title, item: canonical }] : []),
          ],
        });
      }

      if (project) {
        graph.push({
          "@type": "CreativeWork",
          "@id": `${canonical}#case-study`,
          name: project.title,
          description: metaDescription,
          author: { "@id": personId },
          mainEntityOfPage: { "@id": `${canonical}#webpage` },
          keywords: project.tools.join(", "),
        });
      }
    }

    let structuredData = document.getElementById("site-structured-data") as HTMLScriptElement | null;
    if (!structuredData) {
      structuredData = document.createElement("script");
      structuredData.id = "site-structured-data";
      structuredData.type = "application/ld+json";
      document.head.append(structuredData);
    }
    structuredData.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  }, [pathname, content]);

  return null;
}
