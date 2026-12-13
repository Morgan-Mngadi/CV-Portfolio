export type ArticleTextLink = {
  text: string;
  href: string;
};

export type ArticleParagraph = string | {
  text: string;
  links?: ArticleTextLink[];
  quote?: boolean;
};

export type ArticleSection = {
  id: string;
  heading: string;
  paragraphs: ArticleParagraph[];
  takeaway?: string;
  notice?: string;
  bullets?: string[];
  numberedSteps?: string[];
  imageBlocks?: ArticleImage[];
  imageLayout?: string;
  imageCarousel?: ArticleImageCarousel;
  video?: ArticleVideo;
  chart?: ArticleChart;
  indexationChart?: ArticleIndexationChart;
  aiFindings?: ArticleAiFinding[];
  comparisonTable?: ArticleComparisonTable;
  flowDiagram?: ArticleFlowDiagram;
  flowDiagramAfterParagraph?: number;
  calculationPanel?: ArticleCalculationPanel;
  pieChartGroup?: ArticlePieChartGroup;
  inlineBullets?: {
    afterParagraph: number;
    items: string[];
  };
  imagePlaceholder?: string;
  closingParagraphs?: ArticleParagraph[];
  subsections?: ArticleSubsection[];
  scoreCards?: ArticleScoreCard[];
  preferredSourcesCta?: {
    domain: string;
    label: string;
    description: string;
  };
  link?: {
    href: string;
    label: string;
  };
  links?: {
    href: string;
    label: string;
  }[];
};

export type ArticleSubsection = {
  heading: string;
  paragraphs: ArticleParagraph[];
  bullets?: string[];
  numberedSteps?: string[];
};

export type ArticleScoreCard = {
  value: string;
  label: string;
  description: string;
  source?: string;
};

export type ArticleIndexationChart = {
  indexedPages: number;
  notIndexedPages: number;
  sourceLabel: string;
};

export type ArticleAiFinding = {
  status: "Overstated claim" | "Unsupported assumption" | "Partially accurate";
  context?: string;
  claim: string;
  correction: string;
  link?: {
    href: string;
    label: string;
  };
};

export type ArticleImage = {
  src: string;
  alt: string;
  caption: string;
};

export type ArticleImageCarousel = {
  title: string;
  description: string;
  images: ArticleImage[];
};

export type ArticleVideo = {
  src: string;
  poster?: string;
  title: string;
  description: string;
  caption: string;
};

export type ArticleComparisonTable = {
  columns: string[];
  rows: string[][];
};

export type ArticleFlowDiagram = {
  label: string;
  title: string;
  steps: {
    title: string;
    detail: string;
  }[];
};

export type ArticleCalculationPanel = {
  label: string;
  title: string;
  note: string;
  rows: {
    label: string;
    calculation: string;
    result: string;
  }[];
  totalLabel: string;
  totalCalculation: string;
  total: string;
};

export type ArticlePieChartGroup = {
  label: string;
  title: string;
  charts: {
    title: string;
    total: string;
    segments: {
      label: string;
      value: number;
      displayValue: string;
    }[];
  }[];
};

export type ArticleChart = {
  title: string;
  subtitle: string;
  axisLabel: string;
  sourceLabel: string;
  highlightedLabels?: string[];
  rows: {
    label: string;
    value: number;
  }[];
};

export type ArticleFaq = {
  question: string;
  answer: string;
};

export type Article = {
  slug: string;
  title: string;
  metaTitle?: string;
  socialImage?: string;
  heroAnswer?: {
    answer: string;
    explanation: string;
  };
  excerpt: string;
  metaDescription?: string;
  category: string;
  date: string;
  readTime: string;
  archived?: boolean;
  sections: ArticleSection[];
  faqs: ArticleFaq[];
};

type ArticleInput = Omit<Article, "readTime"> & {
  readTime?: string;
};

const WORDS_PER_MINUTE = 200;

const countWords = (text: string) => text.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*/g)?.length ?? 0;

export const articleParagraphText = (paragraph: ArticleParagraph) =>
  typeof paragraph === "string" ? paragraph : paragraph.text;

const calculateReadTime = (article: ArticleInput) => {
  const visibleText: string[] = [article.title, article.excerpt];

  if (article.heroAnswer) {
    visibleText.push(article.heroAnswer.answer, article.heroAnswer.explanation);
  }

  article.sections.forEach((section) => {
    visibleText.push(section.heading, ...section.paragraphs.map(articleParagraphText));
    if (section.takeaway) visibleText.push(section.takeaway);
    if (section.notice) visibleText.push(section.notice);
    visibleText.push(...(section.bullets ?? []));
    visibleText.push(...(section.inlineBullets?.items ?? []));
    visibleText.push(...(section.numberedSteps ?? []));
    visibleText.push(...(section.closingParagraphs ?? []).map(articleParagraphText));
    section.subsections?.forEach((subsection) => {
      visibleText.push(subsection.heading, ...subsection.paragraphs.map(articleParagraphText));
      visibleText.push(...(subsection.bullets ?? []), ...(subsection.numberedSteps ?? []));
    });
    section.scoreCards?.forEach((card) => {
      visibleText.push(card.value, card.label, card.description, card.source ?? "");
    });
    if (section.preferredSourcesCta) {
      visibleText.push(section.preferredSourcesCta.label, section.preferredSourcesCta.description);
    }

    section.imageBlocks?.forEach((image) => {
      visibleText.push(image.caption);
    });

    if (section.imageCarousel) {
      visibleText.push(section.imageCarousel.title, section.imageCarousel.description);
      section.imageCarousel.images.forEach((image) => visibleText.push(image.alt, image.caption));
    }

    if (section.video) {
      visibleText.push(section.video.title, section.video.description, section.video.caption);
    }

    if (section.chart) {
      visibleText.push(section.chart.title, section.chart.subtitle, section.chart.axisLabel, section.chart.sourceLabel);
      section.chart.rows.forEach((row) => visibleText.push(row.label, String(row.value)));
    }

    if (section.indexationChart) {
      visibleText.push(
        `${section.indexationChart.indexedPages} indexed pages`,
        `${section.indexationChart.notIndexedPages} not indexed pages`,
        section.indexationChart.sourceLabel,
      );
    }

    section.aiFindings?.forEach((finding) => {
      visibleText.push(finding.status, finding.context ?? "", finding.claim, finding.correction, finding.link?.label ?? "");
    });

    if (section.flowDiagram) {
      visibleText.push(section.flowDiagram.label, section.flowDiagram.title);
      section.flowDiagram.steps.forEach((step) => visibleText.push(step.title, step.detail));
    }

    if (section.calculationPanel) {
      visibleText.push(
        section.calculationPanel.label,
        section.calculationPanel.title,
        section.calculationPanel.note,
        section.calculationPanel.totalLabel,
        section.calculationPanel.totalCalculation,
        section.calculationPanel.total,
      );
      section.calculationPanel.rows.forEach((row) => visibleText.push(row.label, row.calculation, row.result));
    }

    if (section.pieChartGroup) {
      visibleText.push(section.pieChartGroup.label, section.pieChartGroup.title);
      section.pieChartGroup.charts.forEach((chart) => {
        visibleText.push(chart.title, chart.total);
        chart.segments.forEach((segment) => visibleText.push(segment.label, segment.displayValue));
      });
    }

    if (section.imagePlaceholder) {
      visibleText.push(section.imagePlaceholder);
    }

    if (section.comparisonTable) {
      visibleText.push(...section.comparisonTable.columns);
      section.comparisonTable.rows.forEach((row) => visibleText.push(...row));
    }

    if (section.link) {
      visibleText.push(section.link.label);
    }

    section.links?.forEach((link) => visibleText.push(link.label));
  });

  article.faqs.forEach((faq) => {
    visibleText.push(faq.question, faq.answer);
  });

  const minutes = Math.max(1, Math.ceil(countWords(visibleText.join(" ")) / WORDS_PER_MINUTE));
  return `${minutes} min read`;
};

const withCalculatedReadTime = (article: ArticleInput): Article => ({
  ...article,
  readTime: calculateReadTime(article),
});

const ARTICLE_INPUTS: ArticleInput[] = [
  {
    slug: "google-preferred-sources",
    title: "Google’s Preferred Sources: What It Is and Why Publishers Should Adopt It",
    metaTitle: "Google Preferred Sources: A Guide for Publishers | Morgan Mngadi",
    socialImage: "/morgan-author.png",
    excerpt:
      "Google’s Preferred Sources turns reader loyalty into personalised search visibility. Here is what it means for readers, publishers and SEO teams.",
    metaDescription:
      "Learn what Google Preferred Sources is, who it is for, why publishers should adopt it, and how to add a direct source-preferences link.",
    category: "AI Search",
    date: "Aug 2026",
    sections: [
      {
        id: "what-is-google-preferred-sources",
        heading: "What Is Google’s Preferred Sources Feature?",
        paragraphs: [
          "Google’s Preferred Sources is a personalisation feature that lets people choose the websites and publishers they want to see more often in Search. It adds an explicit reader preference to the signals Google already uses to decide which fresh and relevant content to display.",
          "Once a source is selected, its relevant articles may appear more frequently in Top Stories, in a dedicated ‘From your sources’ area, or with a Preferred badge. Google has also extended these labels to AI Overviews and AI Mode where those experiences are available.",
          "This is not a universal ranking boost. A selection affects that reader’s personalised experience, and the publisher must still produce fresh content that is relevant to the query.",
        ],
        takeaway: "Preferred Sources is best understood as a user-controlled personalisation signal rather than a conventional site-wide ranking factor.",
        scoreCards: [
          {
            value: "2×",
            label: "Click-through likelihood",
            description: "Google says readers are twice as likely to click through after marking a website as a Preferred Source.",
            source: "Google, May 2026",
          },
          {
            value: "345K+",
            label: "Sources selected",
            description: "More than 345,000 unique websites had been selected by readers when Google expanded the feature into AI Search.",
            source: "Google, May 2026",
          },
        ],
      },
      {
        id: "who-is-it-for",
        heading: "Who Is Preferred Sources For?",
        paragraphs: [
          "Preferred Sources connects two audiences: people who want more control over their search experience and publishers that want to deepen an existing reader relationship.",
        ],
        subsections: [
          {
            heading: "For readers",
            paragraphs: [
              "Readers can make trusted local, specialist or independent publications more visible when those sources have something relevant to say. It reduces dependence on algorithmic guesswork without removing other viewpoints from the results.",
            ],
            bullets: [
              "People who regularly return to particular publications.",
              "Readers looking for local or specialist reporting.",
              "People who want to identify familiar sources inside AI-generated search experiences.",
            ],
          },
          {
            heading: "For publishers and creators",
            paragraphs: [
              "The opportunity extends beyond major newsrooms. Local publishers, trade journals, independent journalists, specialist blogs and brands with active editorial teams can all benefit when they publish timely, original material.",
              "Google only accepts a domain or subdomain as a source. A publication at news.example.com can be eligible independently, while a directory such as example.com/news cannot be selected separately from its parent domain.",
            ],
          },
        ],
      },
      {
        id: "why-adopt-preferred-sources",
        heading: "Why Would a Publisher Adopt It?",
        paragraphs: [
          "Preferred Sources gives publishers a practical way to translate earned loyalty into greater visibility for the people most likely to value their work.",
        ],
        subsections: [
          {
            heading: "Strengthen the direct audience relationship",
            paragraphs: [
              "A newsletter subscription or social follow connects a reader to a publisher within one channel. Preferred Sources adds Google Search to that relationship and gives an already-engaged reader another route back to the publication.",
            ],
          },
          {
            heading: "Create an opportunity for smaller publications",
            paragraphs: [
              "Niche and local publishers may not have the brand recognition of a national outlet, but they can have stronger expertise or community trust. The feature allows that loyalty to influence an individual reader’s results.",
            ],
          },
          {
            heading: "Improve visibility in AI-led search",
            paragraphs: [
              "Preferred labels can make a chosen publisher easier to identify within AI Overviews and AI Mode. This does not remove the risk of zero-click searches, but it gives trusted sources a clearer visual route to the reader.",
            ],
          },
        ],
      },
      {
        id: "how-readers-use-it",
        heading: "How Readers Select a Preferred Source",
        paragraphs: [
          "A signed-in reader can open Google’s source preferences page, search for a publication and add it to their list. They may also open the preference controls from the star beside Top Stories when that feature appears.",
          "The button below uses Google’s official deep-link format and takes the reader directly to this website in Google’s preference interface.",
        ],
        preferredSourcesCta: {
          domain: "morgan-mngadi-portfolio.online",
          label: "Add this site on Google",
          description: "Add Morgan Mngadi as a Google Preferred Source to see more relevant articles in your personalised search experience.",
        },
      },
      {
        id: "how-publishers-implement-it",
        heading: "How Publishers Can Implement Preferred Sources",
        paragraphs: [
          "There is no special application or structured-data property required simply to become selectable. Implementation consists of checking eligibility, creating Google’s direct preference link and making the invitation useful to readers.",
        ],
        subsections: [
          {
            heading: "1. Confirm the publication is eligible",
            paragraphs: [
              "Search for the domain in Google’s source preferences tool. If it does not appear, check that Google can crawl and index the site and that the publication consistently releases fresh content with clear titles, dates, authorship and canonical URLs.",
            ],
          },
          {
            heading: "2. Build the direct Google link",
            paragraphs: [
              "Use https://google.com/preferences/source?q=example.com and replace example.com with the eligible domain or subdomain. Test the completed link while signed in to a Google account.",
            ],
          },
          {
            heading: "3. Place the call to action in context",
            paragraphs: [
              "Add the CTA near other audience actions: below an article, beside sharing controls, in a newsletter or on a subscription confirmation page. Returning and subscribed readers are stronger candidates than first-time visitors because they already understand the publication’s value.",
            ],
          },
          {
            heading: "4. Keep publishing timely, distinctive work",
            paragraphs: [
              "Being selected does not guarantee exposure. Relevance, freshness, crawlability and editorial quality still determine whether an article is eligible to appear for a particular search.",
            ],
          },
          {
            heading: "5. Measure the campaign carefully",
            paragraphs: [
              "Track clicks on the CTA and monitor returning organic visitors, search traffic to timely articles and engagement from Google referrals. Google does not provide publishers with a simple public count of their selectors, so avoid attributing every later Google visit to this feature.",
            ],
          },
        ],
      },
      {
        id: "what-it-cannot-do",
        heading: "What Preferred Sources Cannot Do",
        paragraphs: [
          "Preferred Sources should complement SEO and audience development, not replace them. It cannot guarantee Top Stories inclusion, make irrelevant content rank, repair indexing problems or create a universal ranking advantage.",
          "Google also makes clear that adding a promotional button is optional. The button helps readers find and select a site; it is not an eligibility requirement.",
        ],
        bullets: [
          "It cannot override relevance or freshness.",
          "It cannot compensate for weak technical foundations or poor editorial quality.",
          "It cannot replace newsletters, subscriptions or other owned audience channels.",
          "It cannot force a reader to retain a source in their preferences.",
        ],
      },
      {
        id: "loyalty-not-a-shortcut",
        heading: "A Loyalty Signal, Not an SEO Shortcut",
        paragraphs: [
          {
            text: "Google’s announcement expanding Preferred Sources into AI Search reflects a broader change in search. As industry analysis has observed, audience preference is becoming more explicit. Readers gain more control over the publications they encounter, while publishers gain another way to turn trust into personalised visibility.",
            links: [
              {
                text: "Google’s announcement expanding Preferred Sources into AI Search",
                href: "https://blog.google/products-and-platforms/products/search/original-high-quality-content-search/",
              },
              {
                text: "industry analysis",
                href: "https://www.searchenginejournal.com/googles-preferred-sources-feature-is-now-a-global-seo-signal/573591/",
              },
            ],
          },
          {
            text: "Google’s Preferred Sources documentation explains the mechanics; the sensible strategy is straightforward: make the site technically accessible, publish timely and distinctive work, and ask satisfied readers to add it as a Preferred Source. The button is the easy part. The lasting advantage comes from producing work people actively choose to see again.",
            links: [
              {
                text: "Google’s Preferred Sources documentation",
                href: "https://developers.google.com/search/docs/appearance/preferred-sources",
              },
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is Preferred Sources a Google ranking factor?",
        answer: "It is a user-controlled personalisation signal, not a universal site-wide ranking boost. A selected source may appear more prominently for that reader when its content is fresh and relevant.",
      },
      {
        question: "Does a publisher need special structured data to participate?",
        answer: "No. Google says the promotional links and buttons are optional. The website must be discoverable in the source preferences tool, while normal crawlability, indexation and content quality remain important.",
      },
      {
        question: "Can any page be added as a Preferred Source?",
        answer: "No. Google supports eligible domains and subdomains, not individual subdirectories or article URLs.",
      },
      {
        question: "Where can Preferred Sources appear?",
        answer: "Selected sources can be highlighted in Top Stories and may also receive Preferred labels in AI Overviews and AI Mode where those products are available.",
      },
    ],
  },
  {
    slug: "how-much-revenue-did-organic-search-contribute",
    title: "When the CEO Asks, ‘How Is SEO Doing?’, Talk About Revenue",
    metaTitle: "How Much Revenue Did Organic Search Contribute? | Morgan Mngadi",
    excerpt:
      "A practical framework for translating organic leads into estimated revenue contribution and comparing SEO with other digital channels.",
    metaDescription:
      "Learn how to estimate organic search revenue contribution for lead-generation businesses and compare SEO with other digital channels.",
    category: "Measurement",
    date: "Aug 2026",
    sections: [
      {
        id: "answer-the-commercial-question",
        heading: "Answer the Commercial Question",
        paragraphs: [
          {
            text: "SEO reports often focus on rankings, impressions, clicks, organic traffic, and leads. These metrics are useful for understanding what is happening within the channel, but they are rarely the answer a CEO, board member, or shareholder is looking for.",
            links: [
              {
                text: "rankings, impressions, clicks, organic traffic, and leads",
                href: "/blog/seo-metrics-that-businesses-care-about",
              },
            ],
          },
          {
            text: "When senior leadership asks, ‘How is SEO doing?’, the underlying question is usually commercial: how much did organic search contribute to the business?",
            quote: true,
          },
          "A useful answer might be: organic search contributed an estimated R2.5 million in revenue potential this month, compared with R1.8 million from paid search and R900,000 from paid social. That gives leadership something they can evaluate alongside the other digital channels.",
          "The goal is not to discard rankings, traffic, or leads. Those metrics explain how SEO performance changed. Revenue contribution explains why that performance matters to the business.",
        ],
      },
      {
        id: "ecommerce-attribution-is-easier",
        heading: "Why Ecommerce Revenue Attribution Is Easier",
        paragraphs: [
          "For ecommerce businesses, connecting organic search to revenue is relatively straightforward. A customer arrives through organic search, purchases a product online, and completes the transaction within a measurable digital journey.",
          "Analytics and ecommerce platforms can then report organic transactions, revenue, average order value, conversion rate, and revenue by product or landing page.",
          "Attribution is never perfect. A customer may interact with several channels before purchasing, and consent or tracking limitations can obscure parts of the journey. Even so, the online transaction creates a direct revenue event that can be measured.",
          "Lead-generation businesses have a more difficult problem because the website usually captures the enquiry but not the final sale.",
        ],
      },
      {
        id: "the-lead-generation-gap",
        heading: "The Lead-Generation Attribution Gap",
        paragraphs: [
          "In automotive, tertiary education, financial services, property, and many other sectors, the website generates a lead. The actual transaction happens later through a salesperson, dealership, admissions team, call centre, or another offline process.",
          "An SEO report might say that organic search generated 150 leads this month. That shows how much demand the channel generated, but it does not show what that demand was potentially worth.",
          "The ideal solution is an integrated CRM and sales process in which every lead retains its original channel, landing page, product, and lead type. The lead can then be matched with a completed sale or enrolment and the associated revenue.",
          "Many businesses do not yet have that end-to-end connection. Until they do, a transparent commercial model can help bridge the gap between an organic lead and its potential revenue contribution.",
        ],
      },
      {
        id: "model-organic-revenue-contribution",
        heading: "How to Model Organic Revenue Contribution",
        paragraphs: [
          "When verified sales data is unavailable, businesses can estimate the potential revenue associated with organic leads. The model uses historical business performance to estimate how many leads are likely to become customers rather than treating every lead as completed revenue.",
          "This gives leadership a commercial estimate that can be compared with other digital channels, provided the same definitions and attribution rules are applied consistently.",
        ],
        numberedSteps: [
          "Group organic leads by the product, programme, or service they relate to.",
          "Separate the lead types because a general enquiry may convert differently from a test-drive booking, application, or quotation request.",
          "Apply the historically agreed conversion rate for each lead type.",
          "Estimate the resulting sales, enrolments, or customers.",
          "Multiply those outcomes by an agreed product value, tuition value, or average transaction value.",
          "Combine the results to estimate organic search's total revenue contribution.",
        ],
        flowDiagram: {
          label: "Commercial Contribution Pipeline",
          title: "From Organic Discovery to Estimated Revenue",
          steps: [
            { title: "Organic Search", detail: "The channel that generated the visit" },
            { title: "Product or Programme", detail: "Suzuki Swift, BCom, or another offering" },
            { title: "Lead Type", detail: "Enquiry, test drive, application, or quote" },
            { title: "Conversion Rate", detail: "The historically agreed rate for that lead" },
            { title: "Estimated Customers", detail: "Expected sales or enrolments" },
            { title: "Commercial Value", detail: "Average sale, tuition, or service value" },
            { title: "Revenue Contribution", detail: "The estimated value attributed to the channel" },
          ],
        },
        flowDiagramAfterParagraph: 0,
      },
      {
        id: "collect-commercial-context-with-gtm",
        heading: "Use GTM to Collect Commercial Context",
        paragraphs: [
          {
            text: "Google Tag Manager can add the product, programme, lead type, and indicative price to each lead event before it is sent to GA4. Instead of recording only that a form was submitted, the event can explain what the person enquired about and the commercial context of that enquiry.",
            links: [
              {
                text: "Google Tag Manager",
                href: "/blog/how-to-create-gtm-tags-for-leads",
              },
            ],
          },
          "For example, an event named generate_lead could include parameters such as:",
          "An automotive enquiry might send product_name as Suzuki Swift, lead_type as test_drive, product_value as 250000, and currency as ZAR.",
          "A tertiary education enquiry could send programme_name as BCom, lead_type as course_enquiry, and product_value as 70000.",
          "The best collection method depends on how the website exposes its product and pricing data. The data layer is usually the most reliable option because the development team can provide clean values at the moment the lead action occurs. Other methods can work when a data-layer implementation is not yet available.",
        ],
        inlineBullets: {
          afterParagraph: 1,
          items: [
            "lead_type",
            "product_name",
            "product_category",
            "product_value",
            "currency",
            "form_id",
            "page_url",
          ],
        },
        flowDiagram: {
          label: "Measurement Data Flow",
          title: "From Website Interaction to Executive Reporting",
          steps: [
            { title: "Website", detail: "A user submits an enquiry or books a test drive" },
            { title: "GTM", detail: "Variables collect the lead, product, and price context" },
            { title: "GA4", detail: "The event and its parameters are recorded" },
            { title: "CRM", detail: "Lead status and verified outcomes are connected" },
            { title: "Commercial Model", detail: "Conversion rates and values fill remaining gaps" },
            { title: "Looker Studio", detail: "Channel contribution reaches the executive report" },
          ],
        },
        closingParagraphs: [
          "Where possible, send an unformatted numeric value such as 250000 rather than text such as ‘From R250,000’. Send the currency separately, and decide whether the value represents list price, average selling value, annual tuition, or another agreed measure.",
          "The GA4 event tag can pass these GTM variables as event parameters. Parameters used for reporting should then be registered in GA4 as custom dimensions or custom metrics where required. Test the event in GTM Preview and GA4 DebugView to confirm that it fires once, carries the correct product and value, and does not expose personal information.",
          "This richer event data does not prove that a sale occurred. It creates the product-level lead data needed to apply historical conversion rates, connect leads with CRM outcomes, and estimate revenue contribution by organic search and the other digital channels.",
        ],
      },
      {
        id: "automotive-example",
        heading: "An Automotive Revenue Contribution Example",
        paragraphs: [
          "Suppose organic search generates 20 Enquire Now leads and 10 test-drive bookings for the Suzuki Swift. These actions should not automatically receive the same value. Someone who books a test drive may historically be more likely to purchase than someone who submits a general enquiry.",
          "The business can apply its agreed sales conversion rate to each lead type, calculate the estimated number of sales, and multiply that result by the agreed commercial value of the Suzuki Swift.",
          "The same calculation can then be repeated for the Suzuki Fronx, Jimny, and every other model on the website. Instead of reporting one total lead number, the business can see which vehicles generated demand and how much revenue that demand may represent.",
        ],
        calculationPanel: {
          label: "Worked Example",
          title: "Suzuki Swift Estimated Revenue Contribution",
          note: "Illustrative assumptions only. Replace these rates and values with figures agreed by the business.",
          rows: [
            { label: "Enquire Now", calculation: "20 leads × 5% conversion rate", result: "1 estimated sale" },
            { label: "Test Drive", calculation: "10 bookings × 15% conversion rate", result: "1.5 estimated sales" },
            { label: "Estimated Sales", calculation: "1 + 1.5", result: "2.5 estimated sales" },
          ],
          totalLabel: "Estimated Revenue Contribution",
          totalCalculation: "2.5 estimated sales × R250,000 average vehicle value",
          total: "R625,000",
        },
        closingParagraphs: [
          "This is a different level of SEO reporting. It moves the conversation from channel metrics to commercial modelling by product.",
        ],
      },
      {
        id: "not-all-leads-equal",
        heading: "Not All Leads Have the Same Commercial Value",
        paragraphs: [
          "A major weakness in lead-generation reporting is that it often treats every lead as commercially equal. Twenty leads for a R500,000 vehicle are not equivalent to 20 leads for a R200,000 vehicle.",
          "Lead intent matters too. A brochure download, general enquiry, and test-drive booking may have very different probabilities of becoming a sale.",
          "Revenue contribution should therefore reflect the product or service, the lead type, its historical conversion probability, and its average commercial value. This helps the business identify not only which channel generated the most leads, but which channel generated the most valuable demand.",
        ],
      },
      {
        id: "tertiary-education-example",
        heading: "A Tertiary Education Revenue Contribution Example",
        paragraphs: [
          "The same framework can be used by universities, colleges, and other education providers. Consider a BCom that receives 40 organic enquiries. With a historical enquiry-to-enrolment rate of 15%, those enquiries represent six estimated enrolments. At annual tuition of R70,000, the estimated first-year revenue contribution is R420,000.",
          "Now consider a Diploma in IT that receives 30 organic enquiries. At a historical conversion rate of 20%, it also represents six estimated enrolments. With tuition of R55,000, its estimated first-year revenue contribution is R330,000.",
          "Across those two programmes, organic search generated an estimated R750,000 in first-year revenue potential. The institution can repeat the calculation across all programmes to estimate the channel's total contribution.",
          "The value definition must remain consistent. If the institution uses first-year tuition, it should do so across every programme. If it uses expected student lifetime value, that methodology should be documented and applied consistently.",
        ],
        comparisonTable: {
          columns: ["Programme", "Organic Enquiries", "Conversion Rate", "Estimated Enrolments", "Estimated First-Year Revenue"],
          rows: [
            ["BCom", "40", "15%", "6", "R420,000"],
            ["Diploma in IT", "30", "20%", "6", "R330,000"],
            ["Combined", "70", "—", "12", "R750,000"],
          ],
        },
      },
      {
        id: "compare-digital-channels",
        heading: "Compare SEO With Other Digital Channels",
        paragraphs: [
          "The model becomes most useful when it is applied consistently across digital channels. Leadership can then compare organic search, paid search, paid social, email, and other sources using the same commercial language.",
          {
            text: "In my Looker Studio dashboards, I filter GA4 data using Session default channel group set to Organic Search. This is a session-scoped channel definition, so the organic total includes Bing and other recognised organic search engines rather than representing Google alone.",
            links: [
              {
                text: "Looker Studio dashboards",
                href: "/blog/looker-studio-dashboards-for-reporting",
              },
            ],
          },
          "A channel that generates the most leads may not generate the greatest commercial value. Its leads may relate to lower-value products or have a lower likelihood of converting. Comparing estimated sales and revenue contribution reveals a different picture from lead volume alone.",
        ],
        pieChartGroup: {
          label: "Digital Channel Comparison",
          title: "Lead Volume Does Not Always Reflect Commercial Contribution",
          charts: [
            {
              title: "Lead Share by Channel",
              total: "550 Leads",
              segments: [
                { label: "Organic Search", value: 150, displayValue: "150" },
                { label: "Paid Search", value: 120, displayValue: "120" },
                { label: "Paid Social", value: 200, displayValue: "200" },
                { label: "Email", value: 80, displayValue: "80" },
              ],
            },
            {
              title: "Estimated Sales Share",
              total: "64 Sales",
              segments: [
                { label: "Organic Search", value: 22, displayValue: "22" },
                { label: "Paid Search", value: 18, displayValue: "18" },
                { label: "Paid Social", value: 10, displayValue: "10" },
                { label: "Email", value: 14, displayValue: "14" },
              ],
            },
            {
              title: "Estimated Revenue Share",
              total: "R6.3m",
              segments: [
                { label: "Organic Search", value: 2500000, displayValue: "R2.5m" },
                { label: "Paid Search", value: 1800000, displayValue: "R1.8m" },
                { label: "Paid Social", value: 900000, displayValue: "R900k" },
                { label: "Email", value: 1100000, displayValue: "R1.1m" },
              ],
            },
          ],
        },
        closingParagraphs: [
          "This kind of comparison is only credible when each channel uses the same definitions, attribution window, conversion data, and revenue methodology.",
        ],
      },
      {
        id: "contribution-not-ownership",
        heading: "Revenue Contribution Is Not Revenue Ownership",
        paragraphs: [
          "Marketing channels rarely operate independently. A customer might discover a brand through organic search, return through paid social, open an email, search for the brand directly, and then submit an enquiry before completing the purchase offline.",
          "The channel that receives credit depends on the organisation's attribution model. Last-click attribution may credit the final measurable interaction, first-click attribution may credit discovery, and a multi-touch model may divide credit across the journey.",
          "This is also why I use Session default channel group rather than First user default channel group when comparing channels in Looker Studio. First user identifies the channel that originally acquired the person and keeps that acquisition source attached as they return.",
          {
            text: "Session reporting identifies the channel associated with the current visit, making it more useful for comparing traffic, leads, and revenue during a reporting period. It still does not solve multi-touch attribution; it provides a session-level view of contribution.",
            quote: true,
          },
          "SEO reporting should therefore avoid implying that organic search single-handedly created or owns all attributed revenue. A more accurate description is revenue attributed to or influenced by organic search under the organisation's agreed attribution model.",
        ],
      },
      {
        id: "label-estimates-clearly",
        heading: "Label Estimated Revenue Clearly",
        paragraphs: [
          "If the revenue figure is based on leads, historical conversion rates, and average product values, it is not verified revenue. It is estimated revenue contribution, modelled revenue potential, or expected commercial value.",
          "That distinction should be visible in the report. A modelled figure is only as credible as its assumptions, including historical conversion rates, lead-quality standards, average transaction values, duplicate-lead handling, attribution rules, and the period over which revenue is measured.",
          "Marketing, sales, and finance should agree on these inputs and review them as prices and conversion performance change. Where CRM and financial data become available, estimated outcomes should be replaced with verified sales, enrolments, and revenue.",
        ],
      },
      {
        id: "calculate-estimated-seo-roi",
        heading: "Calculate Estimated SEO ROI",
        paragraphs: [
          "Revenue contribution should be the main commercial outcome in the report. Once that value has been established, it can also be compared with the SEO investment to provide an estimated return on investment.",
          {
            text: "For an agency, making revenue contribution and ROI visible can be the difference between a client staying or leaving. It can also influence whether retainer hours are reduced, maintained, or increased.",
            quote: true,
          },
          "When clients can see the commercial value associated with organic search, both sides have stronger evidence for deciding whether to protect the investment, expand the scope, or redirect effort. That creates a clearer path to profitable growth for the client and the agency.",
          "If the revenue contribution is modelled rather than verified, the ROI must also be described as estimated or modelled. The calculation is only as credible as the conversion rates, product values, attribution rules, and other assumptions beneath it.",
        ],
        calculationPanel: {
          label: "Worked Example",
          title: "Estimated SEO Return on Investment",
          note: "This is a revenue-based, modelled ROI example. Replace the estimated revenue and SEO cost with figures agreed by the business.",
          rows: [
            {
              label: "Estimated Organic Revenue",
              calculation: "Modelled revenue contribution",
              result: "R2,500,000",
            },
            {
              label: "SEO Investment",
              calculation: "Monthly SEO cost",
              result: "R75,000",
            },
            {
              label: "Estimated Net Return",
              calculation: "R2,500,000 − R75,000",
              result: "R2,425,000",
            },
          ],
          totalLabel: "Estimated SEO ROI",
          totalCalculation: "(R2,500,000 − R75,000) ÷ R75,000 × 100",
          total: "3,233%",
        },
        closingParagraphs: [
          "Where reliable margin data is available, using gross profit or contribution margin instead of revenue will provide a more financially rigorous view of return.",
        ],
      },
      {
        id: "build-report-layers",
        heading: "Build the Report in Layers",
        paragraphs: [
          "Different audiences need different levels of information.",
          {
            text: "The executive layer should lead with estimated or verified organic revenue contribution, performance against other digital channels, change over time, and the most important commercial opportunities or risks.",
            quote: true,
          },
          "The marketing layer can explain lead volume, conversion rates, lead quality, product performance, landing pages, and brand versus non-brand demand.",
          "The SEO layer can then provide the diagnostic detail: rankings, impressions, clicks, click-through rates, technical health, and content performance. These metrics still matter because they explain why commercial performance changed, but they should support the commercial answer rather than replace it.",
        ],
      },
      {
        id: "answer-the-ceo",
        heading: "What the Answer to the CEO Could Sound Like",
        paragraphs: [
          "Instead of saying, ‘Organic traffic increased by 18%, and we now rank in the top three positions for 42 keywords,’ give leadership an answer tied to business performance.",
          {
            text: "Organic search generated 150 leads and an estimated R2.5 million in revenue potential this month. It represented 40% of the revenue attributed to digital lead-generation channels, compared with 29% from paid search and 14% from paid social. Vehicle-model pages produced most of the organic contribution, with the Suzuki Swift example showing how that value can be modelled at product level.",
            quote: true,
          },
        ],
        closingParagraphs: [
          "The supporting SEO metrics can then explain how that result was achieved.",
        ],
      },
      {
        id: "make-seo-business-reporting",
        heading: "Make SEO Reporting Business Reporting",
        paragraphs: [
          "The purpose of this framework is not to manufacture certainty where none exists. It is to make organic search's commercial contribution more visible.",
          "Ecommerce businesses can often connect a channel directly to online transactions. Lead-generation businesses usually need CRM integration or a carefully governed model to bridge the distance between a website enquiry and an offline sale.",
          "Until verified end-to-end attribution is available, a transparent model is more useful than stopping at lead volume. When the CEO or shareholders ask how SEO is doing, the answer should connect organic search with the language used to evaluate the rest of the business: organic search contributed an estimated R X to revenue, represented X% of digitally attributed commercial value, and performed as follows compared with our other channels.",
          "That is the point at which SEO reporting becomes business reporting.",
        ],
      },
    ],
    faqs: [
      {
        question: "How Do You Measure SEO Revenue for a Lead-Generation Business?",
        answer:
          "Connect organic leads to verified CRM sales where possible. If that data is unavailable, group leads by product and lead type, apply agreed historical conversion rates, and multiply the estimated outcomes by a consistent commercial value.",
      },
      {
        question: "Is Estimated Organic Revenue the Same as Verified Revenue?",
        answer:
          "No. Revenue based on historical conversion rates and average values is a modelled estimate. Verified revenue requires the original organic lead to be connected with a completed transaction and its actual value.",
      },
      {
        question: "Why Should SEO Be Compared With Other Digital Channels?",
        answer:
          "A consistent channel comparison helps leadership understand where digital demand and commercial value are coming from, rather than assessing SEO through rankings, traffic, or lead volume in isolation.",
      },
      {
        question: "Should All Organic Leads Have the Same Value?",
        answer:
          "No. Their expected value should reflect the product or programme, the type of lead, its historical probability of converting, and the agreed value of the resulting sale or enrolment.",
      },
    ],
  },
  {
    slug: "can-ai-recommend-you-for-a-job-portfolio-indexation",
    title: "Can AI Recommend You for a Job? Why Your Portfolio Needs to Be Indexed",
    metaTitle: "Can AI Recommend You for a Job? | Morgan Mngadi",
    heroAnswer: {
      answer: "Yes, but only from the evidence it can find.",
      explanation:
        "An indexed portfolio gives AI systems more context about your work, thinking and results than a CV alone. The quality of the recommendation depends on the quality and accuracy of that evidence.",
    },
    excerpt:
      "A CV compresses your career. A portfolio expands it. Indexation makes that deeper evidence discoverable to recruiters, clients, collaborators, search engines, and AI systems.",
    metaDescription:
      "Learn why an indexed portfolio helps recruiters and AI search discover your case studies, expertise, impact, and professional thinking.",
    category: "AI Search",
    date: "Aug 2026",
    sections: [
      {
        id: "a-cv-compresses-a-portfolio-expands",
        heading: "A CV Compresses Your Career. A Portfolio Expands It.",
        paragraphs: [
          "A CV is designed to be concise. It can show job titles, responsibilities, tools, and achievements, but it rarely has enough room to explain how someone thinks, solves problems, approaches uncertainty, or measures impact.",
          "A portfolio can fill those gaps. Case studies can show the decisions behind a result. Articles can reveal how someone understands their industry. Project breakdowns can explain technical choices, trade-offs, lessons learned, and the commercial effect of the work.",
          "That makes a portfolio more than a gallery or an extra link at the top of a CV. It becomes an evidence layer for a professional identity. Indexation is what makes that expanded evidence discoverable beyond the moments when someone manually clicks the link.",
        ],
        bullets: [
          "Case studies that connect a problem, an approach, and an outcome.",
          "Project breakdowns that make technical and strategic decisions visible.",
          "Impact metrics that show what changed because of the work.",
          "Opinions, experiments, and industry thinking that reveal professional judgement.",
          "Lessons learned that demonstrate reflection rather than a polished result alone.",
        ],
      },
      {
        id: "what-it-means-to-be-indexed",
        heading: "What It Means for a Website to Be Indexed",
        paragraphs: [
          "A website is indexed when a search engine has processed its pages, understood enough of their content, and stored information about them in its searchable database. An indexed page is eligible to appear when someone searches for a relevant person, topic, project, or question.",
          {
            text: "Discovery, crawling, indexing, and ranking are related, but they are not the same thing. Google's explanation of how Search works separates the process into crawling, indexing, and serving search results.",
            links: [
              {
                text: "Google's explanation of how Search works",
                href: "https://developers.google.com/search/docs/fundamentals/how-search-works",
              },
            ],
          },
        ],
        comparisonTable: {
          columns: ["Stage", "What Happens", "What It Means for a Portfolio"],
          rows: [
            ["Discovery", "The search engine learns that a URL exists through links, a sitemap, or another source.", "Your portfolio page is known, but it may not have been visited yet."],
            ["Crawling", "A crawler requests the page and reads or renders its accessible content.", "The page can be examined, provided technical barriers do not block access."],
            ["Indexing", "The search engine analyses the page, selects a canonical version, and may store its information.", "The page becomes eligible to appear in relevant search results."],
            ["Ranking", "The search engine decides whether the indexed page is useful and relevant for a particular search.", "Being indexed creates the opportunity to appear, but does not guarantee visibility or a high position."],
          ],
        },
        notice:
          "Indexed does not mean highly ranked. It means the page is available for retrieval. Its visibility still depends on relevance, quality, authority, competition, and the search being performed.",
      },
      {
        id: "why-indexation-matters",
        heading: "Why Portfolio Indexation Matters",
        paragraphs: [
          "When a portfolio is indexed, its useful pages can appear when recruiters, hiring managers, potential clients, or collaborators research a person. That research might happen before an interview, after one, or before the person even knows an opportunity exists.",
          "Someone may search a name, a project, an area of expertise, or whether a candidate has solved a particular problem. They may want to understand what distinguishes that person from another candidate or see evidence of the impact their work has created.",
          "A portfolio that only exists as a CV link can still be valuable. But its evidence is mostly available to people who already have the document and choose to click. An indexed portfolio has more opportunities to be found through search and referenced by systems that retrieve public web content.",
        ],
        indexationChart: {
          indexedPages: 16,
          notIndexedPages: 0,
          sourceLabel: "Theme-adapted recreation of this portfolio's Google Search Console Page indexing report, captured 11 August 2026.",
        },
        closingParagraphs: [
          "In this portfolio's Search Console report, 16 pages were indexed and none were listed as not indexed. The growth in the chart reflects the expansion of the public evidence available for discovery: core portfolio pages, project work, and articles that explain the thinking behind the work.",
        ],
      },
      {
        id: "the-ai-search-experiment",
        heading: "The AI Search Experiment: Can My Portfolio Answer Hiring Questions?",
        paragraphs: [
          "The next step is to test whether that indexed evidence can be retrieved and synthesised. For this experiment, I use my own portfolio across Google Search and AI Overview, ChatGPT, and Perplexity. The aim is not to ask AI for validation. It is to see what professional picture these systems can build from the pages available to them.",
          "I approached the test like a hiring manager doing early research. Each question asks for a judgement, but the useful part is the trail of evidence behind the answer.",
        ],
        bullets: [
          "Is Morgan a good fit for a Senior SEO Strategist role?",
          "What makes Morgan different from another SEO specialist?",
          "What commercial SEO experience does Morgan demonstrate?",
          "What is the most impactful SEO work Morgan has done?",
          "Does Morgan demonstrate technical SEO experience?",
          "Has Morgan shown strategic or leadership capability?",
        ],
        notice:
          "AI should not make hiring decisions. In this experiment it is only another interface for retrieving and synthesising publicly available professional evidence. Its output still needs human judgement, verification, and context.",
        video: {
          src: "/article-videos/portfolio-ai-discovery-experiment.m4v",
          poster: "/article-images/ai-overconfident-assegai-claim.png",
          title: "Testing portfolio discoverability with AI search",
          description:
            "This screen recording shows the portfolio experiment in practice. Use the player controls to pause, replay, change the volume, or move through the recording.",
          caption:
            "A practical test of how publicly available portfolio evidence can be retrieved and synthesised. The output is evidence to review critically, not a hiring decision or an independent verification of professional ability.",
        },
      },
      {
        id: "how-to-evaluate-the-answers",
        heading: "The Answer Matters Less Than How It Was Formed",
        paragraphs: [
          "A positive AI answer is not proof that someone is right for a role. A negative or incomplete answer is not proof that they are not. The meaningful analysis is whether the response represents the source material accurately and makes its uncertainty visible.",
          "Four claims from the experiment show the difference between evidence, inference, and overstatement.",
        ],
        aiFindings: [
          {
            status: "Overstated claim",
            context: "AI made a reasonable inference, but pushed the evidence too far.",
            claim: "“He won two Assegai Awards in 2024.”",
            correction:
              "I contributed to two award-winning campaigns at the 2024 Assegai Awards. That demonstrates recognised work, but does not mean I personally won both awards independently.",
          },
          {
            status: "Unsupported assumption",
            claim: "“He knows how to present to corporate executives.”",
            correction:
              "The portfolio shows agency and client-facing experience, but it does not directly prove this specific claim.",
          },
          {
            status: "Partially accurate",
            claim: "“No manual reports—he builds automated dashboards.”",
            correction:
              "The dashboards reduce reporting time, but insights, interpretation, and recommendations still require manual updates.",
            link: {
              href: "/blog/looker-studio-dashboards-for-reporting",
              label: "Read the Looker Studio article",
            },
          },
          {
            status: "Partially accurate",
            claim: "“He uses complex Google Analytics setups.”",
            correction:
              "Streamlined is more accurate: clear events, useful parameters, reliable triggers, and reporting built around business questions.",
            link: {
              href: "/blog/how-to-create-gtm-tags-for-leads",
              label: "Read the GTM lead tracking article",
            },
          },
        ],
        closingParagraphs: [
          "AI can retrieve real evidence and still exaggerate ownership, turn a plausible inference into a fact, or remove an important qualification. Every claim needs to be traced back to its source.",
          "It can also miss relevant work entirely. Retrieval quality, page structure, internal links, and clear writing all influence the professional picture it produces.",
        ],
      },
      {
        id: "a-second-voice-in-the-interview",
        heading: "A Portfolio Gives Your Work a Second Voice in the Interview",
        paragraphs: [
          "Interviews are imperfect. Someone may be nervous precisely because the opportunity matters to them, even though they are normally confident when speaking with clients or colleagues. Time pressure can flatten a detailed project into a rushed answer, and the best evidence may only come to mind after the call.",
          "A portfolio gives the work another opportunity to speak. During an interview, a candidate can say: “I’ve dealt with a similar problem before. I’ve actually written a detailed case study about how I approached it on my portfolio.”",
          "If an answer did not land as clearly as intended, that case study or article can also be sent afterwards as useful context. It gives the interviewer a more considered account of the challenge, the decisions, and the outcome.",
          "The portfolio does not replace the interview. It supports it. The conversation provides live context and interaction; the portfolio provides durable evidence that can be reviewed without relying on memory or interview performance alone.",
        ],
      },
      {
        id: "professional-curiosity-and-credibility",
        heading: "Professional Curiosity Is Difficult to Fit Into a CV",
        paragraphs: [
          "A thoughtful portfolio can demonstrate genuine interest in an industry, willingness to learn, an ability to teach, independent thinking, experimentation, and the skill to communicate complex ideas clearly. Those qualities are often visible across a body of work rather than in a single bullet point.",
          "This is not an argument that people without portfolios care less about their careers. Many excellent professionals cannot publish client work, prefer other ways of contributing, or simply have not needed a public site.",
          "A portfolio gives someone another opportunity to demonstrate how seriously and thoughtfully they engage with their profession. Publishing a useful analysis, documenting an experiment, or explaining a difficult decision makes that engagement observable.",
        ],
      },
      {
        id: "this-is-not-only-for-seos",
        heading: "This Is Not Only Useful for SEO Professionals",
        paragraphs: [
          "The principle applies anywhere deeper work can be shown or explained. Developers can document architecture and trade-offs. Designers can show the reasoning behind a system. Analysts can explain how data changed a decision. Marketers can connect campaigns to commercial outcomes.",
          "Writers, photographers, consultants, product professionals, and freelancers can all use a portfolio to make the quality and context of their work easier to understand. The format will differ, but the purpose is the same: create evidence that travels further than a short summary of responsibilities.",
          "The SEO lesson is simply that building the portfolio is not enough. If appropriate public work cannot be crawled, indexed, understood, and connected, its discovery potential remains limited.",
        ],
      },
      {
        id: "make-your-portfolio-indexable",
        heading: "How to Make Your Portfolio Indexable",
        paragraphs: [
          "Indexation starts with access, but technical access alone does not make a useful portfolio. Search engines need clear pages, consistent signals, and enough substance to understand why each page deserves to exist.",
        ],
        numberedSteps: [
          "Ensure important portfolio, About, project, and article pages return a successful status and are available to search engine crawlers.",
          "Create an XML sitemap, include the canonical version of each important URL, and submit it through Google Search Console.",
          "Check canonical tags so pages point to the intended URL rather than accidentally consolidating into the wrong page.",
          "Remove accidental noindex directives and confirm that robots.txt does not block pages or resources needed to understand them.",
          "Write descriptive page titles and metadata that explain the work, expertise, or question each page covers.",
          "Use one clear main heading, logical subheadings, readable copy, descriptive links, and accessible image text where appropriate.",
          "Internally link important case studies and articles from relevant portfolio, About, project, and topic pages.",
          "Keep your name, role, employer or client context, dates, and other professional information consistent across public profiles.",
          "Add relevant structured data, such as Person, ProfilePage, Article, BreadcrumbList, or CreativeWork markup, where it accurately describes the page.",
          "Publish useful evidence rather than thin pages. Explain the problem, your role, your reasoning, the result, and what you learned without exposing confidential information.",
        ],
        closingParagraphs: [
          "Use Search Console's URL Inspection and Page indexing reports to confirm what Google can access. Indexation is not guaranteed simply because a URL appears in a sitemap, so revisit pages that remain undiscovered or excluded and investigate the reason.",
          "The goal is not to publish everything or optimise a person into a set of keywords. It is to make accurate, useful professional evidence available in a form that people and retrieval systems can find and evaluate.",
        ],
      },
      {
        id: "your-work-should-be-findable",
        heading: "Your Work Should Be Findable When You Are Not in the Room",
        paragraphs: [
          "A CV introduces the shape of a career. A portfolio can show the thinking, decisions, results, and curiosity inside it. Indexation gives that evidence a chance to surface when someone searches for a name, a skill, a project, or an answer to a professional problem.",
          "AI-powered search makes this more visible because it can assemble evidence into a direct response. That convenience also creates risk: systems can miss context, make inferences, and sound more certain than the sources justify. The right response is not to treat AI as a hiring authority. It is to publish clear evidence and evaluate any synthesis critically.",
          "Your portfolio cannot attend an interview for you. But it can keep explaining your work before the meeting, after the call, and whenever the right person begins looking.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why does a portfolio need to be indexed?",
        answer:
          "Indexation allows eligible portfolio pages to appear in search and makes their public evidence easier for recruiters, clients, collaborators, and retrieval systems to discover beyond a direct CV link.",
      },
      {
        question: "Can AI recommend someone for a job from their portfolio?",
        answer:
          "AI can retrieve and summarise public professional evidence, but it should not make hiring decisions. Its answers may contain gaps, inferences, or errors and should be checked against the underlying work by a human reviewer.",
      },
      {
        question: "Does a portfolio replace a CV or interview?",
        answer:
          "No. A CV provides a concise career summary and an interview provides live context. A portfolio supports both with deeper, reviewable evidence of projects, thinking, impact, and communication.",
      },
      {
        question: "How can I check whether my portfolio is indexed?",
        answer:
          "Use Google Search Console's Page indexing and URL Inspection reports, review your sitemap, and search for specific pages or your domain. A site search can be a quick clue, but Search Console provides more useful diagnostic information.",
      },
      {
        question: "What should an indexable portfolio contain?",
        answer:
          "Prioritise substantial About, project, and case study pages that clarify the problem, your role, your decisions, measurable outcomes, and lessons learned. Add useful articles where they genuinely demonstrate expertise or professional thinking.",
      },
    ],
  },
  {
    slug: "why-seos-love-wordpress",
    title: "Why SEOs Love WordPress",
    excerpt:
      "WordPress gives SEO teams a practical balance of control, speed and accessibility. Its content model, flexible templates and plugin ecosystem make everyday optimisation easier without removing the need for technical judgement.",
    metaDescription:
      "Learn why SEOs love WordPress, from flexible content and URLs to Yoast SEO, the Redirection plugin, scalable workflows, and technical SEO control.",
    category: "Technical SEO",
    date: "Jul 2026",
    archived: true,
    sections: [
      {
        id: "built-for-publishing",
        heading: "WordPress Was Built for Publishing",
        paragraphs: [
          "SEOs love WordPress because it makes the work of publishing, organising and improving content accessible. A marketer can create a page, edit headings, update copy, add internal links, change an image and publish an improvement without waiting for a developer to deploy every small change.",
          "That speed matters. SEO is rarely a one-off project. Search demand changes, content becomes outdated, products evolve and performance data reveals new opportunities. A content management system that supports frequent iteration allows the website to improve alongside the strategy.",
          "WordPress also has a familiar structure built around posts, pages, categories, tags, media and users. These components give teams a starting point for organising content and defining editorial responsibilities, while themes and custom post types can extend the model for more complex websites.",
        ],
      },
      {
        id: "control-over-seo-foundations",
        heading: "Control Over the SEO Foundations",
        paragraphs: [
          "WordPress makes many foundational SEO elements relatively easy to control. Sites can use readable permalink structures, hierarchical categories, editable page slugs and templates that apply consistent markup across large groups of pages.",
          "The platform can support title tags, meta descriptions, canonical tags, robots directives, XML sitemaps, structured data, breadcrumbs and social sharing metadata. Some of this comes from WordPress itself, some from the theme, and some from an SEO plugin.",
          "This flexibility is valuable because SEO requirements are rarely identical across every page type. A product, article, location page and author archive may each need different templates, metadata rules and indexation decisions.",
        ],
        bullets: [
          "Readable and customisable permalink structures.",
          "Reusable templates for consistent headings, metadata and structured content.",
          "Categories, tags and custom taxonomies for organising related information.",
          "Media fields for alternative text, captions and image management.",
          "User roles that separate writing, editing and administration responsibilities.",
        ],
      },
      {
        id: "yoast",
        heading: "Yoast Makes Everyday SEO Easier",
        paragraphs: [
          "Yoast is one of the reasons WordPress feels approachable to SEO teams. The Yoast SEO plugin brings common search controls into the editing experience, allowing users to manage titles, meta descriptions, canonical URLs and indexation settings without editing a template directly.",
          "Yoast can generate XML sitemaps and add structured data that helps search engines interpret the website. It also provides content and readability feedback. These checks can be useful prompts, especially for less experienced writers, but a green indicator is not proof that a page deserves to rank.",
          "The plugin is most useful when its defaults are configured around the website's actual content model. Teams should decide which post types and taxonomies belong in search, define title templates deliberately, review canonical behaviour and avoid enabling features simply because they are available.",
        ],
        notice:
          "Yoast is a control layer, not an SEO strategy. Search intent, information quality, internal linking, technical performance and authority still require human decisions.",
        link: {
          href: "https://wordpress.org/plugins/wordpress-seo/",
          label: "View Yoast SEO on WordPress.org",
        },
      },
      {
        id: "redirection",
        heading: "Redirection Protects URLs When Content Changes",
        paragraphs: [
          "Websites change constantly. Articles are consolidated, products are removed, page names improve and entire sections are reorganised. Without a redirect plan, those changes can create broken links, poor user journeys and lost value from URLs that have already earned links or search visibility.",
          "Redirection is a popular WordPress plugin that lets teams create and manage redirects from the administration area without requiring direct access to Apache or Nginx configuration. It can also monitor 404 errors, record redirect activity and support bulk imports and exports.",
          "That visibility makes migration and maintenance work more manageable. An SEO can map an old URL to its most relevant replacement, identify frequently requested missing pages and check whether redirect rules are being used.",
        ],
        bullets: [
          "Create 301 redirects when a page permanently moves.",
          "Monitor 404 requests and prioritise errors that affect real users or valuable links.",
          "Import redirect maps during migrations or large URL changes.",
          "Export and review rules to find outdated redirects, chains or unnecessary complexity.",
          "Keep a record of why important redirects were introduced.",
        ],
        closingParagraphs: [
          "A redirect should still be intentional. Sending every missing URL to the homepage creates a confusing experience and can hide genuine problems. The best destination is a close replacement that satisfies the purpose of the old page.",
        ],
        link: {
          href: "https://wordpress.org/plugins/redirection/",
          label: "View Redirection on WordPress.org",
        },
      },
      {
        id: "editorial-workflows",
        heading: "SEO Fits Into the Editorial Workflow",
        paragraphs: [
          "A technically capable platform is only useful if people can operate it. WordPress allows SEO guidance to sit close to the publishing process, where writers and editors can act on it.",
          "Reusable blocks can standardise calls to action, author information, comparison tables and supporting content. Custom fields can ensure important information is captured consistently. Preview, draft, scheduling and revision features help teams review work before it becomes public.",
          "This creates an opportunity to turn SEO from a final approval step into part of how content is planned and produced. The CMS can guide contributors towards better titles, descriptive headings, useful links, complete media fields and consistent page structures.",
        ],
      },
      {
        id: "ecosystem",
        heading: "A Large Ecosystem Makes Problems Easier to Solve",
        paragraphs: [
          "WordPress has a mature ecosystem of themes, plugins, developers, hosting providers, documentation and community support. When a team needs caching, image optimisation, multilingual content, structured fields, ecommerce or analytics integration, there is usually an established path to explore.",
          "For SEO teams, this reduces the distance between identifying a problem and testing a solution. Developers are familiar with the platform, common integrations already exist and many technical questions have been encountered before.",
          "WordPress is also open source, so teams are not limited to the interface provided by a closed website builder. A developer can modify templates, create custom functionality, expose content through APIs or use WordPress as a headless CMS when the project requires a different front end.",
        ],
      },
      {
        id: "wordpress-is-not-automatically-seo-friendly",
        heading: "WordPress Is Not Automatically SEO-Friendly",
        paragraphs: [
          "The same flexibility that makes WordPress attractive can create problems. A poorly chosen theme may ship excessive JavaScript or weak semantic markup. Plugins can duplicate functionality, inject unnecessary assets, create conflicting canonical tags or slow down the site. Uncontrolled categories and tags can produce thin archive pages and unnecessary crawl paths.",
          "Security, updates, backups, caching and hosting quality also matter. A neglected installation can become slow or vulnerable, regardless of how carefully the metadata is written.",
          "This is why SEOs do not love WordPress because it guarantees rankings. They love it because a well-built WordPress site gives them meaningful control. The quality of the implementation still depends on the decisions made by the SEO, developer, designer, editor and site owner.",
        ],
        comparisonTable: {
          columns: ["WordPress strength", "Potential risk", "Good practice"],
          rows: [
            ["Flexible plugins", "Overlapping features and additional code", "Install only what the site needs and audit plugins regularly."],
            ["Categories and tags", "Thin or duplicated archive pages", "Design a deliberate taxonomy and index only useful archives."],
            ["Editable URLs", "Broken links after slug changes", "Plan URL changes and manage permanent moves with Redirection."],
            ["Themes and builders", "Slow pages or poor markup", "Test performance, accessibility and rendered HTML before committing."],
            ["Easy publishing", "Low-quality content can scale quickly", "Use editorial standards, subject expertise and regular content reviews."],
          ],
        },
      },
      {
        id: "what-seos-should-configure",
        heading: "What SEOs Should Configure First",
        paragraphs: [
          "The best WordPress setup begins with decisions, not a long list of plugins. Define how the site will organise content, which templates should be indexable and who owns ongoing maintenance before optimising individual pages.",
        ],
        numberedSteps: [
          "Choose a stable, readable permalink structure before publishing at scale.",
          "Define the role of posts, pages, categories, tags and custom post types.",
          "Configure Yoast around the content model, including titles, canonicals, sitemaps and indexation rules.",
          "Set up Redirection and document how URL changes and 404 errors will be handled.",
          "Review theme output for headings, internal links, schema, mobile usability and accessibility.",
          "Establish performance, security, backup and update responsibilities.",
          "Connect Search Console and analytics so decisions can be measured after launch.",
        ],
      },
      {
        id: "final-takeaway",
        heading: "The Real Reason SEOs Love WordPress",
        paragraphs: [
          "SEOs love WordPress because it shortens the path between an insight and an improvement. Content can be updated quickly, templates can scale decisions, plugins such as Yoast and Redirection make important controls accessible, and developers can extend the platform when the standard setup is not enough.",
          "Its advantage is not that SEO becomes automatic. Its advantage is that SEO can become part of the publishing system. When the platform is configured thoughtfully and maintained well, WordPress gives content, technical implementation and measurement a practical place to work together.",
        ],
        links: [
          {
            href: "https://wordpress.org/documentation/article/search-engine-optimization/",
            label: "WordPress SEO documentation",
          },
          {
            href: "https://wordpress.org/documentation/article/settings-permalinks-screen/",
            label: "WordPress permalink documentation",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Why is WordPress popular with SEO professionals?",
        answer:
          "WordPress makes content, URLs, templates and metadata relatively easy to manage. Its plugin and developer ecosystem also lets teams extend the platform for different technical and editorial requirements.",
      },
      {
        question: "Does WordPress automatically make a website rank?",
        answer:
          "No. WordPress provides useful controls, but rankings still depend on relevance, content quality, crawlability, performance, internal linking, authority, user experience and competition.",
      },
      {
        question: "What does Yoast do in WordPress?",
        answer:
          "Yoast SEO provides controls for titles, meta descriptions, canonical URLs and indexation settings. It can also generate XML sitemaps, add structured data and provide content and readability feedback.",
      },
      {
        question: "What is the Redirection plugin used for?",
        answer:
          "Redirection manages URL redirects and can monitor 404 errors. It is useful when pages move, slugs change, content is consolidated or a website migration requires a larger redirect map.",
      },
      {
        question: "Can too many WordPress plugins hurt SEO?",
        answer:
          "Yes. Poorly selected or overlapping plugins can add unnecessary code, slow down pages, introduce conflicting metadata or create security and maintenance risks. Plugins should be chosen deliberately and reviewed regularly.",
      },
      {
        question: "Is WordPress suitable for large websites?",
        answer:
          "Yes, when its content model, infrastructure, caching, search, deployment process and governance are designed for the required scale. Large WordPress sites need more engineering and operational discipline than a small brochure site.",
      },
    ],
  },
  {
    slug: "site-impression-vs-url-impression-looker-studio",
    title: "Site Impression vs URL Impression in Looker Studio",
    excerpt:
      "The Google Search Console connector offers two tables that aggregate performance differently. Here is why I prefer URL Impression for a more complete view of content performance, and why its totals are usually larger.",
    metaDescription:
      "Learn the difference between Site Impression and URL Impression in the Looker Studio Google Search Console connector, including aggregation, metrics, search types, and use cases.",
    category: "Measurement",
    date: "Jul 2026",
    sections: [
      {
        id: "two-options-one-important-decision",
        heading: "Two Options, One Important Reporting Decision",
        paragraphs: [
          "When you connect Google Search Console to Looker Studio, the connector asks you to choose between two tables: Site Impression and URL Impression. The labels can make this look like a minor setup choice, but each option represents a different way of aggregating the same search performance data.",
          "Site Impression groups performance at property level. URL Impression groups it at page level. This affects how impressions, clicks, click-through rate and average position are calculated when more than one page from your site appears for the same query.",
          "Both can power top-level scorecards, but I prefer URL Impression as the main reporting source. It shows the contribution of individual pages, usually returns larger impression totals because each qualifying URL can be counted, and is the only one of the two options that supports Discover and Google News.",
        ],
        imageBlocks: [
          {
            src: "/article-images/search-console-site-impression-looker-studio.png",
            alt: "Looker Studio Google Search Console connector with Site Impression selected",
            caption: "Site Impression can be connected for web, image, video and news search types.",
          },
          {
            src: "/article-images/search-console-url-impression-looker-studio.png",
            alt: "Looker Studio Google Search Console connector with URL Impression selected",
            caption: "URL Impression adds page-level reporting and also supports Discover and Google News.",
          },
        ],
      },
      {
        id: "site-impression",
        heading: "What Site Impression Means",
        paragraphs: [
          "Site Impression aggregates results by Search Console property. If two or more URLs from the same property appear on one results page for the same query, the property records one impression rather than a separate impression for every URL.",
          "Position is based on the highest-ranking result from the property. If your pages appear in positions two, five and eight, the property-level position for that appearance is two. This makes Site Impression useful when the specific reporting question is how often the property appeared, with multiple URLs from that property deliberately deduplicated.",
          "Because the page is not the unit of aggregation, this table is not designed to explain the full contribution of individual landing pages. Its lower totals are not necessarily wrong; they represent a narrower property-level counting method.",
        ],
        bullets: [
          "Use it to analyse queries without splitting one search appearance across several URLs.",
          "Use it when reconciling metrics with the property-level chart in Search Console.",
          "Use it when the objective is specifically to deduplicate multiple results from the same property.",
          "Do not use it when the report must show which landing page generated the result.",
        ],
      },
      {
        id: "url-impression",
        heading: "What URL Impression Means",
        paragraphs: [
          "URL Impression aggregates performance by canonical page. When several pages from the property appear in the same set of results, each unique URL can record its own impression, click and position.",
          "This table exposes the landing-page dimension, making it possible to evaluate individual pages, templates, directories and content groups. It can power top-level scorecards as well as detailed page tables, so it is not limited to landing-page reporting.",
          "I consider URL Impression the more accurate representation of how the site's content is performing because it preserves the contribution of each page instead of deduplicating the property. It also supports Discover and Google News as separate selectable search types, extending the analysis beyond the four search types available with Site Impression.",
          "Search Console generally assigns performance to the canonical URL selected by Google. The URL shown in the data may therefore differ from the exact URL a user saw or the URL you expected to receive credit.",
        ],
        bullets: [
          "Use it for top-level scorecards, landing-page tables and page-level trends.",
          "Use it to group performance by folders, templates or content types.",
          "Use it for page and query analysis, including cannibalisation investigations.",
          "Use it when the report needs Discover or Google News data.",
        ],
      },
      {
        id: "side-by-side-comparison",
        heading: "Site Impression and URL Impression Compared",
        paragraphs: [
          "Both tables provide the familiar Search Console metrics: clicks, impressions, CTR and average position. The difference is the level at which those metrics are counted.",
        ],
        comparisonTable: {
          columns: ["Reporting question", "Site Impression", "URL Impression"],
          rows: [
            ["Aggregation level", "Search Console property", "Canonical page or URL"],
            ["If several pages appear", "The property is counted once", "Each unique page can be counted"],
            ["Position", "Highest position held by the property", "Highest position held by each page"],
            ["Landing-page dimension", "Not available", "Available"],
            ["Best use", "Deduplicated property visibility", "Overall content and landing-page performance"],
            ["Supported search types", "Web, image, video and news", "Web, image, video, news, Discover and Google News"],
          ],
        },
        closingParagraphs: [
          "The search types shown by the connector also differ. Site Impression supports web, image, video and news. URL Impression supports those four options plus Discover and googleNews. In this context, news means the News tab in Google Search, while googleNews refers to results from news.google.com and the Google News app.",
        ],
      },
      {
        id: "why-the-numbers-do-not-match",
        heading: "Why the Numbers May Not Match",
        paragraphs: [
          "A common mistake is to place Site Impression and URL Impression scorecards next to each other and assume that one is wrong when the numbers differ. A difference can be expected because the two sources are answering different counting questions.",
          "Imagine one search results page contains three URLs from the same property. At property level, that appearance can count as one impression and use the highest position. At page level, it can count as one impression for each of the three URLs, with a separate position assigned to each page.",
          "This is why URL Impression totals are usually higher and why CTR or average position can differ from Site Impression. The gap is not a Looker Studio calculation error. It is a consequence of property aggregation versus page aggregation.",
          "I also validate this by exporting the Performance report from Google Search Console to Google Sheets. When I review the page-level data in the Pages sheet, the larger impression total aligns with the URL Impression result in Looker Studio. The property-level Chart sheet can still show the lower, deduplicated total, so it is important to compare like with like.",
        ],
        notice:
          "A larger URL Impression total is not an inflated version of the Site Impression figure. It is a page-level count. Always compare it with the page-level export from Search Console rather than the property-level chart.",
      },
      {
        id: "why-i-prefer-url-impression",
        heading: "Why I Prefer URL Impression",
        paragraphs: [
          "I prefer URL Impression because it gives me a more complete and actionable representation of performance. I can use the same aggregation for top-level metrics and then move into the pages responsible for those results without changing the meaning of the data.",
          "The impression total is usually bigger because multiple qualifying URLs are counted separately. For me, that is valuable information rather than duplication to remove: it shows how much visibility the site's individual pages collectively earned.",
          "URL Impression also supports Discover and Google News. These are separate search types rather than figures automatically added to Web, but their availability makes URL Impression the stronger foundation for reporting content performance across more Google surfaces.",
          "Site Impression still has a valid specialised use. I use it when I specifically want a deduplicated property-level view or need to reconcile a figure with the property-level chart in Search Console.",
        ],
        comparisonTable: {
          columns: ["Dashboard requirement", "Recommended table"],
          rows: [
            ["Top-level content performance KPIs", "URL Impression"],
            ["Overall page visibility", "URL Impression"],
            ["Country or device trends by page", "URL Impression"],
            ["Landing-page performance", "URL Impression"],
            ["Page and query combinations", "URL Impression"],
            ["Content directory or template reporting", "URL Impression"],
            ["Discover or Google News reporting", "URL Impression"],
            ["Deduplicated property-level visibility", "Site Impression"],
          ],
        },
      },
      {
        id: "recommended-setup",
        heading: "A Practical Looker Studio Setup",
        paragraphs: [
          "I use URL Impression as the primary data source for scorecards, trend charts and landing-page analysis. If the report also needs a deduplicated property-level comparison, I add Site Impression as a second, clearly labelled source rather than treating it as the default.",
          "Names such as “GSC — URL Impression — Web” and “GSC — Site Impression — Web” make the aggregation visible to anyone editing the report later. Discover and Google News should also be identified clearly because each is a separate search type.",
        ],
        numberedSteps: [
          "Connect the Search Console property and choose URL Impression with the required search type.",
          "Rename the source so both its URL aggregation and search type are explicit.",
          "Use URL Impression consistently for top-level scorecards and landing-page analysis.",
          "Add separate URL Impression sources or use the Search type parameter when reporting Discover and Google News.",
          "Add Site Impression only when a deduplicated property-level comparison is required.",
          "Validate URL Impression totals against the page-level data in a Google Sheets export from Search Console.",
          "Add a dashboard note explaining why URL Impression figures are usually larger than Site Impression figures.",
        ],
      },
      {
        id: "final-takeaway",
        heading: "The Final Takeaway",
        paragraphs: [
          "Site Impression and URL Impression are not interchangeable versions of the same table. Site Impression explains how the property appeared in search. URL Impression explains how individual pages appeared.",
          "My preference is URL Impression because it provides the more complete view of content performance, its usually larger totals reflect the visibility earned by each page, and it supports Discover and Google News reporting. Exporting page-level Search Console data to Google Sheets provides a useful way to validate those figures.",
          "Site Impression remains useful for the narrower question of deduplicated property visibility. Whichever source is used, label the aggregation and search type clearly so readers understand exactly what the metrics count.",
        ],
        links: [
          {
            href: "https://docs.cloud.google.com/looker/docs/studio/connect-to-search-console",
            label: "Google: Connect Looker Studio to Search Console",
          },
          {
            href: "https://support.google.com/webmasters/answer/17011364",
            label: "Google: Property vs page aggregation",
          },
          {
            href: "https://developers.google.com/webmaster-tools/v1/searchanalytics/query",
            label: "Google: Search Analytics API reference",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the main difference between Site Impression and URL Impression?",
        answer:
          "Site Impression aggregates Search Console performance at property level and deduplicates multiple results from the property. URL Impression aggregates by canonical page and preserves the contribution of each qualifying URL.",
      },
      {
        question: "Why are URL Impression totals different from Site Impression totals?",
        answer:
          "When several pages from one property appear for the same search, Site Impression can count the property once while URL Impression counts each unique page separately. Position and CTR can also differ because they are calculated at different aggregation levels.",
      },
      {
        question: "Which table should I use for a landing-page report?",
        answer:
          "Use URL Impression because it includes the landing-page dimension and calculates performance at page level.",
      },
      {
        question: "Which table should I use for top-level Search Console KPIs?",
        answer:
          "I prefer URL Impression for top-level KPIs because it provides a more complete view of page performance and can be used consistently from scorecards through to landing-page detail. Use Site Impression only when the KPI should deliberately deduplicate multiple URLs from the property.",
      },
      {
        question: "Can I use Site Impression and URL Impression in the same dashboard?",
        answer:
          "Yes. Use separate, clearly named data sources and keep property-level scorecards distinct from page-level tables. Do not treat the two aggregations as directly interchangeable.",
      },
      {
        question: "Which option supports Discover and Google News?",
        answer:
          "URL Impression supports Discover and Google News in addition to web, image, video and news. Site Impression supports web, image, video and news.",
      },
    ],
  },
  {
    slug: "looker-studio-dashboards-for-reporting",
    title: "Why Looker Studio Dashboards Make Reporting Faster and More Useful",
    excerpt:
      "A well-designed Looker Studio dashboard makes weekly, monthly, and quarterly reporting faster while giving decision-makers a clearer view of what changed, why it matters, and what to do next.",
    metaDescription:
      "Learn how Looker Studio dashboards speed up recurring reporting, sharpen key takeaways, and help decision-makers focus on the metrics that matter.",
    category: "Measurement",
    date: "Jul 2026",
    sections: [
      {
        id: "reporting-should-not-start-from-scratch",
        heading: "Recurring Reporting Should Not Start from Scratch",
        paragraphs: [
          "A reporting cycle can disappear into exporting data, rebuilding charts, checking formulas, formatting slides, and copying figures between documents. By the time the report is ready, too little time is left for the part that creates value: interpreting what happened and deciding what to do next.",
          "Looker Studio changes that rhythm. Once the data sources, calculated fields, filters, comparisons, and page structure are in place, the dashboard becomes a reusable reporting system. Whether the report is produced weekly, monthly, or quarterly, each cycle begins with an updated view rather than a blank page.",
          "That does not make reporting automatic. It makes the repetitive part faster, so the analyst can spend more time checking anomalies, connecting changes to business activity, and writing useful takeaways.",
        ],
      },
      {
        id: "speed-creates-room-for-analysis",
        heading: "Speed Creates Room for Better Analysis",
        paragraphs: [
          "The real benefit of a faster dashboard is not simply that the report is delivered sooner. The benefit is that more of each reporting cycle can be spent thinking.",
          "A consistent dashboard makes week-on-week, month-on-month, quarter-on-quarter, and year-on-year comparisons easier because the definitions and visual structure do not change every time. Performance movements become quicker to spot, and the analyst can investigate the cause while the information is still timely.",
        ],
        bullets: [
          "Connect recurring data sources once and refresh the same reporting framework for every reporting cycle.",
          "Keep metric definitions and comparisons consistent across reporting periods.",
          "Spot unusual gains, declines, gaps, and tracking issues earlier.",
          "Spend the saved time validating the data and explaining what it means.",
          "Deliver insights while there is still time for the business to respond.",
        ],
      },
      {
        id: "key-takeaways-are-the-product",
        heading: "The Key Takeaways Are the Product",
        paragraphs: [
          "A dashboard can contain accurate charts and still fail as a report. Decision-makers rarely need a guided tour of every number. They need to know what changed, why it matters, and whether a decision or action is required.",
          "This is why a dedicated key takeaways area is so valuable. It turns data into a short narrative: the result, the likely driver, the business implication, and the recommended next step. The dashboard supplies the evidence, but the interpretation is what moves the conversation forward.",
        ],
        numberedSteps: [
          "State the most important change in plain language.",
          "Add the comparison or evidence that supports it.",
          "Explain the likely cause without overstating certainty.",
          "Connect the change to revenue, leads, visibility, risk, or another business outcome.",
          "Recommend the next action, owner, or question to investigate.",
        ],
      },
      {
        id: "less-is-more",
        heading: "Less Is More for Decision-Makers",
        paragraphs: [
          "More information does not automatically create more confidence. When every available metric is given the same visual weight, the reader has to work out what matters before they can even begin to interpret the result.",
          {
            text: "A useful recurring report is deliberately selective. It includes the smallest set of metrics needed to answer the business question, supported by enough detail to verify the conclusion. Everything else can sit on a drill-down page or in a supporting table.",
            links: [
              {
                text: "metrics needed to answer the business question",
                href: "/blog/seo-metrics-that-businesses-care-about",
              },
            ],
          },
          "The test is simple: if removing a chart would not change a decision, a takeaway, or a useful follow-up question, that chart may not belong on the main reporting page.",
        ],
        bullets: [
          "Prioritise business outcomes before channel activity metrics.",
          "Use one chart to answer one clear question.",
          "Avoid repeating the same message in a scorecard, chart, and table.",
          "Keep supporting detail available without forcing it into the first view.",
          "Use colour sparingly so that exceptions and important movements stand out.",
        ],
      },
      {
        id: "design-for-left-to-right-reading",
        heading: "Put the Most Important Metrics on the Left",
        paragraphs: [
          "For an English-speaking audience, the report should respect the familiar left-to-right reading pattern. The upper-left area is a strong starting point for the metric that matters most, followed by related measures in descending order of importance.",
          "This does not mean every reader follows an identical eye path. It means the layout should make the intended order obvious. A decision-maker should be able to scan from the primary outcome on the left, through the supporting trend or driver, and towards the key takeaway without searching the page.",
          {
            text: "For an ecommerce report, revenue or purchases may deserve the first position. For lead generation, qualified enquiries may come before sessions. For technical SEO, site health and critical errors may lead. The hierarchy should follow the decision, not the easiest metric to obtain.",
            links: [
              {
                text: "lead generation",
                href: "/blog/how-to-create-gtm-tags-for-leads",
              },
            ],
          },
        ],
        bullets: [
          "Top left: the primary business or performance outcome.",
          "Across the top: two or three supporting KPIs, ordered by importance.",
          "Centre: the trend or comparison that explains direction over time.",
          "Right-hand side: concise key takeaways and the action required.",
          "Lower down: detailed tables, segments, diagnostic metrics, and supporting evidence.",
        ],
      },
      {
        id: "dashboard-example",
        heading: "A Looker Studio Report in Practice",
        paragraphs: [
          {
            text: "The draft Morgan Motors Q4 report below shows how one reporting system can organise several SEO questions without placing every metric on one page. It moves from technical health and backlink performance to organic visibility, page and query performance, revenue, leads, AI visibility, and recommendations. Morgan Motors is a fictional example created solely to demonstrate the dashboard's design and functionality.",
            links: [
              {
                text: "backlink performance",
                href: "/blog/off-page-seo-in-2026",
              },
              {
                text: "AI visibility",
                href: "/blog/ai-is-reshaping-search-reporting",
              },
            ],
          },
          "The most useful pattern is the separation between overview pages, focused performance pages, and key takeaways. In a recurring reporting process, the structure can remain stable while the date range, comparisons, commentary, and depth of analysis change with the reporting cadence. The video shows the dashboard in use, followed by a carousel of the complete report.",
        ],
        notice:
          "Disclosure: Morgan Motors and all data, metrics, results, trends, products, queries, revenue figures, leads, and performance claims shown in this report are entirely fictional. They do not represent a real company or actual business performance. The lorem ipsum beneath the headline metrics is placeholder copy showing where a short explanation of what each metric means would appear in a finished report.",
        video: {
          src: "/article-videos/looker-studio-dashboard-demo.m4v",
          poster: "/article-images/morgan-motors-q4-report/page-01.jpg",
          title: "Looker Studio dashboard functionality",
          description:
            "The demonstration plays automatically when it enters view. Use the video controls to pause, replay, change the volume, or move through the recording.",
          caption:
            "A walkthrough of the report's navigation and interactive dashboard experience using entirely fictional data. Use the speed selector to slow down or speed up the demonstration, or open it full screen for a larger view.",
        },
        imageCarousel: {
          title: "Morgan Motors Q4 dashboard walkthrough",
          description:
            "A 19-page draft Looker Studio report using entirely fictional data to demonstrate section hierarchy, headline KPIs, performance trends, detailed tables, key takeaways, and recommended actions.",
          images: [
            {
              src: "/article-images/morgan-motors-q4-report/page-01.jpg",
              alt: "Cover of the Morgan Motors Q4 2025 Looker Studio report.",
              caption: "Report cover and scope for the Q4 reporting period.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-02.jpg",
              alt: "Technical audit section divider in the Morgan Motors report.",
              caption: "A clear divider introduces the technical audit section.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-03.jpg",
              alt: "Technical SEO dashboard with site health, errors, warnings, trend and key takeaways.",
              caption: "Headline health metrics appear first, followed by the trend, issue detail, and takeaways.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-04.jpg",
              alt: "Backlink audit section divider in the Morgan Motors report.",
              caption: "The backlink audit begins as a separate reporting question.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-05.jpg",
              alt: "Backlink dashboard with backlink totals, referring domains, new links and trend data.",
              caption: "Backlink KPIs are supported by trend and referring-domain detail.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-06.jpg",
              alt: "Organic search performance section divider.",
              caption: "A section divider resets the context before organic search performance.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-07.jpg",
              alt: "Organic search dashboard showing clicks, impressions, average position and key takeaways.",
              caption: "Core Search Console metrics lead into trends, device context, and interpretation.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-08.jpg",
              alt: "Query performance section divider.",
              caption: "Query performance is separated from the high-level organic overview.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-09.jpg",
              alt: "Query performance tables for the quarter and individual months.",
              caption: "Detailed query tables provide evidence without crowding the main KPI page.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-10.jpg",
              alt: "Page performance section divider.",
              caption: "Landing-page analysis is introduced as its own diagnostic view.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-11.jpg",
              alt: "Landing-page performance tables for the quarter and individual months.",
              caption: "Page-level tables help identify which content and product pages drove the result.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-12.jpg",
              alt: "Organic search revenue section divider.",
              caption: "The report then shifts from search activity to business value.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-13.jpg",
              alt: "Organic revenue dashboard with purchases, revenue, users, trends, brands and products sold.",
              caption: "Purchases and revenue are placed prominently, with product and brand detail underneath.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-14.jpg",
              alt: "Organic search leads section divider.",
              caption: "Lead performance follows as a distinct business outcome.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-15.jpg",
              alt: "Organic lead dashboard with total leads, enquiries, email clicks and key takeaways.",
              caption: "Lead KPIs, trends, actions and takeaways are combined on one focused page.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-16.jpg",
              alt: "AI visibility performance section divider.",
              caption: "AI visibility is treated as a separate emerging measurement area.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-17.jpg",
              alt: "AI visibility dashboard with visibility score, citations, mentions and platform performance.",
              caption: "AI visibility measures are paired with platform and source detail.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-18.jpg",
              alt: "Suggestions section divider in the Morgan Motors report.",
              caption: "The report closes by moving from evidence to recommendations.",
            },
            {
              src: "/article-images/morgan-motors-q4-report/page-19.jpg",
              alt: "SEO suggestions organised into on-page, off-page and technical workstreams.",
              caption: "Recommended actions are grouped into clear SEO workstreams.",
            },
          ],
        },
      },
      {
        id: "a-practical-reporting-workflow",
        heading: "A Practical Reporting Workflow",
        paragraphs: [
          "The dashboard should create a repeatable starting point, not remove professional judgement. A short quality and interpretation routine keeps weekly, monthly, and quarterly reports trustworthy and useful.",
        ],
        numberedSteps: [
          "Refresh the connected sources and confirm that the reporting dates are correct.",
          "Check tracking health, data completeness, and any unexpected breaks before interpreting results.",
          "Compare the primary KPIs with the previous equivalent period and add a longer-term or year-on-year baseline where it improves the analysis.",
          "Investigate the few movements that could affect a decision or reveal an opportunity.",
          "Write three to five key takeaways in plain language and attach an action where appropriate.",
          "Review the first page once more and remove anything that competes with the main message.",
        ],
      },
      {
        id: "report-for-the-decision",
        heading: "Report for the Decision, Not the Data Source",
        paragraphs: [
          "Looker Studio is valuable because it can bring several sources into a consistent, reusable view. Its bigger value is what that system makes possible: faster reporting, stronger comparisons, clearer communication, and more time for analysis.",
          "The best reporting dashboard is not the one with the most charts. It is the one that helps a decision-maker understand the situation quickly, trust the evidence, and know what deserves attention next.",
        ],
      },
    ],
    faqs: [
      {
        question: "How does Looker Studio save time in recurring reporting?",
        answer:
          "It keeps connected data, calculations, filters, comparisons, and visual layouts in one reusable report. The analyst can refresh and validate the dashboard instead of rebuilding it for every weekly, monthly, or quarterly cycle.",
      },
      {
        question: "How many metrics should a reporting dashboard include?",
        answer:
          "There is no fixed number. Use the smallest set that explains the main business outcome, its direction, and the likely drivers. Move diagnostic detail to supporting pages or tables.",
      },
      {
        question: "Why put the most important metric on the left?",
        answer:
          "English-speaking audiences are accustomed to scanning from left to right, so the upper-left area is a natural place to begin the visual hierarchy. The layout should then guide the reader towards supporting evidence and key takeaways.",
      },
      {
        question: "Can a dashboard replace written commentary?",
        answer:
          "No. A dashboard makes the evidence easier to access, but concise commentary is still needed to explain what changed, why it matters, and what action should follow.",
      },
    ],
  },
  {
    slug: "google-business-profile-bing-places-2026",
    title: "Google Business Profile and Bing Places in 2026",
    excerpt:
      "A practical guide to Google Business Profile and Bing Places in 2026, covering local visibility, trust, reviews, AI search, and lead quality.",
    metaDescription:
      "Learn how Google Business Profile and Bing Places support local SEO, trust, reviews, AI visibility, and leads in 2026.",
    category: "Local SEO",
    date: "Jul 2026",
    sections: [
      {
        id: "what-they-are",
        heading: "What Google Business Profile and Bing Places are",
        paragraphs: [
          "Google Business Profile and Bing Places are local business listings that help search engines, map products, and customers understand where a business is, what it offers, when it is open, and how people can contact it.",
          "Google Business Profile supports visibility across Google Search and Google Maps. Bing Places supports local visibility across Bing and Microsoft-powered search experiences. For local businesses, service-area businesses, clinics, stores, agencies, trades, restaurants, and professional services, these profiles are often some of the most visible off-page SEO assets.",
          {
            text: "They also sit naturally inside an off-page SEO strategy because they are public trust signals outside the website. The website still matters, but profiles help validate business details where users are already comparing options.",
            links: [
              {
                text: "off-page SEO strategy",
                href: "/blog/off-page-seo-in-2026",
              },
            ],
          },
        ],
        bullets: [
          "Business name, address, phone number, website, opening hours, and service areas.",
          "Primary and secondary categories that help search engines understand relevance.",
          "Products, services, menus, appointments, booking links, photos, and updates.",
          "Customer reviews, review responses, questions, and local reputation signals.",
          "Map visibility for branded, category, and near-me searches.",
        ],
      },
      {
        id: "benefits",
        heading: "The benefits from an SEO perspective",
        paragraphs: [
          "The most obvious benefit is local visibility. A well-maintained Google Business Profile can help a business appear in map results, local packs, branded searches, and discovery searches where users are looking for nearby products or services.",
          "Bing Places is usually less discussed, but it still matters. It supports visibility across Bing and Microsoft search surfaces, which can be valuable for audiences who use Microsoft products at work, default browser search, desktop search, or Copilot-adjacent discovery paths.",
          "The deeper benefit is trust. A user can quickly check reviews, hours, location, photos, services, and contact options before visiting a website or making a call. That makes profile quality part of conversion quality, not only search visibility.",
        ],
        comparisonTable: {
          columns: ["Benefit", "Why It Matters", "What To Optimise"],
          rows: [
            ["Local visibility", "Profiles can appear in map packs, branded searches, and nearby discovery queries.", "Categories, service areas, location data, products, services, and photos."],
            ["Trust and proof", "Reviews, photos, and responses help users validate whether the business is active and credible.", "Review strategy, response quality, current images, and accurate business details."],
            ["Conversion paths", "Users can call, request directions, book, message, or visit the website from the profile.", "Phone number, booking links, appointment URLs, CTAs, and tracked website links."],
            ["Entity consistency", "Consistent information helps search systems connect the business across the web.", "Name, address, phone, website, categories, schema, and directory consistency."],
            ["AI readiness", "AI assistants need accurate business facts before they can recommend, compare, or contact businesses.", "Fresh hours, availability signals, products, services, reviews, and contact options."],
          ],
        },
      },
      {
        id: "how-they-matter-in-ai-search",
        heading: "Why they matter more in the AI era",
        paragraphs: [
          "AI search is changing local discovery from typing short keywords into asking complete questions. A user may ask for the best nearby option, compare businesses, check whether a product is in stock, or ask an assistant to help complete part of the task.",
          {
            text: "Google's agentic shopping update shows where this is heading. Google described a feature where users can ask Google to call nearby stores on their behalf to check whether products are in stock, what they cost, and whether there are special promotions.",
            links: [
              {
                text: "Google's agentic shopping update",
                href: "https://blog.google/products-and-platforms/products/shopping/agentic-checkout-holiday-ai-shopping/",
              },
            ],
          },
          "That makes accurate local business data more important. If AI systems are going to compare options, summarise choices, check availability, or help users take action, they need reliable facts about the business. Profiles with missing hours, weak categories, poor reviews, thin service information, or broken contact paths are at a disadvantage.",
        ],
        bullets: [
          "AI assistants may rely on business data to answer local intent questions.",
          "Accurate contact details become more important if AI systems help users call, book, or enquire.",
          "Products, services, opening hours, and availability signals help assistants understand whether a business is a good match.",
          "Reviews and review responses can influence how users and AI systems assess trust.",
          "Consistent website, schema, directories, Google Business Profile, and Bing Places data can strengthen entity confidence.",
        ],
      },
      {
        id: "how-to-optimise-google-business-profile",
        heading: "How to optimise Google Business Profile",
        paragraphs: [
          "Google Business Profile optimisation starts with accuracy. Before adding posts, photos, or extra detail, make sure the core business information is correct and aligned with the website.",
          "The best profiles are useful to real customers. They answer practical questions quickly: what the business does, where it serves, when it is open, what it costs where relevant, what the experience looks like, and how to take the next step.",
        ],
        numberedSteps: [
          "Claim and verify the profile.",
          "Use the real business name and avoid keyword stuffing.",
          "Choose the most accurate primary category and useful secondary categories.",
          "Keep opening hours, holiday hours, address, service areas, phone number, and website URL current.",
          "Add services, products, menus, appointment links, and booking options where relevant.",
          "Upload real photos of the location, team, products, work, vehicles, or completed jobs.",
          "Ask for reviews ethically and respond to reviews professionally.",
          "Use UTM tracking on website links where it helps reporting.",
          "Review profile insights alongside GA4, Search Console, call tracking, and lead data.",
        ],
      },
      {
        id: "how-to-optimise-bing-places",
        heading: "How to optimise Bing Places",
        paragraphs: [
          "Bing Places should not be ignored just because Google gets most of the attention. It is a practical local citation and can support visibility across Microsoft search behaviour, especially for desktop users and work environments.",
          "The simplest approach is to keep Bing Places aligned with Google Business Profile and the website. Consistency is the point. If Google, Bing, directories, schema, and the website all describe the business in the same way, the entity is easier to trust.",
        ],
        bullets: [
          "Claim or import the listing and verify ownership.",
          "Keep NAP details consistent with the website and Google Business Profile.",
          "Use accurate categories rather than forcing irrelevant keywords.",
          "Add photos, services, opening hours, payment details, and business descriptions where available.",
          "Check the listing periodically after website, location, phone, or opening-hour changes.",
          "Use Bing Places as part of a wider local citation and entity consistency routine.",
        ],
      },
      {
        id: "common-mistakes",
        heading: "Common mistakes to avoid",
        paragraphs: [
          "Most profile issues are not advanced SEO problems. They are accuracy, maintenance, and trust problems. That is what makes them costly: they are easy to overlook, but they affect both discovery and conversion.",
        ],
        bullets: [
          "Using categories that do not match the real business.",
          "Leaving holiday hours, service areas, or phone numbers outdated.",
          "Ignoring reviews or replying defensively.",
          "Uploading stock-like images instead of real business photos.",
          "Using different names, addresses, or phone numbers across directories.",
          "Linking every profile to the homepage when a location or service page would be more useful.",
          "Treating the profile as a one-time setup instead of an active local SEO asset.",
        ],
      },
      {
        id: "measurement",
        heading: "How to measure profile impact",
        paragraphs: [
          "Measurement should combine profile data with website and business outcomes. Profile views or calls are useful, but they become more meaningful when compared with organic landing pages, leads, bookings, calls, direction requests, and revenue.",
          "For SEO reporting, the goal is to show how local visibility supports real actions. A profile that drives calls, direction requests, appointment clicks, form submissions, and branded search growth is doing more than filling a citation checkbox.",
        ],
        bullets: [
          "Use UTM parameters on profile website links.",
          "Track calls, bookings, form submissions, and appointment clicks where possible.",
          "Compare profile actions with GA4 landing page and conversion data.",
          "Review Search Console branded and local query trends.",
          "Monitor review growth, rating quality, and response consistency.",
          "Check whether profile changes affect local pack visibility and lead quality.",
        ],
        closingParagraphs: [
          "Google Business Profile and Bing Places are simple on the surface, but they are becoming more important as search becomes more local, more conversational, and more action-oriented. In 2026, they should be treated as living trust assets, not forgotten directory listings.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is Google Business Profile?",
        answer:
          "Google Business Profile is Google's local business listing system. It helps businesses manage how they appear across Google Search and Google Maps, including hours, reviews, photos, services, products, contact details, and website links.",
      },
      {
        question: "What is Bing Places?",
        answer:
          "Bing Places is Microsoft's local business listing platform. It helps businesses manage local information that can appear across Bing and related Microsoft search experiences.",
      },
      {
        question: "Do Google Business Profile and Bing Places help SEO?",
        answer:
          "Yes. They support local visibility, branded search trust, map discovery, reviews, entity consistency, and conversion paths such as calls, directions, bookings, and website visits.",
      },
      {
        question: "Why are local profiles important for AI search?",
        answer:
          "AI assistants need reliable business facts before they can recommend, compare, contact, or help users take action. Accurate profiles give search and AI systems better information to work with.",
      },
      {
        question: "Is Bing Places worth maintaining?",
        answer:
          "Yes, especially for businesses that want consistent local visibility across Microsoft search surfaces. It is usually a low-effort way to improve entity consistency and local coverage.",
      },
      {
        question: "How often should business profiles be updated?",
        answer:
          "Review them whenever hours, services, products, locations, contact details, photos, or booking options change. For active businesses, a monthly review is a sensible baseline.",
      },
    ],
  },
  {
    slug: "social-media-seo-ai-era",
    title: "Social Media SEO in the AI Era",
    excerpt:
      "A practical look at how social media affects SEO in 2026, from branded SERP visibility and content discovery to AI Overviews, LLM citations, and off-page authority.",
    metaDescription:
      "Learn how social media supports SEO, AI visibility, branded search, content discovery, and trust in the AI search era.",
    category: "Social Media SEO",
    date: "Jul 2026",
    sections: [
      {
        id: "what-social-media-seo-is",
        heading: "What social media SEO means in 2026",
        paragraphs: [
          "Social media SEO is the practice of making brand, creator, and content activity on social platforms easier to discover, understand, trust, and connect back to the wider organic search strategy.",
          "It does not mean that every like, share, or follower count is a direct Google ranking factor. The more useful way to think about it is that social media can influence discovery, branded demand, entity recognition, content distribution, reputation, and the sources people and AI systems encounter when researching a topic.",
          {
            text: "This is why social media now sits inside a wider off-page SEO strategy. The website is still the home base, but platforms such as YouTube, LinkedIn, Reddit, Instagram, TikTok, Facebook, and niche communities can shape how people search for a brand and how confidently search systems understand it.",
            links: [
              {
                text: "off-page SEO strategy",
                href: "/blog/off-page-seo-in-2026",
              },
            ],
          },
        ],
        bullets: [
          "Social profiles can rank for branded searches and occupy more SERP real estate.",
          "Social content can be discovered directly inside Google results, platform search, and AI-assisted answers.",
          "Useful posts can create secondary demand by encouraging people to search for the brand, product, person, or topic later.",
          "Community conversations can reveal how real users describe problems, objections, comparisons, and alternatives.",
          "Social platforms can help distribute assets that earn links, mentions, embeds, newsletter references, and PR opportunities.",
        ],
      },
      {
        id: "how-social-media-impacts-seo",
        heading: "How social media impacts SEO",
        paragraphs: [
          "The SEO impact of social media is mostly indirect, but indirect does not mean unimportant. Search visibility is shaped by more than what happens on a website. It is shaped by what people search, where they discover a brand, what independent sources mention it, and whether the same entity is described consistently across the web.",
          "A strong social presence can help SEO by improving content distribution. When an article, tool, video, report, or opinion reaches the right audience, it has a better chance of earning links, branded searches, newsletter mentions, podcast references, forum discussions, and PR coverage.",
          "It can also help search intent research. Comments, replies, DMs, Reddit threads, LinkedIn discussions, and YouTube comments often reveal the exact language people use before that language appears in keyword tools.",
        ],
        comparisonTable: {
          columns: ["Social Activity", "SEO Impact", "What To Measure"],
          rows: [
            ["Consistent branded profiles", "Improves branded SERP coverage and entity consistency.", "Branded rankings, profile visibility, knowledge panel signals, referral clicks."],
            ["Educational posts and clips", "Creates demand and supports topical authority beyond the website.", "Branded search growth, assisted conversions, engagement quality."],
            ["Community discussions", "Reveals real user language, pain points, and comparison intent.", "Repeated questions, objections, product terms, competitor mentions."],
            ["Social distribution of assets", "Increases the chance of links, mentions, embeds, and PR pickup.", "Backlinks, unlinked mentions, newsletter references, referring domains."],
            ["YouTube and video content", "Can appear in Google results and support richer search visibility.", "Video impressions, watch time, SERP appearances, embedded page engagement."],
          ],
        },
      },
      {
        id: "social-media-in-ai-search",
        heading: "Social media in AI search and LLM visibility",
        paragraphs: [
          {
            text: "AI search has made social media more important because AI systems often need fresh, human, experience-led sources to answer messy real-world questions. Google's own guidance on generative AI search says SEO best practices still matter because AI features are rooted in Search ranking and quality systems, while also rewarding useful, non-commodity content and first-hand experience.",
            links: [
              {
                text: "Google's own guidance on generative AI search",
                href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
              },
            ],
          },
          {
            text: "The shift is visible in citation data too. Semrush's study of the most-cited domains in LLM responses placed community, social, and content platforms such as Reddit, LinkedIn, Wikipedia, Medium, YouTube, Facebook, Quora, and Instagram among the domains that AI systems reference frequently.",
            links: [
              {
                text: "Semrush's study of the most-cited domains in LLM responses",
                href: "https://www.semrush.com/blog/most-cited-domains-ai/",
              },
            ],
          },
          "This does not mean every brand should chase every platform. It means social content is increasingly part of the public evidence layer around a brand, person, product, or topic. If that evidence is thin, inconsistent, overly promotional, or absent, AI systems and users have less to work with.",
        ],
        bullets: [
          "Reddit-style discussions can surface authentic experience, objections, and comparisons.",
          "LinkedIn can strengthen professional entity signals for people, teams, and B2B brands.",
          "YouTube can support search visibility through videos, transcripts, embeds, and VideoObject schema on relevant pages.",
          "Instagram and TikTok can influence discovery and branded demand, especially where visuals, locations, products, and creators matter.",
          "Quora, forums, and niche communities can reveal questions that deserve stronger website content.",
        ],
        chart: {
          title: "Social and Content Platforms Cited by LLMs",
          subtitle: "ChatGPT, Google AI Mode, and Perplexity: October 2025",
          axisLabel: "Percentage of LLM responses with a citation",
          sourceLabel: "Theme-adapted visual recreation based on Semrush's study of 230K prompts in October 2025.",
          highlightedLabels: ["linkedin.com", "youtube.com", "facebook.com", "instagram.com"],
          rows: [
            { label: "reddit.com", value: 9.7 },
            { label: "linkedin.com", value: 8.9 },
            { label: "wikipedia.org", value: 7.6 },
            { label: "medium.com", value: 4.8 },
            { label: "youtube.com", value: 4.1 },
            { label: "google.com", value: 4.0 },
            { label: "nih.gov", value: 4.0 },
            { label: "forbes.com", value: 3.3 },
            { label: "amazon.com", value: 2.6 },
            { label: "microsoft.com", value: 2.5 },
            { label: "arxiv.org", value: 2.5 },
            { label: "prnewswire.com", value: 2.1 },
            { label: "blog.google", value: 1.9 },
            { label: "facebook.com", value: 1.8 },
            { label: "quora.com", value: 1.8 },
            { label: "moldstud.com", value: 1.6 },
            { label: "apple.com", value: 1.5 },
            { label: "mdpi.com", value: 1.4 },
            { label: "g2.com", value: 1.4 },
            { label: "instagram.com", value: 1.4 },
          ],
        },
        imageCarousel: {
          title: "Examples of Social Sources in AI Overviews",
          description:
            "These screenshots show YouTube and Facebook results appearing as cited or supporting examples inside an AI Overview source panel.",
          images: [
            {
              src: "/article-images/ai-overview-youtube-social-source.png",
              alt: "AI Overview source panel highlighting a YouTube result for a brownie-related query.",
              caption:
                "YouTube result highlighted inside an AI Overview source panel, showing how video platforms can become part of AI-assisted discovery.",
            },
            {
              src: "/article-images/ai-overview-facebook-blue-bowl.png",
              alt: "AI Overview source panel highlighting a Facebook result from Blue Bowl Recipes.",
              caption:
                "Facebook content highlighted in an AI Overview source panel, showing that social posts can appear alongside traditional web pages.",
            },
            {
              src: "/article-images/ai-overview-facebook-recipetin.png",
              alt: "AI Overview source panel highlighting a Facebook result from RecipeTin Eats.",
              caption:
                "Another Facebook example in an AI Overview source panel, reinforcing how platform content can support search and AI visibility.",
            },
          ],
        },
      },
      {
        id: "platform-by-platform",
        heading: "Platform-by-platform SEO opportunities",
        paragraphs: [
          "Different platforms support SEO in different ways. The mistake is treating every channel as a place to repost the same caption. The better approach is to understand what each platform contributes to discovery, trust, and evidence.",
          {
            text: "YouTube deserves special attention because it is both a social platform and a search engine. A well-optimised video can rank on YouTube, appear in Google results, support a website page when embedded, and strengthen the wider organic strategy.",
            links: [
              {
                text: "well-optimised video",
                href: "/blog/youtube-seo-in-2026",
              },
            ],
          },
        ],
        bullets: [
          "LinkedIn: useful for B2B authority, expert commentary, employee advocacy, case study distribution, and professional entity visibility.",
          "YouTube: useful for tutorials, explainers, product demos, reviews, webinars, interviews, and embedded video SEO.",
          "Reddit and forums: useful for understanding real user language, pain points, comparisons, and reputation risks.",
          "Instagram: useful for visual proof, local discovery, product storytelling, creators, and brand familiarity.",
          "TikTok: useful for demand creation, short educational clips, product discovery, and early trend signals.",
          "Facebook: still useful for local communities, reviews, events, groups, and older audience segments in many markets.",
          "Pinterest: useful for visual search, evergreen inspiration, ecommerce, recipes, design, travel, fashion, and planning-led queries.",
        ],
      },
      {
        id: "how-to-optimise-social-profiles",
        heading: "How to optimise social profiles for SEO",
        paragraphs: [
          "Profile optimisation is the foundation. If the brand name, handles, bios, links, locations, descriptions, and visual identity are inconsistent, search engines and users receive a weaker entity signal.",
          {
            text: "At a technical level, a website can also use Organization or Person structured data with sameAs references to connect official social profiles to the main entity. Schema.org describes sameAs as a URL that unambiguously indicates the identity of the item.",
            links: [
              {
                text: "sameAs",
                href: "https://schema.org/sameAs",
              },
            ],
          },
        ],
        numberedSteps: [
          "Use a consistent brand, person, or organisation name across platforms.",
          "Keep handles as consistent as possible, especially for branded search clarity.",
          "Write bios that clearly explain who you help, what you do, and the topics you cover.",
          "Link back to the most relevant website page, not always only the homepage.",
          "Keep location, contact, and business information consistent where relevant.",
          "Use profile images and banners that match the wider brand identity.",
          "Add official social profile links to the website and structured data where appropriate.",
          "Refresh pinned posts, featured links, playlists, and highlights so the first impression is current.",
        ],
      },
      {
        id: "content-strategy",
        heading: "A social content strategy that supports SEO",
        paragraphs: [
          "The best social media strategy for SEO starts with assets worth discovering. That could be a guide, tool, dataset, template, case study, video, original opinion, research breakdown, or practical checklist.",
          "From there, social content should distribute and reframe the asset. One article can become a LinkedIn post, a short video, a YouTube explainer, a carousel, a Reddit discussion prompt, a newsletter section, and a series of FAQs. Each format should add something useful for that platform rather than simply pointing back to the article.",
          "The strongest signal is usefulness. If social posts help people understand a problem, make a decision, compare options, or do something more effectively, they are more likely to earn engagement that matters: saves, replies, shares, branded searches, mentions, links, and qualified traffic.",
        ],
        bullets: [
          "Turn strong website content into native social formats.",
          "Use social comments and questions to improve website FAQs and article sections.",
          "Repurpose videos into embedded website assets with transcripts and schema where useful.",
          "Create original data, tools, templates, and opinion-led content that people have a reason to reference.",
          "Use employee and expert voices where trust matters more than brand polish.",
          "Track which social topics lead to branded search, assisted conversions, links, and enquiries.",
        ],
      },
      {
        id: "measurement",
        heading: "How to measure social media's SEO impact",
        paragraphs: [
          "The biggest measurement mistake is expecting social media to behave like last-click organic search. Social often works earlier in the journey. It creates awareness, trust, memory, and demand before a user searches, visits, converts, or mentions the brand elsewhere.",
          "Measurement should connect platform metrics with search and business outcomes. A post with fewer likes but strong saves, profile visits, branded searches, demo requests, newsletter signups, or link pickup may be more valuable than a viral post that attracts the wrong audience.",
        ],
        bullets: [
          "Track branded search growth in Google Search Console.",
          "Review social referral traffic and assisted conversions in GA4.",
          "Monitor unlinked brand mentions, backlinks, newsletter mentions, and podcast references.",
          "Watch profile rankings and branded SERP coverage.",
          "Use UTM parameters for important campaign links.",
          "Compare social topics against organic search impressions, queries, and content updates.",
          "Track AI search visibility manually or with specialist tools where budget allows.",
        ],
        closingParagraphs: [
          "Social media is not a replacement for technical SEO, content strategy, or link building. It is the distribution, conversation, and evidence layer that helps people and search systems understand why a brand deserves attention.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does social media directly improve Google rankings?",
        answer:
          "Not in the simple sense of likes or follower counts acting as direct ranking factors. Social media usually supports SEO indirectly through discovery, branded searches, content distribution, links, mentions, reputation, and entity consistency.",
      },
      {
        question: "Can social media content appear in search results?",
        answer:
          "Yes. Social profiles, YouTube videos, Reddit threads, LinkedIn posts, Instagram content, TikTok results, and other platform pages can appear in search results depending on the query, platform accessibility, and search intent.",
      },
      {
        question: "Why does social media matter more in the AI era?",
        answer:
          "AI systems often draw from public web content and sources that show real experience, discussion, and up-to-date context. Social platforms and communities can become part of the evidence layer around a brand, person, product, or topic.",
      },
      {
        question: "Which social platform is best for SEO?",
        answer:
          "It depends on the audience and topic. YouTube is especially strong for search-led video discovery, LinkedIn is useful for B2B authority, Reddit and forums reveal real user language, and visual platforms can support product, local, creator, and lifestyle discovery.",
      },
      {
        question: "Should every website add social profile schema?",
        answer:
          "If the profiles are official and important to the entity, structured data with sameAs references can help connect the website to those profiles. It should be accurate, consistent, and supported by visible links where appropriate.",
      },
      {
        question: "How should SEO and social teams work together?",
        answer:
          "SEO teams can provide search intent, content gaps, priority topics, and measurement. Social teams can provide audience language, creative formats, distribution, community insight, and trend feedback. The strongest results happen when both teams plan around the same assets and business goals.",
      },
    ],
  },
  {
    slug: "youtube-seo-in-2026",
    title: "YouTube SEO in 2026: Audits, Embeds, and Video Schema",
    excerpt:
      "A practical guide to YouTube SEO in 2026, covering channel audits, video optimisation, embedded YouTube videos, and VideoObject schema markup.",
    metaDescription:
      "Learn YouTube SEO in 2026, including channel audits, embedded videos, optimisation tips, and VideoObject schema.",
    category: "Video SEO",
    date: "Jul 2026",
    sections: [
      {
        id: "what-youtube-seo-is",
        heading: "What YouTube SEO is in 2026",
        paragraphs: [
          "YouTube SEO is the process of making videos and channels easier to discover, understand, watch, and trust across YouTube, Google Search, Google video surfaces, and wider AI-assisted discovery.",
          "It is not only about adding tags or repeating keywords in a title. Good YouTube SEO connects audience intent, video packaging, content quality, retention, channel authority, website embeds, and structured data into one system.",
          "In 2026, YouTube SEO sits between search, content strategy, brand building, and off-page SEO. A useful video can rank on YouTube, appear in Google results, support AI visibility, earn branded searches, and make website pages more engaging.",
        ],
        bullets: [
          "Optimise the video title, description, thumbnail, chapters, transcript, and on-video content around real user intent.",
          "Improve watch behaviour by making the opening clear, useful, and aligned with the promise of the title and thumbnail.",
          "Use playlists and channel structure to group related topics.",
          "Support video discovery from the website with embedded videos, helpful surrounding content, and schema markup.",
          "Measure performance through views, retention, search traffic, referral clicks, leads, branded search, and assisted conversions.",
        ],
        link: {
          href: "/blog/off-page-seo-in-2026",
          label: "Read how YouTube fits into off-page SEO",
        },
      },
      {
        id: "benefits-of-youtube-seo",
        heading: "The benefits of YouTube SEO",
        paragraphs: [
          "The biggest benefit of YouTube SEO is discoverability. People use YouTube to learn, compare, review, troubleshoot, and validate whether they trust a person, brand, product, or service.",
          "For businesses and specialists, YouTube can also support authority. A well-structured video can demonstrate expertise faster than a page of copy, especially when the user needs to see a process, explanation, product, location, or result.",
        ],
        bullets: [
          "Increases visibility across YouTube search, suggested videos, Google Search, video results, and Google Discover where eligible.",
          "Builds trust by showing expertise, personality, process, and proof in a more human format.",
          "Supports website engagement when videos are embedded on relevant pages.",
          "Creates another discovery path for users who prefer watching before reading or enquiring.",
          "Can support branded demand when users discover the channel before searching for the brand directly.",
          "Provides reusable content that can be repurposed into articles, clips, social posts, FAQs, and sales enablement material.",
        ],
      },
      {
        id: "how-to-audit-a-youtube-channel",
        heading: "How to audit a YouTube channel",
        paragraphs: [
          "A YouTube SEO audit should start with the channel as a whole before moving into individual videos. The goal is to understand whether the channel has a clear topic focus, strong packaging, useful metadata, and content that earns attention after the click.",
          {
            text: "Tools can speed up the first pass. TubePilot's YouTube Channel Audit tool describes itself as a free tool for analysing channel performance and helping optimise growth and engagement. TubeRanker also provides a YouTube audit tool that can be used as part of a channel review workflow.",
            links: [
              {
                text: "TubePilot's YouTube Channel Audit tool",
                href: "https://tubepilot.ai/tools/youtube-channel-audit/",
              },
              {
                text: "TubeRanker",
                href: "https://tuberanker.com/youtube-audit",
              },
            ],
          },
          "The tool output should not replace judgement. A useful audit connects tool findings with actual search intent, audience behaviour, channel positioning, and business goals.",
        ],
        numberedSteps: [
          "Review the channel positioning: name, handle, banner, profile image, about section, links, and topic clarity.",
          "Check whether the channel has logical playlists and a clear content architecture.",
          "Review top videos by views, watch time, traffic source, retention, click-through rate, and conversions where available.",
          "Audit video titles for intent, clarity, differentiation, and promise accuracy.",
          "Review thumbnails for readability, contrast, subject clarity, and consistency across the channel.",
          "Check descriptions for useful summaries, links, timestamps, chapters, and supporting resources.",
          "Review captions, transcripts, and spoken content to see whether the video actually covers the search intent.",
          "Compare competing channels and videos to understand what formats, topics, lengths, and angles are already working.",
          "Prioritise fixes by potential impact: packaging, topic gaps, weak descriptions, missing chapters, poor embeds, and missing schema.",
        ],
      },
      {
        id: "video-level-optimisation",
        heading: "How to optimise individual YouTube videos",
        paragraphs: [
          "A video audit looks at whether each video earns the click and then satisfies the viewer. If a video has a good topic but weak packaging, it may never get watched. If the packaging is strong but the content does not deliver quickly, retention will suffer.",
          "The strongest optimisation usually starts before upload. Plan the target query, audience problem, opening hook, video structure, chapters, and supporting page before the video goes live.",
        ],
        bullets: [
          "Use a clear title that matches the viewer's problem or desired outcome.",
          "Design thumbnails that can be understood quickly on mobile and desktop.",
          "Write descriptions that summarise the video, include useful links, and add context without stuffing keywords.",
          "Add chapters with accurate timestamps so users can navigate the video quickly.",
          "Use captions or transcripts where possible to support accessibility and content understanding.",
          "Mention the main topic naturally in the spoken intro and deliver value early.",
          "Use end screens, playlists, and pinned comments to guide the next useful action.",
        ],
      },
      {
        id: "embedded-youtube-videos",
        heading: "Embedded YouTube videos on websites",
        paragraphs: [
          "Embedded YouTube videos can strengthen a webpage when the video genuinely supports the page intent. A product demo, tutorial, explainer, webinar clip, case study, or walkthrough can help users understand something faster than text alone.",
          "The mistake is embedding videos as decoration. A video should sit near relevant copy, answer the same search intent as the page, and have enough surrounding context for users and search engines to understand why it is there.",
          "From an SEO perspective, embedded videos can improve engagement and help a page qualify for richer video understanding when the page is crawlable, the video is visible, and the right structured data is present.",
        ],
        bullets: [
          "Place the video close to the section it supports rather than hiding it at the bottom of the page.",
          "Add a short intro explaining what the viewer will learn or see.",
          "Include a transcript or summary for accessibility, scannability, and search context.",
          "Use a strong static thumbnail or YouTube thumbnail that clearly represents the video.",
          "Lazy-load embeds where possible so the video does not hurt page performance.",
          "Make the video responsive so it works properly on mobile.",
          "Avoid embedding several heavy videos on one page unless they are genuinely useful.",
        ],
      },
      {
        id: "video-schema-markup",
        heading: "Video schema markup",
        paragraphs: [
          {
            text: "Video schema helps search engines understand video content on a webpage. Google's video structured data documentation explains that VideoObject markup can influence details shown in video results, such as the description, thumbnail URL, upload date, and duration, and can make it easier for Google to find the video.",
            links: [
              {
                text: "Google's video structured data documentation",
                href: "https://developers.google.com/search/docs/appearance/structured-data/video",
              },
            ],
          },
          "For embedded YouTube videos, the schema should describe the video that appears on the page and should match the visible content. Do not add video schema for a video that is hidden, irrelevant, blocked, or not actually useful to the page.",
          {
            text: "A practical VideoObject setup usually includes the video name, description, thumbnailUrl, uploadDate, duration where available, and embedUrl. If you need a quicker starting point, the TechnicalSEO Schema Markup Generator can help create a draft before you validate and adjust it for the page.",
            links: [
              {
                text: "TechnicalSEO Schema Markup Generator",
                href: "https://technicalseo.com/tools/schema-markup-generator/",
              },
            ],
          },
        ],
        comparisonTable: {
          columns: ["Schema Field", "Why It Matters", "Implementation Note"],
          rows: [
            ["name", "Tells search engines the video title.", "Match the visible video title or a clear page-level version of it."],
            ["description", "Explains what the video covers.", "Keep it accurate and aligned with the page copy."],
            ["thumbnailUrl", "Provides the preview image Google can associate with the video.", "Use a crawlable thumbnail URL."],
            ["uploadDate", "Clarifies when the video was published.", "Use ISO 8601 date format."],
            ["duration", "Helps describe video length.", "Use ISO 8601 duration format such as PT3M24S."],
            ["embedUrl", "Points to the embedded player.", "For YouTube, use the YouTube embed URL for the video."],
            ["hasPart or timestamps", "Can support key moments when implemented correctly.", "Use only when the chapters are accurate and useful."],
          ],
        },
        closingParagraphs: [
          "After adding video schema, test it with Google's Rich Results Test and inspect the page in Search Console once it is live. Schema is not a ranking shortcut, but it helps search systems interpret the video more accurately.",
        ],
      },
      {
        id: "youtube-seo-and-ai",
        heading: "YouTube SEO and AI visibility",
        paragraphs: [
          "YouTube is becoming more important in AI-era search because video can provide demonstrations, opinions, product context, tutorials, reviews, and first-hand explanations that are difficult to replace with text alone.",
          "AI systems and search experiences can use video content as part of the wider evidence layer around a topic. That does not mean every video will be cited, but it does mean optimised videos, transcripts, chapters, descriptions, embeds, and schema can make the content easier to interpret.",
          "For SEO specialists, the practical opportunity is to treat YouTube as both a search platform and an AI visibility asset. The video should answer a real user need, while the surrounding website page, transcript, and structured data help search systems understand how the video fits into the topic.",
        ],
        bullets: [
          "Use videos to demonstrate experience, not only to repeat a blog post in another format.",
          "Include transcripts or summaries so search systems and users can understand the content quickly.",
          "Add accurate chapters and timestamps for key moments.",
          "Embed the video on a relevant page with helpful surrounding copy.",
          "Use VideoObject schema when the embedded video is important to the page.",
          "Monitor whether videos appear in Google results, AI Overviews, and referral paths from AI-assisted platforms.",
        ],
        chart: {
          title: "YouTube in LLM Citation Visibility",
          subtitle: "ChatGPT, Google AI Mode, and Perplexity: October 2025",
          axisLabel: "Percentage of LLM responses with a citation",
          sourceLabel: "Theme-adapted visual recreation based on Semrush's study of 230K prompts in October 2025.",
          highlightedLabels: ["youtube.com"],
          rows: [
            { label: "reddit.com", value: 9.7 },
            { label: "linkedin.com", value: 8.9 },
            { label: "wikipedia.org", value: 7.6 },
            { label: "medium.com", value: 4.8 },
            { label: "youtube.com", value: 4.1 },
            { label: "google.com", value: 4.0 },
            { label: "nih.gov", value: 4.0 },
            { label: "forbes.com", value: 3.3 },
            { label: "amazon.com", value: 2.6 },
            { label: "microsoft.com", value: 2.5 },
            { label: "arxiv.org", value: 2.5 },
            { label: "prnewswire.com", value: 2.1 },
            { label: "blog.google", value: 1.9 },
            { label: "facebook.com", value: 1.8 },
            { label: "quora.com", value: 1.8 },
            { label: "moldstud.com", value: 1.6 },
            { label: "apple.com", value: 1.5 },
            { label: "mdpi.com", value: 1.4 },
            { label: "g2.com", value: 1.4 },
            { label: "instagram.com", value: 1.4 },
          ],
        },
      },
      {
        id: "youtube-seo-workflow",
        heading: "A practical YouTube SEO workflow",
        paragraphs: [
          "The best YouTube SEO workflow connects the channel, the video, and the website page. Treat the video as part of the wider organic search system rather than a standalone upload.",
        ],
        numberedSteps: [
          "Choose the audience problem or search intent before recording.",
          "Research competing YouTube and Google results for the topic.",
          "Plan the video structure, hook, chapters, and supporting website page.",
          "Optimise the title, thumbnail, description, chapters, captions, and playlist placement.",
          "Embed the video on the most relevant webpage with useful surrounding copy.",
          "Add VideoObject schema where the page contains an indexable, useful embedded video.",
          "Measure channel metrics and website outcomes together.",
          "Update titles, thumbnails, descriptions, embeds, and schema as performance data comes in.",
        ],
        closingParagraphs: [
          "YouTube SEO in 2026 is not only a creator tactic. It is part of modern organic visibility. When videos, webpages, schema, and audience intent work together, YouTube can support search discovery, trust, engagement, and business outcomes.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is YouTube SEO?",
        answer:
          "YouTube SEO is the process of optimising videos and channels so they are easier to discover, understand, watch, and trust across YouTube, Google Search, video results, and wider organic discovery surfaces.",
      },
      {
        question: "What should a YouTube SEO audit include?",
        answer:
          "A YouTube SEO audit should review channel positioning, playlists, titles, thumbnails, descriptions, chapters, captions, retention, traffic sources, competing videos, embeds, and any video schema used on the website.",
      },
      {
        question: "Which tools can help with a YouTube audit?",
        answer:
          "Tools such as TubePilot's YouTube Channel Audit and TubeRanker's YouTube Audit can help with the first pass, but the findings should still be reviewed against search intent, audience behaviour, and business goals.",
      },
      {
        question: "Do embedded YouTube videos help SEO?",
        answer:
          "They can help when the video supports the page intent, improves engagement, is visible to users, has useful surrounding context, and is supported by accurate VideoObject schema where appropriate.",
      },
      {
        question: "What is VideoObject schema?",
        answer:
          "VideoObject schema is structured data that describes a video on a webpage, including details such as the name, description, thumbnail, upload date, duration, and embed URL.",
      },
      {
        question: "Should every embedded YouTube video have schema markup?",
        answer:
          "No. Add video schema when the video is important to the page, visible to users, relevant to the page content, and accurately described by the markup.",
      },
    ],
  },
  {
    slug: "wikipedia-for-seo-and-knowledge-graphs",
    title: "Wikipedia for SEO, Knowledge Graphs, and AI Search",
    excerpt:
      "A practical look at what Wikipedia is, why it matters for SEO, how the backlink value has changed, and why it still matters in the AI search age.",
    metaDescription:
      "Learn how Wikipedia affects SEO, Knowledge Graphs, backlinks, entity trust, and AI search visibility.",
    category: "Authority Building",
    date: "Jul 2026",
    sections: [
      {
        id: "what-wikipedia-is",
        heading: "What Wikipedia is",
        paragraphs: [
          "Wikipedia is a free, community-edited online encyclopedia. Its purpose is not to promote brands, sell products, or help marketers build backlinks. Its purpose is to document notable topics using reliable, independent sources.",
          "That distinction matters for SEO. Wikipedia is powerful because it is trusted, heavily referenced, structured, and widely used across the web. But it is not a place where every business, person, product, or campaign automatically belongs.",
          "A Wikipedia page usually needs notability. That means the subject should have meaningful coverage from independent sources, not only its own website, social profiles, press releases, or paid placements.",
        ],
      },
      {
        id: "why-wikipedia-matters-for-seo",
        heading: "Why Wikipedia matters for SEO",
        paragraphs: [
          "From an SEO perspective, Wikipedia matters less as a ranking shortcut and more as an authority and entity signal. It can help search systems understand what a topic is, how it relates to other topics, and which sources support that understanding.",
          "For well-known people, organisations, places, books, films, public figures, products, and concepts, Wikipedia often becomes part of the public evidence layer around that entity. It can influence how users validate information and how search engines connect facts across the web.",
          "The benefit is not simply traffic from Wikipedia. The bigger benefit is credibility, entity clarity, and the possibility of supporting wider visibility in search features that depend on structured understanding.",
        ],
        bullets: [
          "It can support entity recognition when a subject is notable and well documented.",
          "It can help users validate public information about a person, organisation, place, or topic.",
          "It can contribute to the broader source ecosystem around a brand or entity.",
          "It can send referral traffic when a citation is genuinely useful.",
          "It can support trust when it aligns with independent coverage, structured data, Wikidata, and consistent brand information elsewhere.",
        ],
      },
      {
        id: "knowledge-graphs",
        heading: "Wikipedia and search engine knowledge graphs",
        paragraphs: [
          "A knowledge graph is a structured way of understanding entities and the relationships between them. Instead of only matching words on pages, search engines use entity understanding to connect people, organisations, places, topics, products, and facts.",
          "Wikipedia and Wikidata are important in this context because they provide structured, widely referenced information about notable entities. They are not the only sources search engines use, but they can be part of the evidence that helps systems understand what an entity is and how it connects to other entities.",
          "This is why Wikipedia often appears around Knowledge Panels, entity results, and fact-based search experiences. It helps create a clearer public record, especially when it is supported by other reliable sources.",
        ],
        comparisonTable: {
          columns: ["Element", "Role in Search Understanding", "SEO Implication"],
          rows: [
            [
              "Wikipedia",
              "Provides encyclopedic context, citations, and public explanations of notable entities.",
              "Can support credibility and entity clarity, but should not be used as a promotional page.",
            ],
            [
              "Wikidata",
              "Stores structured facts about entities and relationships in a machine-readable way.",
              "Can help reinforce entity consistency when information is accurate and properly sourced.",
            ],
            [
              "Knowledge Graph",
              "Connects entities and facts so search engines can understand meaning beyond keywords.",
              "Makes consistent entity signals, reliable sources, schema, and public mentions more important.",
            ],
          ],
        },
      },
      {
        id: "backlinking-has-changed",
        heading: "What changed from a backlinking perspective",
        paragraphs: [
          "Years ago, many SEOs treated Wikipedia as a dream backlink target because the domain had enormous authority. That mindset created abuse. People tried to insert links for ranking value, not because the link genuinely improved the article.",
          "Wikipedia responded by making external links nofollow. That means Wikipedia should not be treated as a clean follow-link strategy or a way to pass traditional link equity.",
          "This does not make Wikipedia worthless for SEO. It changes the reason it matters. The value is now closer to citation quality, referral discovery, entity validation, and knowledge graph support than direct PageRank-style link building.",
        ],
        bullets: [
          "Do not add Wikipedia links for self-promotion or backlink value.",
          "Do not create or edit a page unless the subject has genuine notability and independent coverage.",
          "A nofollow citation can still support discovery and trust when it is relevant.",
          "The best SEO outcome comes from becoming citation-worthy, not forcing a link into an article.",
          "If the source would not improve the Wikipedia article for readers, it probably should not be there.",
        ],
      },
      {
        id: "impact-in-the-ai-age",
        heading: "Wikipedia in the AI search age",
        paragraphs: [
          "In the AI search age, Wikipedia matters because AI systems and search engines need reliable context about entities. AI Overviews, answer engines, assistants, and LLM-powered discovery experiences all depend on understanding who or what something is, what it is connected to, and which sources support that understanding.",
          "That does not mean having a Wikipedia page guarantees AI visibility. It does not. But a well-sourced Wikipedia presence, supported by Wikidata, structured data, credible mentions, and consistent information across the web, can strengthen the broader entity footprint that AI systems may use when forming answers.",
          "The new opportunity is not to game Wikipedia. The opportunity is to build public evidence. Strong content, independent coverage, digital PR, original data, useful tools, and accurate structured information all make it easier for both search engines and AI systems to understand a brand or topic.",
        ],
        bullets: [
          "AI systems need entity context, not only keyword-optimised pages.",
          "Wikipedia can act as one public trust source for notable entities.",
          "Wikidata can reinforce structured facts when information is accurate.",
          "Independent sources matter because Wikipedia depends on external evidence.",
          "Brands should focus on consistency across their website, schema, social profiles, PR coverage, directories, and knowledge sources.",
        ],
        chart: {
          title: "Top Cited Domains on LLMs",
          subtitle: "ChatGPT, Google AI Mode, and Perplexity: October 2025",
          axisLabel: "Percentage of LLM responses with a citation",
          sourceLabel: "Theme-adapted visual recreation based on Semrush's study of 230K prompts in October 2025.",
          rows: [
            { label: "reddit.com", value: 9.7 },
            { label: "linkedin.com", value: 8.9 },
            { label: "wikipedia.org", value: 7.6 },
            { label: "medium.com", value: 4.8 },
            { label: "youtube.com", value: 4.1 },
            { label: "google.com", value: 4.0 },
            { label: "nih.gov", value: 4.0 },
            { label: "forbes.com", value: 3.3 },
            { label: "amazon.com", value: 2.6 },
            { label: "microsoft.com", value: 2.5 },
            { label: "arxiv.org", value: 2.5 },
            { label: "prnewswire.com", value: 2.1 },
            { label: "blog.google", value: 1.9 },
            { label: "facebook.com", value: 1.8 },
            { label: "quora.com", value: 1.8 },
            { label: "moldstud.com", value: 1.6 },
            { label: "apple.com", value: 1.5 },
            { label: "mdpi.com", value: 1.4 },
            { label: "g2.com", value: 1.4 },
            { label: "instagram.com", value: 1.4 },
          ],
        },
        link: {
          href: "https://www.semrush.com/blog/most-cited-domains-ai/",
          label: "View the Semrush AI citations study",
        },
      },
      {
        id: "how-to-approach-wikipedia-for-seo",
        heading: "How to approach Wikipedia for SEO",
        paragraphs: [
          "The safest way to approach Wikipedia is to stop thinking like a link builder and start thinking like an editor. The question is not, can I get a backlink? The question is, does this source help the public understand a notable topic more accurately?",
          "For most businesses, the better SEO strategy is not to force a Wikipedia page. It is to build the kind of independent evidence that would make the business, person, product, or topic genuinely notable over time.",
        ],
        numberedSteps: [
          "Check whether the subject has independent, reliable coverage from credible sources.",
          "Avoid using press releases, owned content, paid placements, or thin mentions as the main evidence.",
          "Use Schema.org markup on the official website, and keep it aligned with public entity sources such as Wikidata, Wikipedia, social profiles, business listings, and credible third-party coverage.",
          "Build authority through digital PR, useful tools, original research, industry coverage, and credible citations.",
          "Review Wikidata only where there is a legitimate entity record and accurate sourced information.",
          "Treat Wikipedia citations as public evidence and referral opportunities, not ranking shortcuts.",
        ],
        closingParagraphs: [
          "Wikipedia is still relevant to SEO, but the value has shifted. It is no longer about chasing a powerful backlink. It is about entity clarity, trustworthy public evidence, and the way search engines and AI systems understand the web.",
        ],
        link: {
          href: "/blog/off-page-seo-in-2026",
          label: "Read the related Off-Page SEO article",
        },
      },
    ],
    faqs: [
      {
        question: "Is Wikipedia good for SEO?",
        answer:
          "Yes, but not mainly because of backlink value. Wikipedia can support SEO through trust, entity clarity, referral traffic, citations, and its role in the wider public knowledge ecosystem.",
      },
      {
        question: "Are Wikipedia backlinks follow or nofollow?",
        answer:
          "Wikipedia external links are generally nofollow, so they should not be treated as a traditional follow backlink strategy.",
      },
      {
        question: "Can anyone create a Wikipedia page?",
        answer:
          "Anyone can start or submit a draft, but not every page belongs on Wikipedia. The subject needs notability supported by reliable, independent sources, and the article must be neutral rather than promotional. Owned content, press releases, social profiles, and paid mentions are usually not enough. If you are writing about yourself, your business, or a client, Wikipedia treats that as a conflict of interest, so it is safer to disclose the connection and use the draft or edit-request process.",
      },
      {
        question: "How does Wikipedia connect to Google's Knowledge Graph?",
        answer:
          "Wikipedia and Wikidata can be part of the public source ecosystem that helps search systems understand notable entities, relationships, and facts, although search engines use many sources and do not rely on Wikipedia alone.",
      },
      {
        question: "Does Wikipedia help AI visibility?",
        answer:
          "It can help indirectly when it strengthens entity understanding and public evidence, but it does not guarantee AI Overview or LLM visibility. It works best alongside credible mentions, schema, Wikidata, social profiles, and consistent brand information.",
      },
      {
        question: "What is the right Wikipedia strategy for SEO?",
        answer:
          "Build citation-worthy evidence first. Focus on notability, independent coverage, accurate entity information, and useful public sources instead of trying to force backlinks.",
      },
    ],
  },
  {
    slug: "off-page-seo-in-2026",
    title: "Off-Page SEO Is More Than Link Building",
    excerpt:
      "A practical view of off-page SEO in 2026, covering link building, YouTube SEO, Wikipedia, social media, and how authority is built beyond your own website.",
    metaDescription:
      "Explore off-page SEO in 2026, from links and YouTube to Wikipedia, social media, local profiles, and brand authority.",
    category: "Authority Building",
    date: "Jul 2026",
    sections: [
      {
        id: "what-off-page-seo-means",
        heading: "What off-page SEO means in 2026",
        paragraphs: [
          "Off-page SEO is the work that helps a website build authority, trust, and discoverability outside of its own pages. It includes backlinks, brand mentions, digital PR, local citations, social visibility, video discovery, reviews, and the wider signals that help people and search engines understand whether a brand is credible.",
          "In 2026, off-page SEO is less about chasing one magic ranking factor and more about building a strong footprint across the places where people discover, compare, and validate businesses. Search behaviour is spread across Google, YouTube, social platforms, AI answers, directories, communities, and publications.",
          "The goal is not only to get links. The goal is to become easier to find, easier to trust, and easier to reference.",
        ],
      },
      {
        id: "link-building",
        heading: "Link building remains the foundation",
        paragraphs: [
          "Link building is still one of the clearest off-page SEO disciplines because links connect your site to the wider web. A relevant link from a trusted website can support rankings, referral traffic, brand discovery, and topical authority.",
          "The important shift is quality. Strong link building is not about buying random placements or chasing every directory that accepts submissions. It is about creating great content, tools, data, resources, or stories that give other websites a real reason to reference you.",
          "Digital PR, credible business directories, partner mentions, and useful industry resources are often stronger than old-school link outreach because they create value beyond the backlink itself.",
        ],
        bullets: [
          "Prioritise links from websites with topical, local, or industry relevance.",
          "Use digital PR when you have a story, data point, expert quote, tool, or useful asset worth covering.",
          "Work with PR teams or partner agencies so SEO can support announcements, campaigns, interviews, and media opportunities.",
          "Treat paid or sponsored placements carefully and qualify them correctly with sponsored or nofollow attributes.",
          "Measure links alongside referral traffic, branded search movement, and real business outcomes.",
        ],
        link: {
          href: "/blog/link-building-in-2026",
          label: "Read the full Link Building in 2026 article",
        },
      },
      {
        id: "youtube-seo",
        heading: "YouTube SEO is part of off-page visibility",
        paragraphs: [
          "YouTube matters because it is both a discovery platform and a search engine in its own right. People use it to learn, compare, troubleshoot, review products, understand services, and decide whether they trust a person or brand.",
          "From an SEO perspective, YouTube can support off-page authority in a few ways. It can increase brand visibility, earn search demand, drive referral traffic, occupy more search result surfaces, and give people another format for understanding your expertise.",
          "A good YouTube SEO approach starts with intent. The video title, description, chapters, thumbnail, and spoken content should all make the topic clear. The video should answer a real question, not only exist because the brand wants to publish more content.",
        ],
        bullets: [
          "Research questions people ask before they buy, compare, or request help.",
          "Use clear video titles that match the topic and user intent.",
          "Write descriptions that summarise the value and link to useful supporting pages where relevant.",
          "Use chapters so users and search systems can understand the structure of the video.",
          "Turn strong website content into helpful video explainers, demos, walkthroughs, or opinion pieces.",
          "Track YouTube impact through views, engagement, referral clicks, assisted conversions, and branded search lift.",
        ],
      },
      {
        id: "google-business-profile-and-bing-places",
        heading: "Google Business Profile and Bing Places strengthen local trust",
        paragraphs: [
          {
            text: "For local and service-area businesses, Google Business Profile and Bing Places are some of the most practical off-page SEO assets to maintain. They help a business appear where people are already searching: map results, local packs, branded searches, and discovery searches for products or services nearby.",
            links: [
              {
                text: "Google Business Profile and Bing Places",
                href: "/blog/google-business-profile-bing-places-2026",
              },
            ],
          },
          "A complete profile does more than show a name and phone number. It helps customers confirm opening hours, service areas, categories, reviews, photos, products, services, booking options, and the correct website before they decide to enquire.",
          "Google Business Profile will usually get most of the attention because Google Search and Maps dominate local discovery in many markets. Bing Places still matters because Bing powers its own search experience and can support visibility across Microsoft surfaces where customers may still compare local options.",
        ],
        bullets: [
          "Claim and verify the listing instead of leaving business details unmanaged.",
          "Keep the business name, address, phone number, website, categories, and service areas consistent with the website and other directories.",
          "Add strong photos, service details, products, opening hours, and useful updates where relevant.",
          "Respond to reviews professionally and avoid fake or incentivised reviews.",
          "Use profile insights alongside Search Console, GA4, call tracking, and lead data to understand local demand.",
          "Treat these profiles as trust assets, not only citation boxes.",
        ],
      },
      {
        id: "wikipedia",
        heading: "Wikipedia is useful, but not a backlink shortcut",
        paragraphs: [
          "Wikipedia often comes up in off-page SEO conversations because it carries huge trust and visibility. The mistake is treating it like a simple backlink tactic.",
          "Wikipedia external links are generally nofollow, so they should not be viewed as a clean way to pass ranking authority. They can still matter for discovery, referral traffic, entity understanding, and source visibility, but only when the reference is genuinely useful and appropriate.",
          "The right way to think about Wikipedia is credibility, not manipulation. If your brand, research, tool, or content becomes a legitimate source that deserves to be cited, that is a signal of authority in the real world. If the only goal is to place a link, it is the wrong approach.",
        ],
        bullets: [
          "Do not use Wikipedia as a link-building shortcut.",
          "Only cite sources that genuinely support the page topic and meet editorial expectations.",
          "Understand that nofollow links can still support discovery and trust, even if they are not traditional authority-passing backlinks.",
          "Focus on becoming citation-worthy through useful research, data, tools, and public evidence.",
        ],
        link: {
          href: "/blog/wikipedia-for-seo-and-knowledge-graphs",
          label: "Read the full Wikipedia for SEO article",
        },
      },
      {
        id: "social-media",
        heading: "Social media supports demand and discovery",
        paragraphs: [
          "Social media is not traditional link building, and most social links are not treated like editorial backlinks. But social media still matters for off-page SEO because it can create awareness, demand, distribution, trust, and content discovery.",
          "A useful post can lead to branded searches. A strong opinion can lead to a journalist quote. A practical thread can lead to newsletter mentions. A case study can lead to podcast invites, partner conversations, or links from people who discovered the work socially first.",
          {
            text: "Social content can also support wider search visibility because platform posts, videos, discussions, and profiles can appear in SERPs and contribute to the broader entity signals that AI Overviews and LLM-powered discovery systems may use to understand a brand, person, or topic.",
            links: [{ text: "Social content can also support wider search visibility", href: "/blog/social-media-seo-ai-era" }],
          },
          "The mistake is measuring social only by whether the link passes SEO value. The stronger question is whether social activity helps the right people find, trust, share, reference, and search for the brand.",
        ],
        bullets: [
          "Use social media to distribute strong content, tools, case studies, research, and expert commentary.",
          "Repurpose articles into short posts, carousels, videos, and practical explainers.",
          "Engage with journalists, industry peers, partners, and communities where useful conversations already happen.",
          "Optimise social profiles and recurring content themes so they reinforce the same entities, services, topics, and expertise found on the website.",
          "Track branded search, referral traffic, assisted conversions, mentions, and content shares instead of only follower growth.",
          "Keep messaging consistent so social profiles, website content, directory listings, and PR mentions reinforce the same expertise.",
        ],
      },
      {
        id: "how-to-approach-off-page-seo",
        heading: "How to approach off-page SEO in 2026",
        paragraphs: [
          "The strongest off-page SEO strategy starts with the brand's real strengths. What expertise can be proven? What assets are worth referencing? Which stories are worth telling? Which platforms do customers already use to validate decisions?",
          "Once those answers are clear, the off-page work becomes more focused. Link building, YouTube SEO, Wikipedia, and social media stop being separate tactics and become different ways of helping the market discover and trust the same core value.",
        ],
        numberedSteps: [
          "Audit the current off-page footprint: backlinks, mentions, directories, YouTube presence, social profiles, and branded search demand.",
          "Create linkable assets such as guides, tools, studies, case studies, templates, local resources, or useful explainers.",
          "Use digital PR and partner collaboration to place strong assets in front of relevant publications and audiences.",
          "Build or improve YouTube content around questions, demos, comparisons, and expertise-led topics.",
          "Claim and maintain Google Business Profile and Bing Places listings for accurate local visibility and trust.",
          "Review Wikipedia and knowledge sources only where there is a legitimate citation or entity opportunity.",
          "Use social media to distribute content, create conversations, and increase branded demand.",
          "Measure visibility, referral traffic, branded search, mentions, assisted conversions, and link quality together.",
        ],
        closingParagraphs: [
          "Off-page SEO in 2026 is really about authority in the open web. Links still matter, but they work best when they are supported by useful content, credible mentions, video visibility, social discovery, and a brand footprint that feels trustworthy wherever people encounter it.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is off-page SEO?",
        answer:
          "Off-page SEO is the work done outside your own website to build authority, trust, discovery, and demand. It includes link building, digital PR, business directories, YouTube visibility, social media, mentions, reviews, and other external trust signals.",
      },
      {
        question: "Is link building still part of off-page SEO in 2026?",
        answer:
          "Yes. Link building is still a major part of off-page SEO, but the focus should be on relevant, credible links earned through useful content, tools, PR, partnerships, and legitimate citations.",
      },
      {
        question: "Does YouTube help SEO?",
        answer:
          "YouTube can support SEO by increasing brand visibility, answering search intent in video format, driving referral traffic, earning branded searches, and helping a brand occupy more discovery surfaces.",
      },
      {
        question: "Do Google Business Profile and Bing Places help off-page SEO?",
        answer:
          "Yes. They support local discovery, map visibility, trust, reviews, business information consistency, and branded validation outside your own website.",
      },
      {
        question: "Are Wikipedia links good for SEO?",
        answer:
          "Wikipedia links can support discovery and credibility, but they should not be treated as a shortcut for passing authority because external links are generally nofollow.",
      },
      {
        question: "Do social media links count as backlinks?",
        answer:
          "Social links are usually not the same as editorial backlinks. Their value is more often in distribution, awareness, branded search demand, relationship building, and the chance that other people discover and reference your content.",
      },
      {
        question: "What should an off-page SEO strategy focus on first?",
        answer:
          "Start with assets worth referencing, then use link building, PR, directories, YouTube, Wikipedia where appropriate, and social media to increase visibility and trust around those assets.",
      },
    ],
  },
  {
    slug: "link-building-in-2026",
    title: "Link Building in 2026: What Still Works",
    excerpt:
      "A practical look at modern link building, from sponsored links and guest posting to digital PR, business directories, and the difference between follow and nofollow backlinks.",
    metaDescription:
      "Learn what link building means in 2026, including digital PR, guest posting, directories, sponsored links, and nofollow links.",
    category: "Authority Building",
    date: "Jul 2026",
    sections: [
      {
        id: "what-link-building-means-now",
        heading: "What link building means in 2026",
        paragraphs: [
          "Link building is the process of earning links from other websites back to your own website. In SEO, those links matter because they can help search engines understand trust, relevance, authority, and how your brand fits into the wider web.",
          "In 2026, link building is not only about getting as many links as possible. My approach is more asset-led: create great content, useful resources, or tools that are genuinely worth linking back to, then use the right channels to help people discover them.",
          "The stronger approach is to earn links from places that make sense: industry publications, trusted local directories, digital PR coverage, partner mentions, useful resources, and websites that real people actually use.",
          "A good backlink should make sense even if search engines did not exist. If a potential customer, journalist, supplier, or industry peer would find the link useful, it is much more likely to be the kind of link worth having.",
        ],
      },
      {
        id: "benefits-of-link-building",
        heading: "The benefits of link building",
        paragraphs: [
          "The obvious benefit is authority. When credible websites refer to your site, it can support organic visibility, especially in competitive markets where many pages have similar content quality and technical foundations.",
          "The better benefit is trust. A link from a relevant publication, business association, local directory, or industry resource can help users discover the brand before they are ready to search for it directly.",
        ],
        bullets: [
          "Improves authority signals when links are relevant and earned from credible websites.",
          "Supports referral traffic from people who discover the business through another trusted source.",
          "Helps search engines understand brand relationships, local relevance, and topical relevance.",
          "Can increase branded search demand when PR coverage or directory visibility introduces people to the business.",
          "Strengthens competitive SEO performance when paired with useful content, technical SEO, and internal linking.",
        ],
      },
      {
        id: "follow-vs-nofollow-backlinks",
        heading: "Follow vs nofollow backlinks",
        paragraphs: [
          "A follow backlink is a normal link without a qualifying rel attribute such as nofollow or sponsored. It can be crawled and may pass ranking signals, depending on the quality and context of the page linking to you.",
          "A nofollow backlink includes rel=\"nofollow\" in the link. It tells search engines that the linking site does not want to pass endorsement signals in the normal way. Google now treats nofollow as a hint rather than a simple all-or-nothing command, but the practical SEO meaning is still clear: you should not value a nofollow link in the same way as a strong editorial follow link.",
          "There are also sponsored and UGC attributes. Sponsored is used for paid placements, sponsorships, advertorials, and other compensated links. UGC is used for user-generated content such as comments or forum posts. These attributes help clarify the relationship behind the link.",
        ],
        comparisonTable: {
          columns: ["Link Type", "What It Means", "Typical Use"],
          rows: [
            [
              "Follow link",
              "A standard link that may pass ranking signals when the linking page is trusted and relevant.",
              "Editorial mentions, resource links, partner pages, and genuine citations.",
            ],
            [
              "Nofollow link",
              "A link marked with rel=\"nofollow\" to avoid treating the link as a normal endorsement.",
              "Untrusted references, some directories, comments, forums, and platforms that do not want to pass link equity.",
            ],
            [
              "Sponsored link",
              "A paid or compensated link marked with rel=\"sponsored\" so search engines understand the commercial relationship.",
              "Sponsored posts, paid placements, advertorials, influencer campaigns, and paid media links.",
            ],
            [
              "UGC link",
              "A link marked with rel=\"ugc\" because it was added by users rather than the site owner or editorial team.",
              "Comments, forums, community posts, and user-submitted content.",
            ],
          ],
        },
      },
      {
        id: "sponsored-links",
        heading: "Sponsored links",
        paragraphs: [
          "Sponsored links are links placed because money, products, services, or another form of compensation changed hands. They are not automatically bad. Advertising, sponsorships, partnerships, and paid media are normal parts of the web.",
          "The SEO risk begins when a sponsored link is used to pass ranking credit as if it were an organic editorial endorsement. That is why paid placements should be qualified with rel=\"sponsored\" or rel=\"nofollow\".",
          "For businesses, the question should be: would this sponsorship still be worth doing for brand visibility, referral traffic, audience fit, or credibility if the link did not pass authority? If the answer is no, the link is probably doing too much of the strategic work.",
        ],
        bullets: [
          "Use sponsored links for visibility, awareness, referral traffic, and partnership value.",
          "Avoid relying on paid placements as the main authority-building strategy.",
          "Make sure paid links are disclosed and correctly qualified with sponsored or nofollow attributes.",
          "Be careful with sites that sell links at scale, publish thin sponsored articles, or accept any niche without editorial standards.",
        ],
      },
      {
        id: "guest-posting-reality",
        heading: "Guest posting has changed",
        paragraphs: [
          "Guest posting used to feel like a clean exchange: you bring useful expertise to another website, they get quality content, and you earn a relevant author link or contextual link. That version still exists, but it is harder to find.",
          "From my own experience, guest posting has become very similar to buying links in many cases. When you target a website and ask to write for them, they often respond with a fee because they know exactly how powerful their links can be. The conversation quickly moves away from editorial contribution and towards placement cost.",
          "That does not mean every guest post is bad. A thoughtful article on a genuinely relevant website can still support brand authority and referral traffic. But if the main selling point is the strength of the backlink, and the site is charging mostly for that link, then it should be treated with caution.",
        ],
        bullets: [
          "Prioritise sites with real audiences, real editorial standards, and topical relevance.",
          "Avoid guest post farms that sell placements across unrelated categories.",
          "Do not force exact-match anchor text into articles where it feels unnatural.",
          "Treat paid guest posts as sponsored placements and qualify the links correctly.",
          "Focus on expertise and brand visibility first, not only the link metric.",
        ],
      },
      {
        id: "digital-pr",
        heading: "Digital PR is usually the strongest route",
        paragraphs: [
          "Digital PR is one of the most effective link-building routes because it earns attention rather than asking for a link directly. The link is a by-product of a useful story, data point, campaign, expert quote, local angle, or newsworthy asset.",
          "This is where authority building becomes closer to brand building. A publication is more likely to mention and link to a business when there is a strong reason: original research, a helpful tool, a founder insight, a timely comment, a community initiative, or a genuinely interesting story.",
          "As an SEO specialist, this is also where collaboration matters. Working with PR teams inside your company, or with partner agencies already running media and communications work, can create link-building opportunities that would be difficult to find through cold outreach alone.",
          "Digital PR is ideal because it can create opportunities beyond the backlink itself. A strong campaign can open doors for media mentions, expert commentary, industry relationships, referral traffic, and future collaborations.",
          "Digital PR is not always quick, and it is not guaranteed. But when it works, the links tend to be more defensible because they come from editorial judgement rather than a link placement transaction.",
        ],
        numberedSteps: [
          "Find the topics where your expertise, data, or opinion can add something useful.",
          "Create a story, content asset, or tool that journalists, industry writers, or local publications would care about.",
          "Speak to internal PR teams or partner agencies so SEO can support planned announcements, campaigns, interviews, and media opportunities.",
          "Build a focused media list instead of blasting every publication you can find.",
          "Pitch the angle clearly, with a short summary, useful evidence, and why it matters now.",
          "Make it easy for the writer to cite your brand, link to the source, or ask follow-up questions.",
        ],
      },
      {
        id: "business-directories",
        heading: "Business directories still matter when they are credible",
        paragraphs: [
          "Business directories are still useful, especially for local SEO, B2B discovery, and trust signals. The key is quality. A credible directory should help users verify a business, understand what it offers, and find consistent contact or location details.",
          "The strongest directory work is not about submitting to hundreds of low-quality sites. It is about being present in the places customers, suppliers, search engines, and local platforms expect to see a legitimate business.",
          "This can create real opportunities too. The right business directory can support local discovery, supplier research, partnership enquiries, and trust before somebody even reaches your website.",
        ],
        bullets: [
          "Use Google Business Profile and other relevant local platforms where appropriate.",
          "Keep name, address, phone number, website, and business category details consistent.",
          "Prioritise directories with real local, industry, or professional relevance.",
          "Avoid low-quality directory networks created mainly to sell links.",
          "Review listings periodically so outdated contact details do not weaken trust.",
        ],
      },
      {
        id: "wikipedia-and-nofollow",
        heading: "Why Wikipedia is not the shortcut people thought it was",
        paragraphs: [
          "For years, people treated Wikipedia as one of the dream backlinks because of its authority. The problem is that Wikipedia understood that too. To reduce spam and stop people from abusing the platform for rankings, its external links have long used nofollow.",
          "That does not make Wikipedia useless. A citation from Wikipedia can still send referral traffic, support discovery, and place a source in a trusted context. But it should not be treated as a clean follow backlink strategy.",
          "The broader lesson is important: if a platform becomes famous for link value, it usually becomes stricter. That is why sustainable link building has to move beyond chasing loopholes.",
        ],
      },
      {
        id: "how-to-build-links-in-2026",
        heading: "How to approach link building in 2026",
        paragraphs: [
          "A practical link-building strategy should begin with the business, not the backlink tool. Look at who needs to trust the brand, where those people spend time, which publications shape the market, and which directories or platforms validate the business.",
          "Then build assets worth referencing. This could be a guide, a data study, a case study, a useful calculator, a local resource, a technical explainer, an interactive tool, or a strong opinion backed by experience.",
          "For me, this is the centre of good link building: create something worth linking to first. Digital PR and business directories then become the practical routes for earning visibility, mentions, trust, and opportunities around that work.",
        ],
        numberedSteps: [
          "Audit existing backlinks and separate strong links from spam, irrelevant directories, or old low-value placements.",
          "Fix the basics first: useful pages, strong internal links, crawlable content, clear service pages, and accurate business information.",
          "Choose the authority gaps that matter, such as local trust, industry credibility, PR visibility, or partner mentions.",
          "Build a target list across digital PR prospects, relevant directories, partner websites, associations, and niche publications.",
          "Create something worth citing before asking for coverage or links.",
          "Track link quality, referral traffic, branded search movement, and business outcomes rather than reporting only the number of links built.",
        ],
        closingParagraphs: [
          "The best link building in 2026 is less about chasing loopholes and more about earning references that make sense in the real world. Great content and useful tools create the reason to link, while digital PR and credible business directories help turn that value into visibility, trust, and opportunity.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is link building still important in 2026?",
        answer:
          "Yes. Links still help search engines and users understand authority, relevance, and trust. The difference is that quality, context, and legitimacy matter far more than link volume.",
      },
      {
        question: "What is the difference between a follow and nofollow backlink?",
        answer:
          "A follow backlink is a normal link that may pass ranking signals. A nofollow backlink uses rel=\"nofollow\", which tells search engines not to treat the link as a normal endorsement.",
      },
      {
        question: "Are sponsored links bad for SEO?",
        answer:
          "Sponsored links are not bad when they are used honestly for advertising, awareness, or referral traffic. They become risky when they are paid placements designed to pass ranking credit without rel=\"sponsored\" or rel=\"nofollow\".",
      },
      {
        question: "Does guest posting still work?",
        answer:
          "Guest posting can still work when the website is relevant, editorially selective, and useful to a real audience. It becomes risky when the placement is mainly a paid link transaction.",
      },
      {
        question: "What is the most effective link-building method?",
        answer:
          "Digital PR and credible business directories are often the most effective routes because they create trust signals, referral opportunities, and links that make sense beyond SEO metrics.",
      },
      {
        question: "Are Wikipedia backlinks useful?",
        answer:
          "Wikipedia links can support discovery and referral traffic, but they should not be treated as a follow backlink strategy because external links on Wikipedia are nofollow.",
      },
    ],
  },
  {
          slug: "how-to-create-gtm-tags-for-leads",
          title: "How to Create GTM Tags for Lead Tracking",
          excerpt:
            "A practical guide to tracking successful form submissions, email link clicks, and book a call buttons in Google Tag Manager and GA4.",
          category: "Measurement",
          date: "Jun 2026",
          sections: [
            {
              id: "plan-the-lead-events",
              heading: "Plan the Lead Events Before Building Tags",
              paragraphs: [
                "Start by deciding which user actions count as lead activity. In this setup, the three lead actions are email link clicks, Book a Call clicks, and form submissions.",
                "The flow should be built in this order: create or confirm the Google tag in Google Tag Manager, build the GTM event tags and triggers, then register the useful parameters in Google Analytics so they can be used in reports.",
              ],
              bullets: [
                "generate_lead is the shared GA4 event name for contact-intent actions.",
                "lead_type explains whether the action was an email link click, Book a Call click, or form submission.",
                "page_url, lead_type, click_url, and form_id explain where and how the lead action happened.",
                "has_contacted marks users who completed any contact-intent action.",
              ],
              comparisonTable: {
                columns: ["Lead Action", "GA4 Event Name", "GTM Trigger", "Key Parameters"],
                rows: [
                  ["Email Link Click", "generate_lead", "Just Links where Click URL contains mailto:", "page_url, lead_type, click_url"],
                  ["Book a Call", "generate_lead", "Just Links where Click URL contains intro-call", "page_url, lead_type, click_url"],
                  ["Form Submission", "generate_lead", "Form Submission trigger", "page_url, lead_type, form_id"],
                ],
              },
            },
            {
              id: "what-are-ga4-event-tags-and-triggers",
              heading: "What Are GA4 Event Tags and Triggers?",
              paragraphs: [
                "In Google Tag Manager, a tag is the instruction that sends data somewhere. For this lead tracking setup, the most important tag type is Google Analytics: GA4 Event. A GA4 Event tag tells GTM what event name to send to GA4, which event parameters to include, and whether any user properties should be set.",
                "A trigger is the rule that decides when the tag should fire. The tag answers what should be sent, while the trigger answers when it should be sent. For example, the Email Link Click tag sends the generate_lead event with lead_type set to email_link_click, but the Just Links trigger makes sure it only fires when the clicked URL contains mailto:.",
              ],
              bullets: [
                "Choose Google Analytics as the tag type when you want to send a GA4 event.",
                "Use a GA4 Event tag named generate_lead for lead actions, then use lead_type to describe the action.",
                "Use triggers such as Just Links or Form Submission to control the exact interaction that fires the tag.",
                "Keep the tag and trigger names descriptive so Tag Assistant is easier to debug later.",
              ],
              imageLayout: "grid",
              imageBlocks: [
                {
                  src: "/article-images/gtm-choose-tag-type.png",
                  alt: "Google Tag Manager choose tag type screen showing Google Analytics, Google Ads, Floodlight, Google Tag, and Conversion Linker options.",
                  caption:
                    "The tag type screen is where you choose what GTM should send. For lead tracking in GA4, choose Google Analytics and create a GA4 Event tag.",
                },
                {
                  src: "/article-images/gtm-choose-trigger-type.png",
                  alt: "Google Tag Manager choose trigger type screen showing page view triggers and click triggers including All Elements and Just Links.",
                  caption:
                    "The trigger type screen is where you choose when the tag should fire. For email and Book a Call clicks, Just Links is useful because those actions happen through links.",
                },
              ],
            },
            {
              id: "tag-manager-google-tag",
              heading: "Tag Manager: Add the Google Tag First",
              paragraphs: [
                "Inside Google Tag Manager, the Google tag is the foundation. It connects the GTM container to the GA4 property so that the lead events created later are sent to the right place.",
                "The Measurement ID is the GA4 identifier that tells GTM which web data stream should receive the data. It usually starts with G-, such as G-ABC123XYZ. You can find it in Google Analytics by going to Admin, then Data Streams, selecting the website stream, and copying the Measurement ID.",
                "Once the Google tag is saved with the Measurement ID, each GA4 Event tag can reuse that configuration. This keeps the measurement setup cleaner than creating disconnected tracking for every lead action.",
              ],
              bullets: [
                "Use the Measurement ID from the GA4 web data stream you want to report into.",
                "The Measurement ID is different from the GTM container ID, which usually starts with GTM-.",
                "In this setup, the Google tag uses the Measurement ID first, then the GA4 Event tags send lead events through that same configuration.",
              ],
              imageBlocks: [
                {
                  src: "/article-images/gtm-google-tag-complete.png",
                  alt: "Google Tag Manager Google Tag configuration screen showing a completed Tag ID field.",
                  caption:
                    "After the GA4 Measurement ID is added to the Google Tag, GTM can send page and event data into the connected GA4 property.",
                },
              ],
            },
            {
              id: "what-are-event-parameters",
              heading: "What Are Event Parameters?",
              paragraphs: [
                "Event parameters are extra details sent with a GA4 event. The event name tells GA4 what happened, while the parameters explain the context around that action.",
                "For lead tracking, the event name on its own is not enough. If GA4 only receives generate_lead, the report can count lead activity but cannot easily explain which page, link, form, or CTA created it. That is why lead_type, page_url, click_url, and form_id are sent with the event.",
              ],
              bullets: [
                "page_url tells you where the lead action happened.",
                "lead_type keeps email clicks, booking clicks, and form submissions grouped consistently.",
                "click_url shows the destination clicked for email and booking actions.",
                "form_id identifies which form was submitted.",
                "These parameters become especially useful once they are registered as GA4 custom dimensions and used in Looker Studio tables or filters.",
              ],
            },
            {
              id: "why-use-event-parameters",
              heading: "Why Use Event Parameters Instead of Creating Events for Every Form, Link, or Button?",
              paragraphs: [
                "My preference is to keep the event structure simple and use parameters to carry the detail. In agency environments, I have seen setups where every form, button, or link gets its own event name. It can work at first, but it usually creates more maintenance than value.",
                "For example, a site could create separate events for contact_form_submit, footer_form_submit, pricing_form_submit, email_header_click, email_footer_click, and book_intro_call_click. The problem is that reporting then becomes messy. Every new button or form creates another naming decision, another trigger, another custom dimension conversation, and another QA task.",
                "A cleaner approach is to use generate_lead as the shared lead event, then use parameters like page_url, form_id, click_url, and lead_type to explain the context. The event tells GA4 that a lead action happened. The parameters explain where it happened and which element was involved.",
              ],
              bullets: [
                "It reduces unnecessary GTM maintenance when pages, forms, buttons, or links change.",
                "It keeps GA4 reports easier to group because the main lead actions stay consistent.",
                "It makes Looker Studio dashboards cleaner because filters can use lead_type, form_id, page_url, or click_url instead of dozens of event names.",
                "It improves QA because you test whether the right parameters are being passed rather than chasing many near-duplicate events.",
                "It scales better when a site adds new forms, landing pages, CTAs, or booking links.",
              ],
              comparisonTable: {
                columns: ["Comparison Area", "Separate Event Per Element", "Reusable Events With Parameters (Recommended)"],
                rows: [
                  [
                    "Event Structure",
                    "Creates many narrow events such as footer_form_submit, pricing_form_submit, email_header_click, and email_footer_click.",
                    "Uses generate_lead as the shared lead event, then uses parameters for the detail.",
                  ],
                  [
                    "GTM Maintenance",
                    "Every new form, button, or link can require another tag, trigger, naming decision, and QA check.",
                    "New pages or CTAs can often reuse the same tag pattern because page_url, form_id, click_url, and lead_type carry the context.",
                  ],
                  [
                    "GA4 Reporting",
                    "Reports become fragmented because similar actions are split across many event names.",
                    "Reports stay cleaner because the main lead actions are consistent and can be filtered or broken down by parameters.",
                  ],
                  [
                    "Looker Studio",
                    "Dashboards need extra blending, filters, or calculated fields to group near-duplicate events back together.",
                    "Dashboards can use lead_type, form_id, page_url, and click_url directly for tables, filters, and scorecards.",
                  ],
                ],
              },
              closingParagraphs: [
                "The key takeaway is that reusable events with parameters scale better. The tracking structure stays simple, while the parameters preserve the detail needed for GA4 analysis, Looker Studio dashboards, and future QA.",
              ],
            },
            {
              id: "what-are-user-properties",
              heading: "What Are User Properties?",
              paragraphs: [
                "User properties describe the user rather than only the single event. In this setup, has_contacted is used to mark a visitor who has taken a contact-intent action.",
                "That means email clicks, Book a Call clicks, and form submissions can all set has_contacted to TRUE. The individual event still explains the exact action, while the user property helps create a broader contacted-user segment.",
              ],
              bullets: [
                "Use event parameters when the value belongs to the action, such as the clicked URL or submitted form ID.",
                "Use user properties when the value should describe the user after the action, such as whether they have contacted you.",
                "In Looker Studio, has_contacted can help separate users who only browsed from users who showed lead intent.",
              ],
            },
            {
              id: "tag-manager-email-link-click",
              heading: "Tag Manager: Email Link Click",
              paragraphs: [
                "The email link click is an intent event. It does not prove that the visitor sent an email, but it does show that they tried to contact you through a mailto link.",
                "In GTM, create a GA4 Event tag that sends the event name generate_lead. Add event parameters for page_url, lead_type, and click_url, then set the user property has_contacted to TRUE.",
              ],
              bullets: [
                "page_url shows which page generated the email click.",
                "lead_type is set to email_link_click so the action can be grouped separately from bookings and form submissions.",
                "click_url stores the mailto destination that was clicked.",
                "has_contacted = TRUE lets reporting identify users who took a contact-intent action.",
              ],
              imageBlocks: [
                {
                  src: "/article-images/gtm-email-click-tag.png",
                  alt: "GA4 Event tag for an email link click using generate_lead with page_url, lead_type, click_url, and has_contacted configured.",
                  caption:
                    "The GA4 Email Link Click tag sends generate_lead with lead_type set to email_link_click, alongside page_url, click_url, and has_contacted.",
                },
                {
                  src: "/article-images/gtm-email-click-trigger.png",
                  alt: "Google Tag Manager Just Links trigger that fires when Click URL contains mailto.",
                  caption:
                    "The trigger uses Click URL contains mailto: so the tag fires only when someone clicks an email link.",
                },
              ],
            },
            {
              id: "tag-manager-book-a-call",
              heading: "Tag Manager: Book a Call",
              paragraphs: [
                "Book a Call clicks should be tracked separately because they usually show stronger commercial intent than a general email click. A visitor is moving towards a scheduled conversation, so the event deserves its own lead type.",
                "In GTM, create a GA4 Event tag that sends the event name generate_lead. Add page_url, lead_type, and click_url as event parameters, then set has_contacted to TRUE as a user property.",
              ],
              bullets: [
                "page_url shows which page or CTA placement generated the booking click.",
                "lead_type is set to book_a_call so booking intent can be reported separately.",
                "click_url records the booking destination, which helps if multiple booking links are used.",
                "has_contacted = TRUE keeps booking-click users in the broader contacted-user audience.",
              ],
              imageBlocks: [
                {
                  src: "/article-images/gtm-book-call-tag.png",
                  alt: "GA4 Event tag for Book a Call using generate_lead with page_url, lead_type, click_url, and has_contacted configured.",
                  caption:
                    "The GA4 Book a Call tag sends generate_lead with lead_type set to book_a_call, alongside page_url, click_url, and has_contacted.",
                },
                {
                  src: "/article-images/gtm-book-call-trigger.png",
                  alt: "Google Tag Manager Just Links trigger that fires when Click URL contains intro-call.",
                  caption:
                    "The Book a Call trigger uses Click URL contains intro-call so the event only fires for the intro-call or calendar link.",
                },
              ],
            },
            {
              id: "tag-manager-form-submission",
              heading: "Tag Manager: Form Submission",
              paragraphs: [
                "Form submission is the strongest lead action in this setup because the visitor has completed the enquiry form. It should be reported separately from click-based intent.",
                "In GTM, create a GA4 Event tag that sends the event name generate_lead. Add page_url, lead_type, and form_id as event parameters, then set has_contacted to TRUE as a user property.",
              ],
              bullets: [
                "page_url shows which page produced the submitted enquiry.",
                "lead_type is set to form_submission so confirmed form leads are easy to isolate.",
                "form_id captures the submitted form ID, such as form-submission.",
                "has_contacted = TRUE marks the user as someone who completed a meaningful contact action.",
              ],
              imageBlocks: [
                {
                  src: "/article-images/gtm-form-submission-tag.png",
                  alt: "GA4 Event tag for Form Submission using generate_lead with page_url, lead_type, form_id, and has_contacted configured.",
                  caption:
                    "The GA4 Form Submission tag sends generate_lead with lead_type set to form_submission, alongside page_url, form_id, and has_contacted.",
                },
                {
                  src: "/article-images/gtm-form-submission-trigger.png",
                  alt: "Google Tag Manager form submission trigger connected to the GA4 Form Submission tag.",
                  caption:
                    "The Form Submission trigger is attached to the GA4 Form Submission tag so GTM can fire the event when the form submit action is detected.",
                },
              ],
            },
            {
              id: "tag-assistant-validation",
              heading: "Tag Assistant: Confirm the Values Are Firing",
              paragraphs: [
                "After the GTM tags and triggers are created, use Tag Assistant preview mode to confirm that each event is sending the expected values. This step is where you check whether the tag is doing what the report needs it to do.",
                "In the tag details view, look for the event name, event settings table, and user properties. The event settings table should show the parameters you configured in GTM, and the user properties row should show has_contacted set to TRUE.",
              ],
              bullets: [
                "For form submissions, confirm generate_lead fires with page_url, lead_type, and form_id.",
                "For email clicks and Book a Call clicks, confirm generate_lead fires with page_url, lead_type, and click_url.",
                "Confirm the event name is generate_lead and the lead_type value matches the action you want to report in GA4 and Looker Studio.",
                "Confirm has_contacted is set to TRUE so the user can be included in contacted-user reporting.",
              ],
              imageBlocks: [
                {
                  src: "/article-images/gtm-tag-assistant-email-click.png",
                  alt: "Tag Assistant tag details for a GA4 Email Link Click event showing generate_lead, page_url, lead_type, click_url, and has_contacted.",
                  caption:
                    "Tag Assistant confirms the Email Link Click tag is sending generate_lead with lead_type set to email_link_click, plus page_url, click_url, and has_contacted.",
                },
                {
                  src: "/article-images/gtm-tag-assistant-form-submission.png",
                  alt: "Tag Assistant tag details for a GA4 Form Submission event showing generate_lead, page_url, lead_type, form_id, and has_contacted.",
                  caption:
                    "Tag Assistant confirms the Form Submission tag is sending generate_lead with lead_type set to form_submission, plus page_url, form_id, and has_contacted.",
                },
              ],
            },
            {
              id: "google-analytics-custom-definitions",
              heading: "Google Analytics: Register the Parameters",
              paragraphs: [
                "After the GTM tags are configured, move into Google Analytics. GA4 can receive event parameters, but custom definitions make those values easier to use in reports and explorations.",
                "Create event-scoped custom dimensions for generate_lead, page_url, lead_type, click_url, and form_id. Create the has_contacted custom definition as a user property so it can describe the user after they have taken a contact action.",
              ],
              bullets: [
                "Use event scope for generate_lead, page_url, lead_type, click_url, and form_id because those values describe the event that happened.",
                "Use user scope for has_contacted because it describes the user after contact intent has been recorded.",
                "Keep the names consistent between GTM and GA4 so Looker Studio fields are easy to understand later.",
              ],
              imageBlocks: [
                {
                  src: "/article-images/gtm-custom-definitions.png",
                  alt: "GA4 custom definitions table showing click_url, form_id, generate_lead, has_contacted, lead_type, and page_url.",
                  caption:
                    "The custom definitions list shows generate_lead, the lead parameters, and the has_contacted user property registered in GA4.",
                },
                {
                  src: "/article-images/gtm-custom-dimension-form.png",
                  alt: "GA4 new custom dimension form with Event scope selected and an event parameter dropdown.",
                  caption:
                    "Use event scope when creating a custom dimension for event parameters such as generate_lead, page_url, lead_type, click_url, and form_id.",
                },
              ],
            },
            {
              id: "looker-studio-reporting",
              heading: "Why This Matters for Looker Studio",
              paragraphs: [
                "The reason for adding event parameters and user properties is not just cleaner GA4 setup. The real value appears when the data reaches Looker Studio and stakeholders need to understand which pages and actions create leads.",
                "With this structure, a dashboard can separate softer contact intent from stronger form submissions, compare lead actions by page, and show whether users are moving from visibility into actual enquiry behaviour.",
              ],
              bullets: [
                "Create scorecards for total email clicks, Book a Call clicks, and form submissions.",
                "Build tables that show page_url by lead_type so you can see which pages generate each action.",
                "Use click_url to audit which email or booking links are being used.",
                "Use form_id to separate forms if the site adds more enquiry forms later.",
                "Use has_contacted to segment users who have shown contact intent across any lead action.",
              ],
            },
          ],
          faqs: [
            {
              question: "Should a form submit button click count as a lead?",
              answer:
                "No. A click does not prove that validation passed or the form reached the server. Fire generate_lead from a thank-you page, confirmed data layer event, or another reliable success signal.",
            },
            {
              question: "Should email and Book a Call clicks use separate event names?",
              answer:
                "Not in this setup. Use generate_lead as the shared event name, then separate the actions with lead_type values such as email_link_click and book_a_call. This keeps GA4 cleaner while still preserving the reporting detail.",
            },
            {
              question: "Can GTM confirm that somebody sent an email or booked a meeting?",
              answer:
                "A website click only confirms intent. To measure the completed outcome, use a confirmation page, a supported booking-platform event, or a CRM integration.",
            },
            {
              question: "What information should not be sent to GA4?",
              answer:
                "Do not send personally identifiable information such as names, email addresses, phone numbers, or message contents. Use non-personal labels such as form_name or lead_type instead.",
            },
          ],
  },
  {
    slug: "ai-is-reshaping-search-reporting",
    title: "AI Is Reshaping Search Reporting",
    excerpt:
      "AI search changes how people discover, compare, and decide. Organic reporting needs to account for visibility, assisted journeys, and answer engine presence.",
    metaDescription:
      "Learn how AI search changes SEO reporting, from visibility and assisted journeys to answer engine presence.",
    category: "AI Search",
    date: "Jun 2026",
    sections: [
      {
        id: "why-reporting-needs-to-change",
        heading: "Why reporting needs to change",
        paragraphs: [
          "Traditional SEO reporting was built around rankings, clicks, and landing page sessions. Those still matter, but they do not explain the full journey when AI summaries, answer engines, and conversational search shape the first impression.",
          "A user may see a brand in an AI Overview, ask a follow up question in Copilot, return later through organic search, and finally convert through a branded query. If the report only counts the final click, the value of organic search is under reported.",
        ],
      },
      {
        id: "what-ai-visibility-adds",
        heading: "What AI visibility adds",
        paragraphs: [
          {
            text: "AI visibility is not a replacement for SEO. It is another layer of evidence that your content is understood, trusted, and useful enough to be surfaced in generated answers.",
            links: [{ text: "AI visibility is not a replacement for SEO", href: "/blog/geo-is-not-a-replacement-for-seo" }],
          },
          "The practical work remains familiar: clear information architecture, crawlable pages, accurate entities, strong topical coverage, useful content, and consistent brand signals across the web.",
        ],
        bullets: [
          "Track whether key topics trigger AI Overviews or answer engine citations.",
          "Review which pages are most likely to support AI assisted discovery.",
          "Compare AI visibility with Search Console impressions and organic landing page engagement.",
          "Look for branded search lift after non branded AI exposure.",
        ],
      },
      {
        id: "how-to-report-it",
        heading: "How to report it",
        paragraphs: [
          {
            text: "A stronger organic report combines search visibility, AI visibility, and commercial outcomes. Google Search Console shows demand and query movement. GA4 shows behaviour after the click. Manual AI checks and third party monitoring can show whether the brand is present in generated answers.",
            links: [
              {
                text: "stronger organic report",
                href: "/blog/looker-studio-dashboards-for-reporting",
              },
            ],
          },
          "Tools such as SEMrush and Similarweb can help report on AI visibility data, depending on the markets and features available. GA4 can also support this work through referral traffic, where visits from platforms such as ChatGPT, Perplexity, Copilot, or Gemini may appear as referring sources.",
          "The goal is not to flood a report with more numbers. The goal is to connect visibility to decisions, leads, purchases, and content priorities.",
        ],
      },
      {
        id: "what-to-change-first",
        heading: "What to change first",
        paragraphs: [
          "Start with the queries and pages that already matter commercially. Then assess whether those topics are clear enough for both search engines and AI systems to interpret.",
          "For many sites, the first gains come from improving content structure, answering specific user questions, adding evidence, and aligning internal links around topic clusters.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does AI search make SEO reporting less important?",
        answer:
          "No. It makes reporting more important because the journey is less linear. SEO reports need to show visibility, engagement, and contribution to business outcomes.",
      },
      {
        question: "Should AI Overview visibility be treated as a conversion metric?",
        answer:
          "Not on its own. It is a visibility signal. It becomes more useful when compared with branded demand, assisted organic sessions, leads, and purchases.",
      },
      {
        question: "What should be included in an AI search report?",
        answer:
          "Include query visibility, landing page performance, AI answer presence, entity coverage, content gaps, and the commercial actions that organic search supports.",
      },
    ],
  },
  {
    slug: "seo-metrics-that-businesses-care-about",
    title: "SEO Metrics That Businesses Actually Care About",
    excerpt:
      "Most businesses do not care about SEO metrics in isolation. They care about whether organic search creates demand, leads, purchases, and useful insight.",
    metaDescription:
      "Learn which SEO metrics matter to businesses, from organic leads and revenue to demand, insight, and technical impact.",
    category: "Measurement",
    date: "Jun 2026",
    sections: [
      {
        id: "the-metric-problem",
        heading: "The metric problem",
        paragraphs: [
          "Rankings, impressions, clicks, and average position are useful diagnostic signals. They are not always useful boardroom language.",
          {
            text: "A business wants to know whether organic search is creating qualified demand, reducing paid dependency, supporting revenue, or uncovering customer intent. SEO reporting should translate technical signals into business meaning.",
            links: [
              {
                text: "SEO reporting",
                href: "/blog/looker-studio-dashboards-for-reporting",
              },
            ],
          },
        ],
      },
      {
        id: "metrics-that-connect-to-outcomes",
        heading: "Metrics that connect to outcomes",
        paragraphs: [
          "The strongest SEO metrics sit closer to business impact. They show what organic search is doing for leads, purchases, revenue, assisted journeys, and customer acquisition.",
          "This does not mean ignoring technical metrics. It means using them to explain why performance changed and what should happen next.",
        ],
        bullets: [
          "Organic leads and lead quality.",
          "Organic purchases and ecommerce revenue.",
          "Assisted conversions from organic landing pages.",
          "Non branded demand growth.",
          "Content contribution by topic or funnel stage.",
          "Technical fixes tied to measurable search impact.",
        ],
      },
      {
        id: "how-to-use-ga4-and-search-console",
        heading: "How to use GA4 and Search Console together",
        paragraphs: [
          "Search Console explains how people find the site. GA4 explains what people do after they arrive. One tool shows search demand and visibility. The other shows behaviour, engagement, and conversion.",
          "Together, they help move reporting from activity to impact. A page gaining impressions but not leads may need stronger intent alignment. A page with fewer clicks but higher conversion value may deserve more internal support.",
        ],
      },
      {
        id: "technical-seo-as-commercial-context",
        heading: "Technical SEO as commercial context",
        paragraphs: [
          "Technical SEO should not be reported as a checklist. It should be reported as risk, opportunity, and impact.",
          "A redirect fix, schema deployment, crawl improvement, or template change becomes more meaningful when it is connected to indexation, visibility, revenue pages, or lead generation paths.",
        ],
      },
    ],
    faqs: [
      {
        question: "Are rankings still worth reporting?",
        answer:
          "Yes, but rankings should not sit alone. They are most useful when connected to search demand, click through behaviour, and business outcomes.",
      },
      {
        question: "What is the best SEO metric for a business?",
        answer:
          "There is no single best metric. For lead generation it may be qualified organic leads. For ecommerce it may be organic revenue, assisted revenue, or purchase rate.",
      },
      {
        question: "How should technical SEO work be reported?",
        answer:
          "Report the technical change, the reason it mattered, the affected templates or pages, and the search or commercial impact that followed.",
      },
    ],
  },
  {
    slug: "geo-is-not-a-replacement-for-seo",
    title: "GEO Is Not a Replacement for SEO",
    excerpt:
      "Generative engine optimisation is often framed as a new discipline. In practice, most of the durable work still comes from strong SEO fundamentals.",
    metaDescription:
      "Learn why GEO is not a replacement for SEO and why AI visibility still depends on strong search fundamentals.",
    category: "AI Search",
    date: "Jun 2026",
    sections: [
      {
        id: "what-geo-gets-wrong",
        heading: "What GEO gets wrong",
        paragraphs: [
          "The phrase generative engine optimisation can make AI search sound like a completely separate discipline. That is where the confusion starts.",
          "AI systems still need to understand topics, entities, sources, authority, and usefulness. Those are not new problems. They are familiar SEO problems expressed through a new interface.",
        ],
      },
      {
        id: "what-still-matters",
        heading: "What still matters",
        paragraphs: [
          "The work that improves AI search visibility is usually the same work that improves organic search quality. Clear pages, useful answers, strong internal links, reliable source signals, and technically accessible content remain central.",
          "A site that cannot be crawled, understood, or trusted will struggle in both traditional search and AI generated results.",
        ],
        bullets: [
          "Crawlable, indexable content.",
          "Clear entity signals and consistent naming.",
          "Helpful answers written for real user intent.",
          "Structured data where it clarifies meaning.",
          "Topical depth supported by internal linking.",
          "External brand mentions and credible references.",
        ],
      },
      {
        id: "proof-from-commuteza",
        heading: "Proof from CommuteZA",
        paragraphs: [
          "CommuteZA is a useful proof concept because it is still a new website and does not rely on shortcuts. Within 30 days, an article on the site appeared in AI Overviews and was surfaced by Microsoft Copilot.",
          "The site is also small. It has 11 pages in total, with only two blog articles, so there is not a deep content library or much internal linking supporting the result.",
          "There are currently no backlinks, no LLMs.txt file, and no fancy AI tricks. The work is grounded in search fundamentals: crawlable pages, clear entities, useful content, structured information, and technical foundations that make the site easier to understand.",
          "And yet the webpage still achieved meaningful search visibility:",
        ],
        bullets: [
          "Appeared in AI Overviews and Microsoft Copilot.",
          "No current backlinks.",
          "No LLMs.txt file or artificial AI visibility tactics.",
          "The result came from technical SEO fundamentals and clear content structure.",
        ],
        closingParagraphs: [
          "That does not mean links and authority do not matter. It means AI search visibility is not won by chasing a separate GEO playbook. It is often earned by making the existing SEO foundations strong enough for both search engines and AI systems to interpret.",
        ],
        link: {
          href: "/projects/commuteza",
          label: "View the CommuteZA case study",
        },
      },
      {
        id: "why-the-label-can-be-dangerous",
        heading: "Why the label can be dangerous",
        paragraphs: [
          "A new label can encourage teams to chase shortcuts. That usually leads to thin content, shallow prompt chasing, and reports that look impressive without proving business value.",
          "The better approach is to treat AI search as an additional visibility surface and build the measurement around evidence, not hype.",
        ],
      },
      {
        id: "a-practical-way-forward",
        heading: "A practical way forward",
        paragraphs: [
          "The practical path is not complicated. Start with the work that helps people and search engines understand the site clearly, then measure whether that work improves visibility and business value.",
        ],
        numberedSteps: [
          "Choose the topics that matter most to the business.",
          "Improve the pages that answer those topics.",
          "Make the brand, service, location, and important entities easy to understand.",
          "Add useful supporting content where users need more context.",
          "Use internal links to connect related pages and strengthen topic coverage.",
          "Measure visibility in search results, AI Overviews, answer engines, and downstream conversions.",
        ],
        closingParagraphs: [
          "That is not a rejection of AI search. It is a simpler and more grounded way to prepare for it.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is GEO a real discipline?",
        answer:
          "It can be useful as a label for AI search visibility work, but it should not be treated as separate from SEO fundamentals.",
      },
      {
        question: "What improves visibility in AI generated answers?",
        answer:
          "Clear content, strong entity signals, topical authority, crawlability, structured data, credible references, and consistent brand mentions can all help.",
      },
      {
        question: "Should businesses create a separate GEO strategy?",
        answer:
          "Most should extend their SEO strategy instead. Add AI visibility checks and answer engine monitoring, but keep the core work grounded in technical SEO, content quality, and authority.",
      },
    ],
  },
  {
    slug: "how-to-set-up-gtm-custom-metrics-commuteza",
    title: "How to Set Up GTM for Custom Metrics Using CommuteZA",
    excerpt:
      "A practical guide to planning custom metrics in Google Tag Manager for CommuteZA, from event naming to GA4 validation.",
    category: "Measurement",
    date: "Jun 2026",
    archived: true,
    sections: [
      {
        id: "start-with-the-business-question",
        heading: "Start with the business question",
        paragraphs: [
          "Before opening Google Tag Manager, decide what the metric needs to explain. For CommuteZA, a useful custom metric might help answer whether users are interacting with route search, transport filters, location inputs, or pricing information.",
          "Custom metrics are most useful when they help explain behaviour that normal page views cannot show on their own.",
        ],
        imagePlaceholder: "Add a screenshot of the CommuteZA interaction or event map that shows which user actions will be tracked.",
      },
      {
        id: "create-a-clean-event-plan",
        heading: "Create a clean event plan",
        paragraphs: [
          "Keep event names simple and consistent. A messy naming system makes reporting harder later, especially once the data reaches GA4 and Looker Studio.",
        ],
        numberedSteps: [
          "List the user actions worth tracking.",
          "Choose clear event names such as route_search_started or transport_filter_selected.",
          "Decide which parameters should travel with the event.",
          "Document the purpose of each event before building tags.",
        ],
      },
      {
        id: "build-the-tag-in-gtm",
        heading: "Build the tag in GTM",
        paragraphs: [
          "In GTM, create a GA4 event tag and use the event name from the plan. Add parameters such as transport type, route type, city, or search status only when they will help future reporting.",
          "Use triggers that match the user action as closely as possible. If the trigger is too broad, the metric becomes noisy. If it is too narrow, important interactions may be missed.",
        ],
        imagePlaceholder: "Add a GTM screenshot showing the GA4 event tag, event parameters, and trigger configuration.",
      },
      {
        id: "test-before-publishing",
        heading: "Test before publishing",
        paragraphs: [
          "Use Preview mode in GTM and DebugView in GA4 before publishing the container. Check that the event fires once, carries the right parameters, and only appears when the intended action happens.",
          "Once published, review the event in GA4 after data has processed. If the metric supports business questions, it can then be added to reports and dashboards.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should every interaction become a custom metric?",
        answer:
          "No. Track the actions that explain user intent, product engagement, or conversion progress. Too many events make reporting harder to use.",
      },
      {
        question: "Why use GTM instead of adding tracking directly to the code?",
        answer:
          "GTM gives marketing and measurement teams more control over tracking changes without needing every update to go through a full development cycle.",
      },
      {
        question: "When should a GTM event become a GA4 key event?",
        answer:
          "Only when the action represents meaningful progress towards a business goal, such as a lead, route enquiry, purchase, or other high value conversion.",
      },
    ],
  },
];

export const ALL_ARTICLES = ARTICLE_INPUTS.map(withCalculatedReadTime);

export const ARTICLES = ALL_ARTICLES.filter((article) => !article.archived);

export const getArticle = (slug: string) => ARTICLES.find((article) => article.slug === slug);
