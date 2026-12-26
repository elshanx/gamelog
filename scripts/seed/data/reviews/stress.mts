import type { ReviewSet } from "../types.mts";

const paragraph =
  "I want to write down everything I remember before it fades, because I know I will pretend later that I liked it less than I did. ";

export const longReview = Array.from({ length: 90 }, (_, index) => `${index + 1}. ${paragraph}`)
  .join("\n\n")
  .slice(0, 10000);

export const stressReviews: Record<string, ReviewSet> = {
  wwwwwwwwwwwwwwwwwwwwwwwwwwwwww: { slug: "elden-ring", reviews: [[5, "en", "W".repeat(600)]] },
  emoji_party: { slug: "stardew-valley", reviews: [[10, "en", "🌾🐔🐄🎣".repeat(40)]] },
  html_injector: { slug: "hollow-knight", reviews: [[1, "en", "<script>alert(document.cookie)</script>\n<img src=x onerror=alert(1)>\n<a href=\"javascript:alert(2)\">click</a> &lt;not escaped&gt;"]] },
  rtl_player: { slug: "cyberpunk-2077", reviews: [[9, "ar", "لعبة رائعة (بعد التحديثات). أنهيتها مرتين: مرة كـ Nomad ومرة كـ Corpo. التقييم 9/10!\n\nThe ending in Arabic and English في نفس الفقرة."]] },
  zalgo_zed: { slug: "celeste", reviews: [[7, "en", "g̷̛̺o̸̝͘o̶̹̔d̵̙̈ ̸̰̔g̵̣̈a̸̰͝m̵̞̒e̷͇͗ ".repeat(12)]] },
  line_breaker: { slug: "outer-wilds", reviews: [[8, "en", "Line one.\n\n\n\n\n\n\n\nLine two after a lot of nothing.\n\n\n\n\n\nEnd."]] },
  supercalifragilistic: { slug: "grand-theft-auto-vi", reviews: [[10, "en", "My full clip archive: https://videos.example.test/u/supercalifragilisticexpialidocious/grand-theft-auto-vi/every-single-pelican-encounter-ranked-from-worst-to-best?quality=2160p&autoplay=1&list=all"]] },
  bartholomew_featherstonehaugh: { slug: "elden-ring", reviews: [[10, "en", longReview]] },
};
