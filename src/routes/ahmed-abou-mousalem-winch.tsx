import { createFileRoute, Link } from "@tanstack/react-router";
import { Article, CtaBanner } from "../components/Sections";
import { SITE } from "../lib/site";

export const Route = createFileRoute("/ahmed-abou-mousalem-winch")({
  head: () => ({
    meta: [
      { title: "مؤسسة احمد ابو مسلم — ونش إنقاذ سيارات | ونش العمار" },
      {
        name: "description",
        content: "مؤسسة احمد ابو مسلم لخدمات ونش إنقاذ السيارات بالإسماعيلية — خبرة واحترافية على مدار 24 ساعة. اتصل 01206188884.",
      },
      { property: "og:title", content: "مؤسسة احمد ابو مسلم — ونش إنقاذ سيارات | ونش العمار" },
      { property: "og:description", content: "مؤسسة احمد ابو مسلم — خبرة واحترافية في إنقاذ السيارات بالإسماعيلية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: SITE.domain + "/ahmed-abou-mousalem-winch/" }],
  }),
  component: AhmedAbouMousalem,
});

function AhmedAbouMousalem() {
  return (
    <>
      <Article>
        <h1 className="text-3xl font-extrabold leading-relaxed md:text-4xl">مؤسسة احمد ابو مسلم — ونش إنقاذ سيارات الإسماعيلية</h1>
        <p>
          مؤسسة احمد ابو مسلم هي الاسم الذي يقف خلف خدمات ونش العمار لإنقاذ السيارات في الإسماعيلية.
          بخبرة سنوات في مجال سحب ونقل السيارات، بنينا سمعتنا على الثقة والسرعة والاحترافية في التعامل
          مع كل حالة.
        </p>
        <p>
          نؤمن أن خدمة ونش الإنقاذ ليست مجرد نقل سيارة من مكان لآخر، بل هي مسؤولية كاملة عن سلامة
          سيارتك وراحتك. لذلك نستثمر باستمرار في أحدث المعدات وتدريب فريق العمل لنقدم خدمة تليق
          بعملائنا في الإسماعيلية وجميع المدن والطرق المرتبطة بها.
        </p>
        <h3>قيمنا</h3>
        <ul>
          <li>الأمان أولاً — سيارتك تصل بدون أي خدش.</li>
          <li>الشفافية — السعر متفق عليه قبل بدء الخدمة.</li>
          <li>السرعة — أقرب ونش إليك يتحرك فورًا.</li>
          <li>الاحترام — تعامل راقٍ مع كل عميل في أي وقت.</li>
        </ul>
        <h2>أين نعمل؟</h2>
        <p>
          نغطي مدينة الإسماعيلية ومراكزها، والعاشر من رمضان، ومحور 30 يونيو، والطرق السريعة بينها.
          تفاصيل كل منطقة وأرقامها في صفحة <Link to="/areas/" className="font-bold text-primary">مناطق التغطية</Link>، ونصائح التعامل مع
          الأعطال قبل وصول الونش في <Link to="/articles/" className="font-bold text-primary">مقالات ونش العمار</Link>.
        </p>
        <p>للتواصل مع مؤسسة احمد ابو مسلم — ونش العمار: {SITE.phones.main} على مدار 24 ساعة.</p>
      </Article>
      <CtaBanner title="مؤسسة احمد ابو مسلم — في خدمتك 24 ساعة" />
    </>
  );
}
