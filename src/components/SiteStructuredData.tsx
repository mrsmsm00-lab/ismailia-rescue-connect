import { SITE } from "../lib/site";
import { areas } from "../lib/areas";

const areaServed = [
  { "@type": "AdministrativeArea", name: "محافظة الإسماعيلية" },
  ...areas.map((area) => ({ "@type": "Place", name: area.name, url: SITE.domain + "/area/" + area.slug + "/" })),
];

const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      // A towing business that comes to the customer (no walk-in address), open around the clock.
      "@type": ["Organization", "AutomotiveBusiness", "EmergencyService"],
      "@id": SITE.domain + "/#organization",
      name: SITE.shortName,
      alternateName: [SITE.name, "مؤسسة احمد ابو مسلم"],
      url: SITE.domain + "/",
      logo: SITE.domain + "/winch-logo.png",
      image: SITE.domain + "/winch-logo.png",
      description: "ونش إنقاذ وسحب ونقل سيارات على مدار 24 ساعة في محافظة الإسماعيلية ومحور 30 يونيو والعاشر من رمضان والطرق الرئيسية.",
      telephone: "+20" + SITE.phones.main.slice(1),
      address: {
        "@type": "PostalAddress",
        addressLocality: "الإسماعيلية",
        addressRegion: "محافظة الإسماعيلية",
        addressCountry: "EG"
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59"
      },
      areaServed,
      contactPoint: [
        { "@type": "ContactPoint", telephone: "+20" + SITE.phones.main.slice(1), contactType: "emergency", areaServed: "EG", availableLanguage: ["Arabic"] },
        { "@type": "ContactPoint", telephone: "+20" + SITE.phones.roads.slice(1), contactType: "emergency", areaServed: "EG", availableLanguage: ["Arabic"], description: "الطرق السريعة ومحور 30 يونيو والعاشر من رمضان" }
      ]
    },
    {
      "@type": "WebSite",
      "@id": SITE.domain + "/#website",
      url: SITE.domain + "/",
      name: SITE.name,
      inLanguage: "ar-EG",
      publisher: { "@id": SITE.domain + "/#organization" }
    },
    {
      "@type": "Service",
      "@id": SITE.domain + "/#vehicle-recovery-service",
      name: "خدمة ونش إنقاذ وسحب السيارات",
      serviceType: "إنقاذ وسحب ونقل السيارات",
      provider: { "@id": SITE.domain + "/#organization" },
      areaServed,
      availableChannel: {
        "@type": "ServiceChannel",
        servicePhone: {
          "@type": "ContactPoint",
          telephone: "+201206188884",
          contactType: "customer service"
        }
      }
    }
  ]
};

export function SiteStructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph) }}
    />
  );
}
