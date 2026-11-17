/**
 * Placeholder website content in English and Myanmar (Burmese, Unicode).
 * Company, client and people names are illustrative samples — replace them in the admin panel.
 * Burmese copy should be reviewed by a native speaker before going live.
 */
const L = (en: string, my: string) => ({ en, my });

export const TAGLINE = L(
  'Grow Your Business To The Apex with Our Digital Solution',
  'ကျွန်ုပ်တို့၏ ဒစ်ဂျစ်တယ်ဖြေရှင်းချက်များဖြင့် သင့်လုပ်ငန်းကို အထွတ်အထိပ်သို့ ရောက်အောင် မြှင့်တင်လိုက်ပါ',
);

const START = L('Start a Project', 'ပရောဂျက် စတင်မည်');

export const SITE = {
  siteName: L('Apex Digital', 'Apex Digital'),
  legalName: 'Apex Digital Solution',
  tagline: TAGLINE,
  primaryColor: '#0066CC',
  defaultSeoTitle: L(
    'Apex Digital | Web, App & Software Development Company in Myanmar',
    'Apex Digital | မြန်မာနိုင်ငံရှိ ဝက်ဘ်ဆိုက်၊ အက်ပ်နှင့် ဆော့ဖ်ဝဲ ဖန်တီးရေး ကုမ္ပဏီ',
  ),
  defaultSeoDescription: L(
    'Apex Digital Solution builds fast websites, web applications, mobile apps and business systems that help Myanmar businesses grow. Get a free consultation today.',
    'Apex Digital Solution သည် မြန်မာလုပ်ငန်းများ တိုးတက်ကြီးထွားစေရန် မြန်ဆန်သော ဝက်ဘ်ဆိုက်များ၊ ဝက်ဘ်အပလီကေးရှင်းများ၊ မိုဘိုင်းအက်ပ်များနှင့် လုပ်ငန်းသုံးစနစ်များကို ဖန်တီးပေးပါသည်။ ယနေ့ပင် အခမဲ့ တိုင်ပင်ဆွေးနွေးလိုက်ပါ။',
  ),
  seoKeywords: L(
    'software company Myanmar, web design Yangon, website development Myanmar, mobile app development, POS system Myanmar, SEO Myanmar',
    'ဝက်ဘ်ဆိုက် ဖန်တီးခြင်း, ဆော့ဖ်ဝဲ ကုမ္ပဏီ, မိုဘိုင်းအက်ပ်, POS စနစ်, ရန်ကုန်',
  ),
  footerText: L(
    'We design and build digital products that are fast, reliable and easy to grow with.',
    'မြန်ဆန်၊ ယုံကြည်စိတ်ချရပြီး လုပ်ငန်းနှင့်အတူ ကြီးထွားနိုင်သော ဒစ်ဂျစ်တယ် ထုတ်ကုန်များကို ဒီဇိုင်းဆွဲ၍ တည်ဆောက်ပေးပါသည်။',
  ),
  copyrightText: L('All rights reserved.', 'မူပိုင်ခွင့် အားလုံး ရယူထားသည်။'),
};

export const CONTACT = {
  phones: ['+95 9 000 000 000'],
  email: 'hello@apex-digital.example',
  address: L('Yangon, Myanmar', 'ရန်ကုန်မြို့၊ မြန်မာနိုင်ငံ'),
  businessHours: L(
    'Mon – Sat, 9:00 AM – 6:00 PM',
    'တနင်္လာ – စနေ၊ နံနက် ၉:၀၀ – ညနေ ၆:၀၀',
  ),
  telegramUrl: 'https://t.me/apex_digital_demo',
  viberNumber: '+959000000000',
  messengerUrl: 'https://m.me/61583187725001',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61583187725001',
  linkedinUrl: null,
  instagramUrl: null,
  youtubeUrl: null,
  tiktokUrl: null,
  mapEmbedUrl: null,
};

type Item = {
  title?: ReturnType<typeof L>;
  description?: ReturnType<typeof L>;
  icon?: string;
  value?: string;
  url?: string;
};
type Section = {
  key: string;
  name: string;
  eyebrow?: ReturnType<typeof L>;
  title?: ReturnType<typeof L>;
  subtitle?: ReturnType<typeof L>;
  body?: ReturnType<typeof L>;
  ctaLabel?: ReturnType<typeof L>;
  ctaUrl?: string;
  secondaryCtaLabel?: ReturnType<typeof L>;
  secondaryCtaUrl?: string;
  items?: Item[];
};
type PageSeed = {
  key: string;
  navLabel: ReturnType<typeof L>;
  showInNav: boolean;
  seoTitle: ReturnType<typeof L>;
  seoDescription: ReturnType<typeof L>;
  sections: Section[];
};

const finalCta = (
  title: ReturnType<typeof L>,
  subtitle?: ReturnType<typeof L>,
): Section => ({
  key: 'cta',
  name: 'Call to action',
  title,
  subtitle:
    subtitle ??
    L(
      "Tell us about your idea. We'll reply within one business day with next steps and a clear estimate.",
      'သင့်စိတ်ကူးကို ပြောပြပါ။ အလုပ်ချိန် တစ်ရက်အတွင်း နောက်ဆက်တွဲ အဆင့်များနှင့် ရှင်းလင်းသော ခန့်မှန်းကုန်ကျစရိတ်ကို ပြန်လည်ပေးပို့ပါမည်။',
    ),
  ctaLabel: START,
  ctaUrl: '#start-project',
  secondaryCtaLabel: L('Contact us', 'ဆက်သွယ်ရန်'),
  secondaryCtaUrl: '/contact',
});

export const PAGES: PageSeed[] = [
  {
    key: 'home',
    navLabel: L('Home', 'ပင်မစာမျက်နှာ'),
    showInNav: false,
    seoTitle: L(
      'Apex Digital | Web, App & Software Development in Myanmar',
      'Apex Digital | မြန်မာနိုင်ငံရှိ ဝက်ဘ်ဆိုက်၊ အက်ပ်နှင့် ဆော့ဖ်ဝဲ ဖန်တီးရေး',
    ),
    seoDescription: SITE.defaultSeoDescription,
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L(
          'Software & digital agency · Yangon, Myanmar',
          'ဆော့ဖ်ဝဲနှင့် ဒစ်ဂျစ်တယ် အေဂျင်စီ · ရန်ကုန်၊ မြန်မာ',
        ),
        title: TAGLINE,
        subtitle: L(
          'We design and build websites, apps and business software that win customers, save time and scale with you.',
          'ဖောက်သည်များ ရရှိစေမည့်၊ အချိန်ကုန်သက်သာစေမည့်နှင့် သင့်လုပ်ငန်းနှင့်အတူ ကြီးထွားနိုင်မည့် ဝက်ဘ်ဆိုက်၊ အက်ပ်နှင့် လုပ်ငန်းသုံးဆော့ဖ်ဝဲများကို ဒီဇိုင်းဆွဲ တည်ဆောက်ပေးပါသည်။',
        ),
        ctaLabel: START,
        ctaUrl: '#start-project',
        secondaryCtaLabel: L('View Our Work', 'ကျွန်ုပ်တို့၏ လက်ရာများ'),
        secondaryCtaUrl: '/projects',
        items: [
          {
            title: L(
              'Launch in weeks, not months',
              'လများမဟုတ်ဘဲ ရက်သတ္တပတ်အတွင်း စတင်နိုင်',
            ),
            icon: 'zap',
          },
          {
            title: L('English & Myanmar support', 'အင်္ဂလိပ်နှင့် မြန်မာ နှစ်ဘာသာ ပံ့ပိုးမှု'),
            icon: 'languages',
          },
          {
            title: L('Fixed, transparent pricing', 'ပွင့်လင်းမြင်သာသော သတ်မှတ်စျေးနှုန်း'),
            icon: 'badge-check',
          },
        ],
      },
      {
        key: 'services',
        name: 'Services intro',
        eyebrow: L('What we do', 'ကျွန်ုပ်တို့ လုပ်ဆောင်ပေးသည်များ'),
        title: L(
          'Digital solutions built around your business',
          'သင့်လုပ်ငန်းကို ဗဟိုပြု၍ တည်ဆောက်ထားသော ဒစ်ဂျစ်တယ် ဖြေရှင်းချက်များ',
        ),
        subtitle: L(
          'From your first website to custom software that runs your operations.',
          'ပထမဆုံး ဝက်ဘ်ဆိုက်မှသည် လုပ်ငန်းလည်ပတ်မှုကို စီမံပေးမည့် စိတ်ကြိုက်ဆော့ဖ်ဝဲအထိ။',
        ),
        ctaLabel: L('All services', 'ဝန်ဆောင်မှုအားလုံး'),
        ctaUrl: '/services',
      },
      {
        key: 'approach',
        name: 'Approach intro',
        eyebrow: L('How we work', 'ကျွန်ုပ်တို့ အလုပ်လုပ်ပုံ'),
        title: L(
          'A clear process from idea to launch',
          'စိတ်ကူးမှ စတင်အသုံးပြုချိန်အထိ ရှင်းလင်းသော လုပ်ငန်းစဉ်',
        ),
        subtitle: L(
          'No surprises. You see progress every week and approve every milestone.',
          'အံ့အားသင့်စရာ မရှိပါ။ အပတ်စဉ် တိုးတက်မှုကို မြင်ရပြီး အဆင့်တိုင်းကို သင်ကိုယ်တိုင် အတည်ပြုပါသည်။',
        ),
        ctaLabel: L('Our approach', 'ကျွန်ုပ်တို့၏ လုပ်ငန်းစဉ်'),
        ctaUrl: '/approach',
      },
      {
        key: 'projects',
        name: 'Featured projects intro',
        eyebrow: L('Selected work', 'ရွေးချယ်ထားသော လက်ရာများ'),
        title: L(
          'Projects that move the numbers',
          'ရလဒ်ကို တကယ်ပြောင်းလဲစေသော ပရောဂျက်များ',
        ),
        subtitle: L(
          "A few of the products we've designed and shipped for our clients.",
          'ဖောက်သည်များအတွက် ကျွန်ုပ်တို့ ဒီဇိုင်းဆွဲ၍ ပေးအပ်ခဲ့သော ထုတ်ကုန်အချို့။',
        ),
        ctaLabel: L('View all projects', 'ပရောဂျက်အားလုံး ကြည့်ရန်'),
        ctaUrl: '/projects',
      },
      {
        key: 'stats',
        name: 'Stats',
        eyebrow: L('Apex in numbers', 'ကိန်းဂဏန်းများဖြင့် Apex'),
        title: L('Trusted by growing businesses', 'ကြီးထွားဆဲ လုပ်ငန်းများ၏ ယုံကြည်မှု'),
      },
      {
        key: 'clients',
        name: 'Client logos',
        title: L(
          'Businesses that build with us',
          'ကျွန်ုပ်တို့နှင့်အတူ တည်ဆောက်နေသော လုပ်ငန်းများ',
        ),
      },
      {
        key: 'testimonials',
        name: 'Testimonials',
        eyebrow: L('Client stories', 'ဖောက်သည်များ၏ အတွေ့အကြုံ'),
        title: L('What our clients say', 'ဖောက်သည်များ ပြောပြချက်'),
      },
      {
        key: 'faq',
        name: 'FAQ',
        eyebrow: L('FAQ', 'မေးလေ့ရှိသော မေးခွန်းများ'),
        title: L('Questions, answered', 'သင့်မေးခွန်းများအတွက် အဖြေများ'),
        subtitle: L(
          "Can't find what you need? Message us — we reply fast.",
          'လိုအပ်သည့်အဖြေ မတွေ့ပါက ကျွန်ုပ်တို့ထံ စာပို့ပါ — မြန်မြန်ဆန်ဆန် ပြန်ဖြေပေးပါမည်။',
        ),
      },
      {
        key: 'blog',
        name: 'Latest posts',
        eyebrow: L('Insights', 'အသိပညာ'),
        title: L('Latest from our blog', 'ဘလော့ဂ်မှ နောက်ဆုံးရ ဆောင်းပါးများ'),
        ctaLabel: L('Read the blog', 'ဘလော့ဂ် ဖတ်ရန်'),
        ctaUrl: '/blog',
      },
      finalCta(
        L(
          'Ready to take your business to the apex?',
          'သင့်လုပ်ငန်းကို အထွတ်အထိပ်သို့ ရောက်ရှိစေရန် အသင့်ဖြစ်ပြီလား?',
        ),
      ),
    ],
  },
  {
    key: 'about',
    navLabel: L('About Us', 'ကျွန်ုပ်တို့အကြောင်း'),
    showInNav: true,
    seoTitle: L(
      'About Us | Apex Digital – Your Myanmar Software Partner',
      'ကျွန်ုပ်တို့အကြောင်း | Apex Digital',
    ),
    seoDescription: L(
      'Meet Apex Digital, a Yangon-based team of designers and engineers building websites, apps and business software for growing companies.',
      'ကြီးထွားဆဲ လုပ်ငန်းများအတွက် ဝက်ဘ်ဆိုက်၊ အက်ပ်နှင့် လုပ်ငန်းသုံးဆော့ဖ်ဝဲများ တည်ဆောက်ပေးနေသော ရန်ကုန်အခြေစိုက် ဒီဇိုင်နာနှင့် အင်ဂျင်နီယာအဖွဲ့ Apex Digital နှင့် တွေ့ဆုံလိုက်ပါ။',
    ),
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L('About Apex Digital', 'Apex Digital အကြောင်း'),
        title: L(
          "A senior team that builds like it's our own business",
          'ကိုယ့်လုပ်ငန်းလို စေတနာထား တည်ဆောက်ပေးသော အတွေ့အကြုံရင့် အဖွဲ့',
        ),
        subtitle: L(
          'Apex Digital Solution is a Yangon-based software agency. We partner with founders and business owners to turn ideas into reliable digital products.',
          'Apex Digital Solution သည် ရန်ကုန်အခြေစိုက် ဆော့ဖ်ဝဲ အေဂျင်စီတစ်ခု ဖြစ်ပါသည်။ စိတ်ကူးများကို ယုံကြည်စိတ်ချရသော ဒစ်ဂျစ်တယ်ထုတ်ကုန်များအဖြစ် ပြောင်းလဲနိုင်ရန် လုပ်ငန်းရှင်များနှင့် လက်တွဲ လုပ်ဆောင်ပါသည်။',
        ),
      },
      {
        key: 'story',
        name: 'Our story',
        eyebrow: L('Our story', 'ကျွန်ုပ်တို့၏ ဇာတ်လမ်း'),
        title: L('Why we started Apex', 'Apex ကို ဘာကြောင့် စတင်ခဲ့သလဲ'),
        body: L(
          "Too many good businesses in Myanmar were held back by slow websites, spreadsheets and software that didn't fit the way they work.\n\nWe started Apex Digital to change that — with modern engineering, honest timelines and support in the language our clients speak. Today we build everything from marketing websites to the POS and back-office systems that run day-to-day operations.\n\nEvery project gets the same attention: understand the business first, design for real users, and ship software that is fast, secure and easy to grow.",
          'မြန်မာနိုင်ငံရှိ ကောင်းမွန်သော လုပ်ငန်းများစွာသည် နှေးကွေးသော ဝက်ဘ်ဆိုက်များ၊ စာရင်းဇယားများနှင့် ၎င်းတို့၏ လုပ်ငန်းပုံစံနှင့် မကိုက်ညီသော ဆော့ဖ်ဝဲများကြောင့် တိုးတက်မှု နှောင့်နှေးခဲ့ရပါသည်။\n\nထိုအခြေအနေကို ပြောင်းလဲရန် ခေတ်မီ အင်ဂျင်နီယာနည်းပညာ၊ ရိုးသားသော အချိန်ဇယားနှင့် ဖောက်သည်များ ပြောဆိုသော ဘာသာစကားဖြင့် ပံ့ပိုးမှုတို့ဖြင့် Apex Digital ကို စတင်ခဲ့ပါသည်။ ယနေ့တွင် စျေးကွက်ရှာဖွေရေး ဝက်ဘ်ဆိုက်များမှသည် နေ့စဉ်လုပ်ငန်းလည်ပတ်မှုကို စီမံသော POS နှင့် နောက်ကွယ်စီမံခန့်ခွဲမှုစနစ်များအထိ တည်ဆောက်ပေးနေပါသည်။\n\nပရောဂျက်တိုင်းကို တူညီသော ဂရုစိုက်မှုဖြင့် ဆောင်ရွက်ပါသည် — လုပ်ငန်းကို ဦးစွာ နားလည်ခြင်း၊ အသုံးပြုသူအစစ်များအတွက် ဒီဇိုင်းဆွဲခြင်းနှင့် မြန်ဆန်၊ လုံခြုံပြီး ကြီးထွားရလွယ်ကူသော ဆော့ဖ်ဝဲကို ပေးအပ်ခြင်း။',
        ),
      },
      {
        key: 'mission',
        name: 'Mission',
        title: L('Our mission', 'ကျွန်ုပ်တို့၏ ရည်မှန်းချက်'),
        body: L(
          'Help every client grow with technology that is simple to use, dependable and built to last.',
          'အသုံးပြုရလွယ်ကူ၊ ယုံကြည်စိတ်ချရပြီး ကြာရှည်ခံသော နည်းပညာဖြင့် ဖောက်သည်တိုင်း တိုးတက်ကြီးထွားစေရန် ကူညီပေးခြင်း။',
        ),
      },
      {
        key: 'vision',
        name: 'Vision',
        title: L('Our vision', 'ကျွန်ုပ်တို့၏ မျှော်မှန်းချက်'),
        body: L(
          'To be the most trusted digital partner for businesses in Myanmar and the region.',
          'မြန်မာနိုင်ငံနှင့် ဒေသတွင်းရှိ လုပ်ငန်းများအတွက် အယုံကြည်ရဆုံး ဒစ်ဂျစ်တယ် လုပ်ဖော်ကိုင်ဖက် ဖြစ်လာစေရန်။',
        ),
      },
      {
        key: 'values',
        name: 'Values',
        eyebrow: L('What we value', 'ကျွန်ုပ်တို့ တန်ဖိုးထားသည်များ'),
        title: L(
          'Principles behind every project',
          'ပရောဂျက်တိုင်း၏ နောက်ကွယ်ရှိ အခြေခံမူများ',
        ),
        items: [
          {
            icon: 'shield-check',
            title: L('Reliability', 'ယုံကြည်စိတ်ချရမှု'),
            description: L(
              'We commit to dates we can keep and software that keeps running.',
              'ထိန်းသိမ်းနိုင်မည့် ရက်ချိန်းများနှင့် ဆက်လက်လည်ပတ်နေမည့် ဆော့ဖ်ဝဲကိုသာ ကတိပြုပါသည်။',
            ),
          },
          {
            icon: 'eye',
            title: L('Transparency', 'ပွင့်လင်းမြင်သာမှု'),
            description: L(
              'Clear pricing, weekly updates and full access to your code and data.',
              'ရှင်းလင်းသော စျေးနှုန်း၊ အပတ်စဉ် အခြေအနေ အစီရင်ခံမှုနှင့် သင့်ကုဒ်နှင့် ဒေတာအားလုံးကို အပြည့်အဝ ရယူခွင့်။',
            ),
          },
          {
            icon: 'handshake',
            title: L('Partnership', 'လက်တွဲဆောင်ရွက်မှု'),
            description: L(
              'We think like owners and stay with you long after launch.',
              'ပိုင်ရှင်တစ်ဦးကဲ့သို့ တွေးခေါ်ပြီး စတင်ပြီးနောက်ပိုင်းတွင်လည်း ဆက်လက် လက်တွဲပေးပါသည်။',
            ),
          },
          {
            icon: 'sparkles',
            title: L('Craft', 'လက်ရာမြောက်မှု'),
            description: L(
              'Thoughtful design and clean engineering in every detail.',
              'အသေးစိတ်တိုင်းတွင် စဉ်းစားထားသော ဒီဇိုင်းနှင့် သပ်ရပ်သော အင်ဂျင်နီယာ လက်ရာ။',
            ),
          },
        ],
      },
      {
        key: 'team',
        name: 'Team intro',
        eyebrow: L('Our team', 'ကျွန်ုပ်တို့အဖွဲ့'),
        title: L('The people behind your project', 'သင့်ပရောဂျက်၏ နောက်ကွယ်မှ လူများ'),
        subtitle: L(
          'Designers, engineers and strategists who care about your results.',
          'သင့်ရလဒ်များကို ဂရုစိုက်သော ဒီဇိုင်နာ၊ အင်ဂျင်နီယာနှင့် မဟာဗျူဟာရေးဆွဲသူများ။',
        ),
      },
      {
        key: 'clients',
        name: 'Client logos',
        title: L('Trusted by', 'ယုံကြည်အားကိုးသူများ'),
      },
      finalCta(
        L(
          "Let's build something great together",
          'အတူတကွ ကောင်းမွန်သည့်အရာကို တည်ဆောက်ကြစို့',
        ),
      ),
    ],
  },
  {
    key: 'services',
    navLabel: L('Services', 'ဝန်ဆောင်မှုများ'),
    showInNav: true,
    seoTitle: L(
      'Web Design & Development Services | Apex Digital',
      'ဝက်ဘ်ဒီဇိုင်းနှင့် ဖန်တီးရေး ဝန်ဆောင်မှုများ | Apex Digital',
    ),
    seoDescription: L(
      'Website development, web applications, mobile apps, UI/UX design, POS systems and SEO — everything your business needs to grow online.',
      'ဝက်ဘ်ဆိုက်ဖန်တီးခြင်း၊ ဝက်ဘ်အပလီကေးရှင်း၊ မိုဘိုင်းအက်ပ်၊ UI/UX ဒီဇိုင်း၊ POS စနစ်နှင့် SEO — သင့်လုပ်ငန်း အွန်လိုင်းပေါ်တွင် ကြီးထွားရန် လိုအပ်သမျှ။',
    ),
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L('Services', 'ဝန်ဆောင်မှုများ'),
        title: L(
          'Everything you need to grow online',
          'အွန်လိုင်းပေါ်တွင် ကြီးထွားရန် လိုအပ်သမျှ',
        ),
        subtitle: L(
          'Strategy, design, engineering and growth — under one roof, delivered by one accountable team.',
          'မဟာဗျူဟာ၊ ဒီဇိုင်း၊ အင်ဂျင်နီယာနှင့် ကြီးထွားမှု — တာဝန်ယူမှုရှိသော အဖွဲ့တစ်ဖွဲ့တည်းက တစ်နေရာတည်းတွင် ဆောင်ရွက်ပေးပါသည်။',
        ),
      },
      finalCta(
        L(
          'Not sure which service fits?',
          'မည်သည့် ဝန်ဆောင်မှုက သင့်တော်မည်ကို မသေချာဘူးလား?',
        ),
        L(
          "Book a free 30-minute consultation and we'll recommend the right next step.",
          'မိနစ် ၃၀ အခမဲ့ တိုင်ပင်ဆွေးနွေးမှုကို ချိန်းဆိုပါ၊ မှန်ကန်သော နောက်တစ်ဆင့်ကို အကြံပြုပေးပါမည်။',
        ),
      ),
    ],
  },
  {
    key: 'approach',
    navLabel: L('Approach', 'လုပ်ငန်းစဉ်'),
    showInNav: true,
    seoTitle: L(
      'Our Approach | How Apex Digital Delivers Projects',
      'ကျွန်ုပ်တို့၏ လုပ်ငန်းစဉ် | Apex Digital',
    ),
    seoDescription: L(
      'A clear six-step process — discover, plan, design, build, launch and grow — so you always know what happens next.',
      'လေ့လာခြင်း၊ စီစဉ်ခြင်း၊ ဒီဇိုင်းဆွဲခြင်း၊ တည်ဆောက်ခြင်း၊ စတင်ခြင်းနှင့် ကြီးထွားခြင်း — နောက်တစ်ဆင့် ဘာဖြစ်မည်ကို အမြဲသိနိုင်သော ရှင်းလင်းသည့် အဆင့်ခြောက်ဆင့် လုပ်ငန်းစဉ်။',
    ),
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L('Our approach', 'ကျွန်ုပ်တို့၏ လုပ်ငန်းစဉ်'),
        title: L(
          'Clear steps. Real progress. No surprises.',
          'ရှင်းလင်းသော အဆင့်များ။ တကယ့်တိုးတက်မှု။ အံ့အားသင့်စရာ မရှိ။',
        ),
        subtitle: L(
          'Our six-step process keeps your project on time and on budget, with your input at every milestone.',
          'ကျွန်ုပ်တို့၏ အဆင့်ခြောက်ဆင့် လုပ်ငန်းစဉ်သည် အဆင့်တိုင်းတွင် သင့်ထင်မြင်ချက်ကို ထည့်သွင်းရင်း ပရောဂျက်ကို အချိန်မီ၊ ဘတ်ဂျက်အတွင်း ပြီးစီးစေပါသည်။',
        ),
      },
      {
        key: 'principles',
        name: 'Working principles',
        eyebrow: L('How we work with you', 'သင်နှင့် လက်တွဲလုပ်ဆောင်ပုံ'),
        title: L('Built on partnership', 'လက်တွဲဆောင်ရွက်မှုအပေါ် အခြေခံ'),
        items: [
          {
            icon: 'calendar-check',
            title: L('Weekly demos', 'အပတ်စဉ် တင်ပြမှု'),
            description: L(
              'See working software every week, not just at the end.',
              'နောက်ဆုံးမှသာမဟုတ်ဘဲ အပတ်တိုင်း အလုပ်လုပ်နေသော ဆော့ဖ်ဝဲကို မြင်တွေ့ရပါမည်။',
            ),
          },
          {
            icon: 'message-circle',
            title: L('One point of contact', 'ဆက်သွယ်ရန် တစ်နေရာတည်း'),
            description: L(
              'A dedicated project lead who answers in English or Myanmar.',
              'အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် ဖြေကြားပေးမည့် သီးသန့် ပရောဂျက်တာဝန်ခံ။',
            ),
          },
          {
            icon: 'lock',
            title: L('You own everything', 'အားလုံးကို သင်ပိုင်ဆိုင်'),
            description: L(
              'Source code, designs and data are yours from day one.',
              'ကုဒ်၊ ဒီဇိုင်းနှင့် ဒေတာ အားလုံးသည် ပထမနေ့မှစ၍ သင်ပိုင်ဆိုင်ပါသည်။',
            ),
          },
          {
            icon: 'life-buoy',
            title: L('Support after launch', 'စတင်ပြီးနောက် ပံ့ပိုးမှု'),
            description: L(
              'Monitoring, updates and improvements as your business grows.',
              'လုပ်ငန်းကြီးထွားလာသည်နှင့်အမျှ စောင့်ကြည့်ခြင်း၊ အပ်ဒိတ်လုပ်ခြင်းနှင့် တိုးတက်အောင် ပြုပြင်ခြင်း။',
            ),
          },
        ],
      },
      {
        key: 'faq',
        name: 'FAQ',
        eyebrow: L('FAQ', 'မေးလေ့ရှိသော မေးခွန်းများ'),
        title: L(
          'Common questions about working with us',
          'ကျွန်ုပ်တို့နှင့် လက်တွဲခြင်းဆိုင်ရာ မေးလေ့ရှိသော မေးခွန်းများ',
        ),
      },
      finalCta(L("Let's map out your project", 'သင့်ပရောဂျက်ကို အတူတကွ စီစဉ်ကြစို့')),
    ],
  },
  {
    key: 'projects',
    navLabel: L('Projects', 'ပရောဂျက်များ'),
    showInNav: true,
    seoTitle: L(
      'Projects & Clients | Apex Digital Portfolio',
      'ပရောဂျက်များနှင့် ဖောက်သည်များ | Apex Digital',
    ),
    seoDescription: L(
      "Selected websites, apps and business systems we've built for clients across retail, healthcare, logistics and education.",
      'လက်လီ၊ ကျန်းမာရေး၊ ထောက်ပံ့ပို့ဆောင်ရေးနှင့် ပညာရေး ကဏ္ဍများရှိ ဖောက်သည်များအတွက် ကျွန်ုပ်တို့ တည်ဆောက်ခဲ့သော ဝက်ဘ်ဆိုက်၊ အက်ပ်နှင့် လုပ်ငန်းသုံးစနစ် ရွေးချယ်ချက်များ။',
    ),
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L('Our work', 'ကျွန်ုပ်တို့၏ လက်ရာများ'),
        title: L("Products we're proud of", 'ဂုဏ်ယူစွာ တင်ပြနိုင်သော ထုတ်ကုန်များ'),
        subtitle: L(
          'Websites, apps and business systems built for clients across Myanmar.',
          'မြန်မာနိုင်ငံတစ်ဝှမ်းရှိ ဖောက်သည်များအတွက် တည်ဆောက်ခဲ့သော ဝက်ဘ်ဆိုက်၊ အက်ပ်နှင့် လုပ်ငန်းသုံးစနစ်များ။',
        ),
      },
      {
        key: 'clients',
        name: 'Clients',
        eyebrow: L('Clients', 'ဖောက်သည်များ'),
        title: L('Companies that trust Apex', 'Apex ကို ယုံကြည်သော ကုမ္ပဏီများ'),
        subtitle: L(
          'From local shops to growing enterprises.',
          'ဒေသတွင်း ဆိုင်များမှသည် ကြီးထွားဆဲ လုပ်ငန်းကြီးများအထိ။',
        ),
      },
      finalCta(L('Have a project in mind?', 'စိတ်ထဲတွင် ပရောဂျက်တစ်ခု ရှိနေပြီလား?')),
    ],
  },
  {
    key: 'blog',
    navLabel: L('Blog', 'ဘလော့ဂ်'),
    showInNav: true,
    seoTitle: L(
      'Blog & Insights | Apex Digital',
      'ဘလော့ဂ်နှင့် အသိပညာ | Apex Digital',
    ),
    seoDescription: L(
      'Practical guides on websites, apps, SEO and digital growth for businesses in Myanmar.',
      'မြန်မာလုပ်ငန်းများအတွက် ဝက်ဘ်ဆိုက်၊ အက်ပ်၊ SEO နှင့် ဒစ်ဂျစ်တယ် ကြီးထွားမှုဆိုင်ရာ လက်တွေ့ကျသော လမ်းညွှန်များ။',
    ),
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L('Blog', 'ဘလော့ဂ်'),
        title: L(
          'Insights for growing businesses',
          'ကြီးထွားဆဲ လုပ်ငန်းများအတွက် အသိပညာများ',
        ),
        subtitle: L(
          'Practical advice on websites, apps, SEO and digital growth.',
          'ဝက်ဘ်ဆိုက်၊ အက်ပ်၊ SEO နှင့် ဒစ်ဂျစ်တယ် ကြီးထွားမှုဆိုင်ရာ လက်တွေ့ကျသော အကြံပြုချက်များ။',
        ),
      },
    ],
  },
  {
    key: 'contact',
    navLabel: L('Contact', 'ဆက်သွယ်ရန်'),
    showInNav: true,
    seoTitle: L(
      'Contact Us | Start Your Project with Apex Digital',
      'ဆက်သွယ်ရန် | Apex Digital နှင့် ပရောဂျက် စတင်ပါ',
    ),
    seoDescription: L(
      'Call, message us on Telegram, Viber or Messenger, or send the form — we reply within one business day.',
      'ဖုန်းခေါ်ဆိုပါ၊ Telegram၊ Viber သို့မဟုတ် Messenger မှ စာပို့ပါ၊ သို့မဟုတ် ဖောင်ဖြည့်ပေးပို့ပါ — အလုပ်ချိန် တစ်ရက်အတွင်း ပြန်လည်ဖြေကြားပါမည်။',
    ),
    sections: [
      {
        key: 'hero',
        name: 'Hero',
        eyebrow: L('Contact', 'ဆက်သွယ်ရန်'),
        title: L("Let's talk about your project", 'သင့်ပရောဂျက်အကြောင်း ဆွေးနွေးကြစို့'),
        subtitle: L(
          'Choose the channel that suits you. We reply within one business day.',
          'သင့်အတွက် အဆင်ပြေသော နည်းလမ်းကို ရွေးချယ်ပါ။ အလုပ်ချိန် တစ်ရက်အတွင်း ပြန်လည်ဖြေကြားပါမည်။',
        ),
      },
      {
        key: 'form',
        name: 'Contact form',
        title: L('Send us a message', 'ကျွန်ုပ်တို့ထံ စာပေးပို့ပါ'),
        subtitle: L(
          "Tell us a little about your business and what you'd like to build.",
          'သင့်လုပ်ငန်းနှင့် တည်ဆောက်လိုသည့်အရာအကြောင်း အနည်းငယ် ပြောပြပေးပါ။',
        ),
        ctaLabel: L('Send message', 'စာပို့မည်'),
      },
      {
        key: 'channels',
        name: 'Chat channels',
        title: L('Prefer to chat?', 'တိုက်ရိုက် စကားပြောလိုပါသလား?'),
        subtitle: L(
          'Message us on your favourite app.',
          'သင်နှစ်သက်သော အက်ပ်မှတစ်ဆင့် စာပို့ပါ။',
        ),
      },
    ],
  },
];

const md = (en: string[], my: string[]) => L(en.join('\n\n'), my.join('\n\n'));

export const SERVICES = [
  {
    slug: 'web-development',
    icon: 'globe',
    title: L('Website Development', 'ဝက်ဘ်ဆိုက် ဖန်တီးခြင်း'),
    summary: L(
      'Fast, SEO-ready company websites that turn visitors into customers.',
      'ဝင်ရောက်ကြည့်ရှုသူများကို ဖောက်သည်များအဖြစ် ပြောင်းလဲပေးမည့် မြန်ဆန်ပြီး SEO အဆင်သင့်ဖြစ်သော ကုမ္ပဏီဝက်ဘ်ဆိုက်များ။',
    ),
    description: md(
      [
        'Your website is often the first conversation a customer has with your business. We build modern, mobile-first websites that load fast, rank well on Google and are easy for your team to update.',
        '### What you get\n- Custom design that reflects your brand\n- Bilingual English and Myanmar content\n- A content management panel so you can edit everything yourself\n- Technical SEO, analytics and Google Search Console setup',
        '### Ideal for\nCompany profiles, campaign landing pages, and businesses replacing an outdated site.',
      ],
      [
        'သင့်ဝက်ဘ်ဆိုက်သည် ဖောက်သည်တစ်ဦးနှင့် သင့်လုပ်ငန်းကြား ပထမဆုံး ဆက်သွယ်မှု ဖြစ်လေ့ရှိပါသည်။ မြန်ဆန်စွာ ဖွင့်နိုင်ပြီး Google တွင် ကောင်းမွန်စွာ ပေါ်လာကာ သင့်အဖွဲ့က အလွယ်တကူ ပြင်ဆင်နိုင်သော ခေတ်မီ မိုဘိုင်းဦးစားပေး ဝက်ဘ်ဆိုက်များကို တည်ဆောက်ပေးပါသည်။',
        '### ရရှိမည့်အရာများ\n- သင့်အမှတ်တံဆိပ်ကို ထင်ဟပ်သော စိတ်ကြိုက်ဒီဇိုင်း\n- အင်္ဂလိပ်နှင့် မြန်မာ နှစ်ဘာသာ အကြောင်းအရာ\n- အရာအားလုံးကို ကိုယ်တိုင် ပြင်ဆင်နိုင်သော စီမံခန့်ခွဲမှု panel\n- နည်းပညာပိုင်း SEO၊ analytics နှင့် Google Search Console တပ်ဆင်ပေးခြင်း',
        '### သင့်တော်သည့် လုပ်ငန်းများ\nကုမ္ပဏီ မိတ်ဆက် ဝက်ဘ်ဆိုက်များ၊ ကမ်ပိန်းအတွက် landing page များနှင့် ခေတ်နောက်ကျနေသော ဝက်ဘ်ဆိုက်ကို အစားထိုးလိုသော လုပ်ငန်းများ။',
      ],
    ),
    features: [
      L('Mobile-first responsive design', 'မိုဘိုင်းဦးစားပေး ဒီဇိုင်း'),
      L('SEO & performance optimised', 'SEO နှင့် မြန်နှုန်း အကောင်းဆုံးဖြစ်အောင် ပြုလုပ်ထား'),
      L('Easy content management', 'အကြောင်းအရာ စီမံရ လွယ်ကူ'),
      L('English & Myanmar languages', 'အင်္ဂလိပ်နှင့် မြန်မာ ဘာသာစကား'),
    ],
    seoTitle: L(
      'Website Development Company in Myanmar | Apex Digital',
      'မြန်မာနိုင်ငံရှိ ဝက်ဘ်ဆိုက် ဖန်တီးရေး ကုမ္ပဏီ | Apex Digital',
    ),
  },
  {
    slug: 'web-application-development',
    icon: 'app-window',
    title: L('Web Application Development', 'ဝက်ဘ် အပလီကေးရှင်း ဖန်တီးခြင်း'),
    summary: L(
      'Custom portals, dashboards and SaaS platforms that automate your operations.',
      'လုပ်ငန်းလည်ပတ်မှုများကို အလိုအလျောက် ဆောင်ရွက်ပေးမည့် စိတ်ကြိုက် portal၊ dashboard နှင့် SaaS ပလက်ဖောင်းများ။',
    ),
    description: md(
      [
        'When off-the-shelf tools stop fitting, we build web applications around the way your business actually works — secure, scalable and a pleasure to use.',
        '### What we build\n- Customer and partner portals\n- Booking, ordering and membership systems\n- Internal dashboards and reporting\n- Integrations with payment gateways, accounting and messaging apps',
        'We use proven, modern technology (React, Next.js, NestJS, MySQL) and document everything so your system is never a black box.',
      ],
      [
        'အသင့်သုံးကိရိယာများ မကိုက်ညီတော့သည့်အခါ သင့်လုပ်ငန်း၏ အမှန်တကယ် လုပ်ဆောင်ပုံကို အခြေခံ၍ လုံခြုံ၊ တိုးချဲ့နိုင်ပြီး အသုံးပြုရ နှစ်သက်ဖွယ် ဝက်ဘ်အပလီကေးရှင်းများကို တည်ဆောက်ပေးပါသည်။',
        '### ကျွန်ုပ်တို့ တည်ဆောက်ပေးသည်များ\n- ဖောက်သည်နှင့် လုပ်ဖော်ကိုင်ဖက် portal များ\n- ကြိုတင်စာရင်းသွင်းခြင်း၊ မှာယူခြင်းနှင့် အသင်းဝင်စနစ်များ\n- ရုံးတွင်းသုံး dashboard နှင့် အစီရင်ခံစာများ\n- ငွေပေးချေမှု၊ စာရင်းကိုင်နှင့် မက်ဆေ့ချ်အက်ပ်များနှင့် ချိတ်ဆက်ခြင်း',
        'သက်သေပြပြီးသော ခေတ်မီနည်းပညာများ (React၊ Next.js၊ NestJS၊ MySQL) ကို အသုံးပြုပြီး အရာအားလုံးကို မှတ်တမ်းတင်ထားသဖြင့် သင့်စနစ်သည် ဘယ်တော့မှ နားမလည်နိုင်သော အရာ ဖြစ်မနေပါ။',
      ],
    ),
    features: [
      L('Role-based access & security', 'အခန်းကဏ္ဍအလိုက် ဝင်ရောက်ခွင့်နှင့် လုံခြုံရေး'),
      L('Real-time dashboards', 'အချိန်နှင့်တပြေးညီ dashboard များ'),
      L('Third-party integrations', 'ပြင်ပစနစ်များနှင့် ချိတ်ဆက်မှု'),
      L('Cloud deployment & monitoring', 'Cloud ပေါ်တင်ခြင်းနှင့် စောင့်ကြည့်ခြင်း'),
    ],
    seoTitle: L(
      'Web Application Development in Myanmar | Apex Digital',
      'ဝက်ဘ် အပလီကေးရှင်း ဖန်တီးခြင်း | Apex Digital',
    ),
  },
  {
    slug: 'mobile-app-development',
    icon: 'smartphone',
    title: L('Mobile App Development', 'မိုဘိုင်း အက်ပ် ဖန်တီးခြင်း'),
    summary: L(
      'iOS and Android apps your customers will actually keep on their phones.',
      'ဖောက်သည်များ ဖုန်းထဲတွင် အမှန်တကယ် ဆက်ထားမည့် iOS နှင့် Android အက်ပ်များ။',
    ),
    description: md(
      [
        'We design and build cross-platform mobile apps with Flutter and React Native, giving you one codebase for iOS and Android without compromising on quality.',
        '### Typical apps\n- Loyalty and e-commerce apps\n- Delivery and field-service apps\n- Companion apps for your web platform',
        'We handle App Store and Google Play publishing, push notifications and analytics, and keep your app up to date with new OS releases.',
      ],
      [
        'Flutter နှင့် React Native ဖြင့် platform နှစ်မျိုးလုံးတွင် အလုပ်လုပ်သော မိုဘိုင်းအက်ပ်များကို ဒီဇိုင်းဆွဲ တည်ဆောက်ပေးသဖြင့် အရည်အသွေး မလျော့ဘဲ iOS နှင့် Android အတွက် ကုဒ်တစ်ခုတည်းကို ရရှိပါမည်။',
        '### အဖြစ်များသော အက်ပ်များ\n- Loyalty နှင့် e-commerce အက်ပ်များ\n- ပို့ဆောင်ရေးနှင့် ကွင်းဆင်းဝန်ဆောင်မှု အက်ပ်များ\n- သင့်ဝက်ဘ်ပလက်ဖောင်းနှင့် တွဲဖက်သုံး အက်ပ်များ',
        'App Store နှင့် Google Play သို့ တင်ခြင်း၊ push notification နှင့် analytics များကို ဆောင်ရွက်ပေးပြီး OS ဗားရှင်းအသစ်များနှင့်အညီ အက်ပ်ကို အမြဲ update လုပ်ပေးပါသည်။',
      ],
    ),
    features: [
      L('One codebase for iOS & Android', 'iOS နှင့် Android အတွက် ကုဒ်တစ်ခုတည်း'),
      L('Push notifications', 'Push notification များ'),
      L('Offline-friendly', 'အင်တာနက်မရှိချိန်တွင်လည်း အသုံးပြုနိုင်'),
      L('Store publishing included', 'Store သို့ တင်ပေးခြင်း ပါဝင်'),
    ],
    seoTitle: L(
      'Mobile App Development in Myanmar | Apex Digital',
      'မိုဘိုင်း အက်ပ် ဖန်တီးခြင်း | Apex Digital',
    ),
  },
  {
    slug: 'ui-ux-design',
    icon: 'pen-tool',
    title: L('UI/UX Design', 'UI/UX ဒီဇိုင်း'),
    summary: L(
      'Research-led interfaces that make complex products feel simple.',
      'ရှုပ်ထွေးသော ထုတ်ကုန်များကို ရိုးရှင်းစွာ ခံစားရစေမည့် သုတေသနအခြေပြု interface ဒီဇိုင်းများ။',
    ),
    description: md(
      [
        'Good design is how your product earns trust. We map user journeys, prototype quickly and test with real people before a single line of code is written.',
        '### Deliverables\n- User research and journey maps\n- Wireframes and clickable prototypes in Figma\n- A reusable design system for your brand\n- Usability testing and iteration',
      ],
      [
        'ကောင်းမွန်သော ဒီဇိုင်းသည် သင့်ထုတ်ကုန်အပေါ် ယုံကြည်မှုကို ရရှိစေပါသည်။ ကုဒ်တစ်ကြောင်းမှ မရေးမီ အသုံးပြုသူ၏ ခရီးစဉ်များကို ရေးဆွဲ၊ prototype များကို အမြန်ပြုလုပ်ပြီး လူအစစ်များဖြင့် စမ်းသပ်ပါသည်။',
        '### ပေးအပ်မည့်အရာများ\n- အသုံးပြုသူ သုတေသနနှင့် journey map များ\n- Figma ဖြင့် wireframe နှင့် နှိပ်ကြည့်နိုင်သော prototype များ\n- သင့်အမှတ်တံဆိပ်အတွက် ပြန်လည်အသုံးပြုနိုင်သော design system\n- အသုံးပြုရလွယ်ကူမှု စမ်းသပ်ခြင်းနှင့် ပြုပြင်ခြင်း',
      ],
    ),
    features: [
      L('User research', 'အသုံးပြုသူ သုတေသန'),
      L('Interactive prototypes', 'အပြန်အလှန်သုံးနိုင်သော prototype များ'),
      L('Design systems', 'Design system များ'),
      L('Usability testing', 'အသုံးပြုရလွယ်ကူမှု စမ်းသပ်ခြင်း'),
    ],
    seoTitle: L(
      'UI/UX Design Agency in Myanmar | Apex Digital',
      'UI/UX ဒီဇိုင်း | Apex Digital',
    ),
  },
  {
    slug: 'pos-business-systems',
    icon: 'store',
    title: L('POS & Business Systems', 'POS နှင့် လုပ်ငန်းသုံး စနစ်များ'),
    summary: L(
      'Point-of-sale, inventory and back-office software built for Myanmar retail and F&B.',
      'မြန်မာ့လက်လီနှင့် စားသောက်ကုန်လုပ်ငန်းများအတွက် တည်ဆောက်ထားသော အရောင်းကောင်တာ၊ ကုန်လက်ကျန်နှင့် နောက်ကွယ်စီမံခန့်ခွဲမှု ဆော့ဖ်ဝဲ။',
    ),
    description: md(
      [
        'Run every branch from one place. Our POS and business systems handle sales, inventory, purchasing and reporting — with support for local payment methods and Myanmar-language receipts.',
        '### Highlights\n- Multi-branch inventory and stock transfers\n- Fast checkout that works on tablets and desktops\n- Sales, profit and stock reports in real time\n- Staff roles, shifts and permissions',
      ],
      [
        'ဆိုင်ခွဲတိုင်းကို တစ်နေရာတည်းမှ စီမံပါ။ ကျွန်ုပ်တို့၏ POS နှင့် လုပ်ငန်းသုံးစနစ်များသည် အရောင်း၊ ကုန်လက်ကျန်၊ ဝယ်ယူမှုနှင့် အစီရင်ခံစာများကို ဒေသတွင်း ငွေပေးချေမှုနည်းလမ်းများနှင့် မြန်မာဘာသာ ပြေစာများဖြင့် ဆောင်ရွက်ပေးပါသည်။',
        '### ထူးခြားချက်များ\n- ဆိုင်ခွဲများစွာ၏ ကုန်လက်ကျန်နှင့် ကုန်ပစ္စည်း လွှဲပြောင်းခြင်း\n- တက်ဘလက်နှင့် ကွန်ပျူတာများတွင် အလုပ်လုပ်သော မြန်ဆန်သည့် ငွေရှင်းစနစ်\n- အချိန်နှင့်တပြေးညီ အရောင်း၊ အမြတ်နှင့် ကုန်လက်ကျန် အစီရင်ခံစာများ\n- ဝန်ထမ်း အခန်းကဏ္ဍ၊ အလှည့်နှင့် ခွင့်ပြုချက်များ',
      ],
    ),
    features: [
      L('Multi-branch inventory', 'ဆိုင်ခွဲများစွာ ကုန်လက်ကျန်'),
      L('Local payment support', 'ဒေသတွင်း ငွေပေးချေမှု ပံ့ပိုး'),
      L('Real-time reports', 'အချိန်နှင့်တပြေးညီ အစီရင်ခံစာ'),
      L('Myanmar receipts', 'မြန်မာဘာသာ ပြေစာ'),
    ],
    seoTitle: L(
      'POS System & Business Software in Myanmar | Apex Digital',
      'POS စနစ်နှင့် လုပ်ငန်းသုံး ဆော့ဖ်ဝဲ | Apex Digital',
    ),
  },
  {
    slug: 'seo-digital-marketing',
    icon: 'trending-up',
    title: L('SEO & Digital Marketing', 'SEO နှင့် ဒစ်ဂျစ်တယ် မားကတ်တင်း'),
    summary: L(
      'Get found on Google and turn traffic into leads with measurable campaigns.',
      'Google တွင် ရှာတွေ့စေပြီး တိုင်းတာနိုင်သော ကမ်ပိန်းများဖြင့် ဝင်ရောက်သူများကို အလားအလာရှိ ဖောက်သည်များအဖြစ် ပြောင်းလဲပါ။',
    ),
    description: md(
      [
        'A great website only works if people can find it. We combine technical SEO, content and paid campaigns to bring in customers who are already searching for what you offer.',
        '### Services\n- Technical SEO audits and fixes\n- Keyword research in English and Myanmar\n- Google Business Profile optimisation\n- Facebook and Google Ads management with monthly reporting',
      ],
      [
        'ကောင်းမွန်သော ဝက်ဘ်ဆိုက်သည် လူများ ရှာတွေ့နိုင်မှသာ အကျိုးရှိပါသည်။ သင်ပေးသောအရာကို ရှာဖွေနေပြီးသား ဖောက်သည်များ ရောက်လာစေရန် နည်းပညာပိုင်း SEO၊ အကြောင်းအရာနှင့် ကြော်ငြာကမ်ပိန်းများကို ပေါင်းစပ်ဆောင်ရွက်ပါသည်။',
        '### ဝန်ဆောင်မှုများ\n- နည်းပညာပိုင်း SEO စစ်ဆေးခြင်းနှင့် ပြုပြင်ခြင်း\n- အင်္ဂလိပ်နှင့် မြန်မာဘာသာ keyword သုတေသန\n- Google Business Profile ကို အကောင်းဆုံးဖြစ်အောင် ပြုလုပ်ခြင်း\n- လစဉ် အစီရင်ခံစာဖြင့် Facebook နှင့် Google ကြော်ငြာ စီမံခန့်ခွဲခြင်း',
      ],
    ),
    features: [
      L('Technical SEO', 'နည်းပညာပိုင်း SEO'),
      L('Local search (Google Maps)', 'ဒေသတွင်း ရှာဖွေမှု (Google Maps)'),
      L('Ads management', 'ကြော်ငြာ စီမံခန့်ခွဲမှု'),
      L('Monthly reporting', 'လစဉ် အစီရင်ခံစာ'),
    ],
    seoTitle: L(
      'SEO & Digital Marketing Agency in Myanmar | Apex Digital',
      'SEO နှင့် ဒစ်ဂျစ်တယ် မားကတ်တင်း | Apex Digital',
    ),
  },
];

export const APPROACH = [
  {
    icon: 'search',
    title: L('Discover', 'လေ့လာဆန်းစစ်ခြင်း'),
    description: L(
      'We learn your business, customers and goals through workshops and research, then define what success looks like.',
      'အလုပ်ရုံဆွေးနွေးပွဲများနှင့် သုတေသနမှတစ်ဆင့် သင့်လုပ်ငန်း၊ ဖောက်သည်များနှင့် ပန်းတိုင်များကို လေ့လာပြီး အောင်မြင်မှုဆိုသည်မှာ ဘာလဲဆိုတာကို သတ်မှတ်ပါသည်။',
    ),
    deliverables: [
      L('Goals & KPIs', 'ပန်းတိုင်နှင့် KPI များ'),
      L('User research', 'အသုံးပြုသူ သုတေသန'),
    ],
  },
  {
    icon: 'map',
    title: L('Plan', 'စီစဉ်ခြင်း'),
    description: L(
      "We turn findings into a clear scope, sitemap, timeline and fixed quote — so you know exactly what you're getting.",
      'တွေ့ရှိချက်များကို ရှင်းလင်းသော လုပ်ငန်းပမာဏ၊ sitemap၊ အချိန်ဇယားနှင့် သတ်မှတ်စျေးနှုန်းအဖြစ် ပြောင်းလဲပေးသဖြင့် သင်ရရှိမည့်အရာကို တိကျစွာ သိရှိပါမည်။',
    ),
    deliverables: [
      L('Project scope', 'လုပ်ငန်းပမာဏ'),
      L('Timeline & quote', 'အချိန်ဇယားနှင့် စျေးနှုန်း'),
    ],
  },
  {
    icon: 'pen-tool',
    title: L('Design', 'ဒီဇိုင်းရေးဆွဲခြင်း'),
    description: L(
      'Wireframes and high-fidelity designs you can click through and comment on before development starts.',
      'ဖန်တီးမှု မစတင်မီ နှိပ်ကြည့်ပြီး မှတ်ချက်ပေးနိုင်သော wireframe နှင့် အသေးစိတ် ဒီဇိုင်းများ။',
    ),
    deliverables: [
      L('Wireframes', 'Wireframe များ'),
      L('Clickable prototype', 'နှိပ်ကြည့်နိုင်သော prototype'),
    ],
  },
  {
    icon: 'code-2',
    title: L('Build', 'တည်ဆောက်ခြင်း'),
    description: L(
      'Our engineers build in short sprints with a live staging site, so you see real progress every week.',
      'အင်ဂျင်နီယာများက အချိန်တို sprint များဖြင့် တည်ဆောက်ပြီး staging ဆိုက်တွင် တိုက်ရိုက်ကြည့်ရှုနိုင်သဖြင့် အပတ်တိုင်း တကယ့်တိုးတက်မှုကို မြင်ရပါမည်။',
    ),
    deliverables: [
      L('Weekly demos', 'အပတ်စဉ် တင်ပြမှု'),
      L('Quality testing', 'အရည်အသွေး စမ်းသပ်ခြင်း'),
    ],
  },
  {
    icon: 'rocket',
    title: L('Launch', 'စတင်အသုံးပြုခြင်း'),
    description: L(
      'We handle hosting, security, SEO setup and training so launch day is calm and uneventful.',
      'Hosting၊ လုံခြုံရေး၊ SEO တပ်ဆင်ခြင်းနှင့် သင်တန်းပေးခြင်းတို့ကို ဆောင်ရွက်ပေးသဖြင့် စတင်သည့်နေ့သည် ချောမွေ့စွာ ပြီးဆုံးပါမည်။',
    ),
    deliverables: [
      L('Go-live checklist', 'စတင်ရန် စစ်ဆေးစာရင်း'),
      L('Team training', 'အဖွဲ့ သင်တန်း'),
    ],
  },
  {
    icon: 'trending-up',
    title: L('Grow', 'ကြီးထွားခြင်း'),
    description: L(
      'After launch we monitor, measure and improve — adding features as your business grows.',
      'စတင်ပြီးနောက် စောင့်ကြည့်၊ တိုင်းတာပြီး တိုးတက်အောင် ပြုလုပ်ကာ လုပ်ငန်းကြီးထွားလာသည်နှင့်အမျှ လုပ်ဆောင်ချက်အသစ်များ ထပ်ထည့်ပေးပါသည်။',
    ),
    deliverables: [
      L('Monitoring & support', 'စောင့်ကြည့်ခြင်းနှင့် ပံ့ပိုးမှု'),
      L('Monthly insights', 'လစဉ် သုံးသပ်ချက်'),
    ],
  },
];

export const CLIENTS = [
  {
    name: 'Lotus Trading',
    color: '#0066CC',
    shape: 'diamond',
    industry: L('Trading', 'ကုန်သွယ်ရေး'),
  },
  {
    name: 'Mingalar Clinic',
    color: '#0891B2',
    shape: 'circle',
    industry: L('Healthcare', 'ကျန်းမာရေး'),
  },
  {
    name: 'Ayeyar Fresh',
    color: '#16A34A',
    shape: 'leaf',
    industry: L('Retail', 'လက်လီ'),
  },
  {
    name: 'Thiri Express',
    color: '#F59E0B',
    shape: 'wave',
    industry: L('Logistics', 'ထောက်ပံ့ပို့ဆောင်ရေး'),
  },
  {
    name: 'Padauk Academy',
    color: '#DC2626',
    shape: 'arch',
    industry: L('Education', 'ပညာရေး'),
  },
  {
    name: 'Shwe Craft',
    color: '#B45309',
    shape: 'grid',
    industry: L('E-commerce', 'အွန်လိုင်း ရောင်းဝယ်ရေး'),
  },
] as const;

export const PROJECTS = [
  {
    slug: 'lotus-trading-corporate-website',
    service: 'web-development',
    client: 'Lotus Trading',
    year: 2026,
    cover: { kind: 'web', accent: '#0066CC', tint: '#E5F2FF' },
    title: L('Lotus Trading Corporate Website', 'Lotus Trading ကုမ္ပဏီ ဝက်ဘ်ဆိုက်'),
    summary: L(
      'A bilingual corporate site with a product catalogue and inquiry flow that tripled qualified leads.',
      'အရည်အချင်းပြည့်မီသော စုံစမ်းမှုများကို သုံးဆ တိုးလာစေခဲ့သည့် ကုန်ပစ္စည်းစာရင်းနှင့် စုံစမ်းမေးမြန်းမှုစနစ်ပါဝင်သော နှစ်ဘာသာ ကုမ္ပဏီဝက်ဘ်ဆိုက်။',
    ),
    highlights: [
      L('3× more inquiries', 'စုံစမ်းမှု ၃ ဆ တိုး'),
      L('95+ PageSpeed score', 'PageSpeed ရမှတ် ၉၅ ကျော်'),
    ],
    techStack: ['Next.js', 'NestJS', 'MySQL'],
  },
  {
    slug: 'mingalar-clinic-booking-app',
    service: 'mobile-app-development',
    client: 'Mingalar Clinic',
    year: 2025,
    cover: { kind: 'mobile', accent: '#0891B2', tint: '#ECFEFF' },
    title: L('Mingalar Clinic Booking App', 'Mingalar Clinic ချိန်းဆိုမှု အက်ပ်'),
    summary: L(
      'Patients book appointments, get reminders and view results from their phone.',
      'လူနာများ ဖုန်းမှတစ်ဆင့် ချိန်းဆိုမှုပြုလုပ်ခြင်း၊ သတိပေးချက်ရယူခြင်းနှင့် စစ်ဆေးမှုရလဒ်များကို ကြည့်ရှုနိုင်ပါသည်။',
    ),
    highlights: [
      L('40% fewer no-shows', 'ချိန်းဆိုပြီး မလာသူ ၄၀% လျော့'),
      L('10k+ downloads', 'ဒေါင်းလုဒ် ၁၀,၀၀၀ ကျော်'),
    ],
    techStack: ['Flutter', 'NestJS', 'Firebase'],
  },
  {
    slug: 'ayeyar-fresh-multi-branch-pos',
    service: 'pos-business-systems',
    client: 'Ayeyar Fresh',
    year: 2025,
    cover: { kind: 'dashboard', accent: '#16A34A', tint: '#DCFCE7' },
    title: L('Ayeyar Fresh Multi-branch POS', 'Ayeyar Fresh ဆိုင်ခွဲများစွာ POS စနစ်'),
    summary: L(
      'Unified sales and inventory across 8 grocery branches with real-time stock reports.',
      'ကုန်စုံဆိုင်ခွဲ ၈ ခု၏ အရောင်းနှင့် ကုန်လက်ကျန်ကို အချိန်နှင့်တပြေးညီ အစီရင်ခံစာများဖြင့် ပေါင်းစည်းစီမံပေးခြင်း။',
    ),
    highlights: [
      L('8 branches connected', 'ဆိုင်ခွဲ ၈ ခု ချိတ်ဆက်'),
      L('Stock errors down 70%', 'ကုန်လက်ကျန် အမှား ၇၀% လျော့'),
    ],
    techStack: ['React', 'NestJS', 'MySQL'],
  },
  {
    slug: 'thiri-express-tracking-portal',
    service: 'web-application-development',
    client: 'Thiri Express',
    year: 2026,
    cover: { kind: 'dashboard', accent: '#F59E0B', tint: '#FFFBEB' },
    title: L(
      'Thiri Express Delivery Tracking Portal',
      'Thiri Express ပို့ဆောင်မှု ခြေရာခံ Portal',
    ),
    summary: L(
      'A customer portal and dispatcher dashboard for real-time parcel tracking.',
      'အချိန်နှင့်တပြေးညီ ပါဆယ်ခြေရာခံရန် ဖောက်သည် portal နှင့် ပို့ဆောင်ရေးတာဝန်ခံ dashboard။',
    ),
    highlights: [
      L('Live parcel tracking', 'ပါဆယ် တိုက်ရိုက် ခြေရာခံ'),
      L('50% fewer support calls', 'အကူအညီတောင်းဖုန်း ၅၀% လျော့'),
    ],
    techStack: ['Next.js', 'NestJS', 'Redis'],
  },
  {
    slug: 'padauk-academy-learning-platform',
    service: 'ui-ux-design',
    client: 'Padauk Academy',
    year: 2025,
    cover: { kind: 'web', accent: '#DC2626', tint: '#FEF2F2' },
    title: L(
      'Padauk Academy Learning Platform',
      'Padauk Academy သင်ကြားရေး ပလက်ဖောင်း',
    ),
    summary: L(
      'Course pages, enrolment and payments redesigned for students on mobile.',
      'မိုဘိုင်းအသုံးပြုသော ကျောင်းသားများအတွက် သင်တန်းစာမျက်နှာ၊ စာရင်းသွင်းခြင်းနှင့် ငွေပေးချေမှုကို ပြန်လည်ဒီဇိုင်းဆွဲခြင်း။',
    ),
    highlights: [
      L('2× enrolment conversion', 'စာရင်းသွင်းမှု ၂ ဆ တိုး'),
      L('New design system', 'Design system အသစ်'),
    ],
    techStack: ['Figma', 'Next.js'],
  },
  {
    slug: 'shwe-craft-online-store',
    service: 'seo-digital-marketing',
    client: 'Shwe Craft',
    year: 2026,
    cover: { kind: 'web', accent: '#B45309', tint: '#FEF3C7' },
    title: L('Shwe Craft Online Store', 'Shwe Craft အွန်လိုင်းစတိုး'),
    summary: L(
      'An e-commerce store and SEO programme that made organic search the #1 sales channel.',
      'သဘာဝရှာဖွေမှုကို နံပါတ် ၁ အရောင်းလမ်းကြောင်း ဖြစ်လာစေခဲ့သော e-commerce စတိုးနှင့် SEO အစီအစဉ်။',
    ),
    highlights: [
      L('+180% organic traffic', 'သဘာဝ ဝင်ရောက်မှု +၁၈၀%'),
      L('Page 1 for 40 keywords', 'keyword ၄၀ အတွက် ပထမစာမျက်နှာ'),
    ],
    techStack: ['Next.js', 'KBZPay', 'Google Ads'],
  },
] as const;

export const TEAM = [
  {
    initials: 'AK',
    bg: '#E5F2FF',
    fg: '#0066CC',
    name: L('Aung Kyaw Min', 'အောင်ကျော်မင်း'),
    position: L('Founder & CEO', 'တည်ထောင်သူနှင့် အမှုဆောင်အရာရှိချုပ်'),
    bio: L(
      'Leads strategy and client partnerships, with over a decade of experience shipping software for Myanmar businesses.',
      'မြန်မာလုပ်ငန်းများအတွက် ဆော့ဖ်ဝဲ ဖန်တီးပေးခဲ့သည့် ဆယ်စုနှစ်ကျော် အတွေ့အကြုံဖြင့် မဟာဗျူဟာနှင့် ဖောက်သည်ဆက်ဆံရေးကို ဦးဆောင်သည်။',
    ),
  },
  {
    initials: 'TW',
    bg: '#ECFEFF',
    fg: '#0E7490',
    name: L('Thiri Win', 'သီရိဝင်း'),
    position: L('Head of Design', 'ဒီဇိုင်းဌာနမှူး'),
    bio: L(
      'Turns complex requirements into calm, usable interfaces and owns our design systems.',
      'ရှုပ်ထွေးသော လိုအပ်ချက်များကို ရိုးရှင်းပြီး အသုံးပြုရလွယ်ကူသော interface များအဖြစ် ပြောင်းလဲပေးပြီး design system များကို တာဝန်ယူသည်။',
    ),
  },
  {
    initials: 'ZH',
    bg: '#F1F5F9',
    fg: '#0F172A',
    name: L('Zaw Htet', 'ဇော်ထက်'),
    position: L('Lead Engineer', 'ခေါင်းဆောင် အင်ဂျင်နီယာ'),
    bio: L(
      'Architects our web, mobile and POS platforms with a focus on security and performance.',
      'လုံခြုံရေးနှင့် စွမ်းဆောင်ရည်ကို အဓိကထား၍ ဝက်ဘ်၊ မိုဘိုင်းနှင့် POS ပလက်ဖောင်းများကို ဗိသုကာပုံစံ ရေးဆွဲသည်။',
    ),
  },
  {
    initials: 'MT',
    bg: '#FEF3C7',
    fg: '#B45309',
    name: L('May Thu Aung', 'မေသူအောင်'),
    position: L('Project Manager', 'ပရောဂျက် မန်နေဂျာ'),
    bio: L(
      'Keeps every project on time and every client informed, in English or Myanmar.',
      'ပရောဂျက်တိုင်းကို အချိန်မီပြီးစီးစေပြီး ဖောက်သည်တိုင်းကို အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် အခြေအနေ အသိပေးသည်။',
    ),
  },
];

export const TESTIMONIALS = [
  {
    authorName: 'Daw Khin Myo',
    company: 'Lotus Trading',
    authorRole: L('Managing Director', 'အုပ်ချုပ်မှု ဒါရိုက်တာ'),
    quote: L(
      'Apex rebuilt our website in five weeks and new inquiries started coming in the first month. They explained every step in plain language.',
      'Apex က ကျွန်မတို့ ဝက်ဘ်ဆိုက်ကို ငါးပတ်အတွင်း ပြန်လည်တည်ဆောက်ပေးခဲ့ပြီး ပထမလထဲမှာပဲ စုံစမ်းမှုအသစ်တွေ စတင်ဝင်လာခဲ့ပါတယ်။ အဆင့်တိုင်းကို နားလည်လွယ်အောင် ရှင်းပြပေးခဲ့ပါတယ်။',
    ),
  },
  {
    authorName: 'U Min Thant',
    company: 'Ayeyar Fresh',
    authorRole: L('Operations Manager', 'လုပ်ငန်းလည်ပတ်မှု မန်နေဂျာ'),
    quote: L(
      'The POS system just works. Our branch managers learned it in a day and we finally trust our stock numbers.',
      'POS စနစ်က အဆင်ပြေပြေ အလုပ်လုပ်ပါတယ်။ ဆိုင်ခွဲမန်နေဂျာတွေ တစ်ရက်အတွင်း တတ်မြောက်သွားပြီး ကုန်လက်ကျန် ကိန်းဂဏန်းတွေကို နောက်ဆုံးမှာ ယုံကြည်လာနိုင်ပါပြီ။',
    ),
  },
  {
    authorName: 'Dr. Su Mon',
    company: 'Mingalar Clinic',
    authorRole: L('Founder', 'တည်ထောင်သူ'),
    quote: L(
      'Professional, responsive and honest about timelines. Our booking app launched on schedule and patients love it.',
      'ပရော်ဖက်ရှင်နယ်ဆန်၊ မြန်မြန်ဆန်ဆန် တုံ့ပြန်ပြီး အချိန်ဇယားနဲ့ပတ်သက်ပြီး ရိုးသားပါတယ်။ ကျွန်မတို့ ချိန်းဆိုမှုအက်ပ်ကို သတ်မှတ်ချိန်အတိုင်း စတင်နိုင်ခဲ့ပြီး လူနာတွေ အရမ်းသဘောကျကြပါတယ်။',
    ),
  },
];

export const STATS = [
  {
    value: 50,
    suffix: '+',
    label: L('Projects delivered', 'ပေးအပ်ပြီး ပရောဂျက်'),
  },
  { value: 30, suffix: '+', label: L('Happy clients', 'ကျေနပ်သော ဖောက်သည်') },
  { value: 8, suffix: '+', label: L('Years of experience', 'နှစ်ပေါင်း အတွေ့အကြုံ') },
  { value: 98, suffix: '%', label: L('On-time delivery', 'အချိန်မီ ပေးအပ်မှု') },
];

export const FAQS = [
  {
    question: L('How much does a website cost?', 'ဝက်ဘ်ဆိုက်တစ်ခု ဘယ်လောက်ကုန်ကျသလဲ?'),
    answer: L(
      'It depends on the number of pages, features and languages. Most company websites start from a fixed package, and we always give you a written quote before any work begins.',
      'စာမျက်နှာအရေအတွက်၊ လုပ်ဆောင်ချက်များနှင့် ဘာသာစကားများပေါ် မူတည်ပါသည်။ ကုမ္ပဏီဝက်ဘ်ဆိုက် အများစုသည် သတ်မှတ်ထားသော package မှ စတင်ပြီး အလုပ်မစမီ စာဖြင့်ရေးသားထားသော စျေးနှုန်းကို အမြဲပေးပါသည်။',
    ),
  },
  {
    question: L('How long does a project take?', 'ပရောဂျက်တစ်ခု ဘယ်လောက်ကြာသလဲ?'),
    answer: L(
      'A company website typically takes 3–6 weeks. Web and mobile apps usually take 2–4 months, delivered in stages so you can start using parts sooner.',
      'ကုမ္ပဏီဝက်ဘ်ဆိုက်တစ်ခုသည် ပုံမှန်အားဖြင့် ၃ ပတ်မှ ၆ ပတ်အထိ ကြာပါသည်။ ဝက်ဘ်နှင့် မိုဘိုင်းအက်ပ်များသည် များသောအားဖြင့် ၂ လမှ ၄ လအထိ ကြာပြီး အစိတ်အပိုင်းများကို စောစောအသုံးပြုနိုင်ရန် အဆင့်လိုက် ပေးအပ်ပါသည်။',
    ),
  },
  {
    question: L(
      'Can I update the website content myself?',
      'ဝက်ဘ်ဆိုက် အကြောင်းအရာကို ကိုယ်တိုင် ပြင်ဆင်နိုင်ပါသလား?',
    ),
    answer: L(
      'Yes. Every site comes with an easy admin panel where you can edit text, images, projects and SEO settings in both English and Myanmar.',
      'ရပါသည်။ ဝက်ဘ်ဆိုက်တိုင်းတွင် စာသား၊ ပုံများ၊ ပရောဂျက်များနှင့် SEO ဆက်တင်များကို အင်္ဂလိပ်နှင့် မြန်မာ နှစ်ဘာသာဖြင့် ပြင်ဆင်နိုင်သော အသုံးပြုရလွယ်ကူသည့် admin panel ပါဝင်ပါသည်။',
    ),
  },
  {
    question: L(
      'Do you provide support after launch?',
      'စတင်ပြီးနောက် ပံ့ပိုးမှု ပေးပါသလား?',
    ),
    answer: L(
      'Every project includes a free support period, followed by optional monthly plans for hosting, updates, backups and new features.',
      'ပရောဂျက်တိုင်းတွင် အခမဲ့ ပံ့ပိုးမှုကာလ ပါဝင်ပြီး ထို့နောက် hosting၊ update၊ backup နှင့် လုပ်ဆောင်ချက်အသစ်များအတွက် လစဉ် အစီအစဉ်များကို ရွေးချယ်နိုင်ပါသည်။',
    ),
  },
  {
    question: L(
      'Will my website show up on Google?',
      'ကျွန်ုပ်၏ ဝက်ဘ်ဆိုက် Google တွင် ပေါ်လာမည်လား?',
    ),
    answer: L(
      'We build every site with technical SEO best practices, structured data and a sitemap, and we help you set up Google Search Console so your pages get indexed quickly.',
      'ဝက်ဘ်ဆိုက်တိုင်းကို နည်းပညာပိုင်း SEO အလေ့အကျင့်ကောင်းများ၊ structured data နှင့် sitemap တို့ဖြင့် တည်ဆောက်ပြီး သင့်စာမျက်နှာများ အမြန် index ဖြစ်စေရန် Google Search Console တပ်ဆင်ရာတွင် ကူညီပေးပါသည်။',
    ),
  },
];

export const POSTS = [
  {
    slug: 'why-your-business-needs-a-fast-website',
    daysAgo: 6,
    tags: ['web', 'performance'],
    cover: { kind: 'web', accent: '#0066CC', tint: '#E5F2FF' },
    title: L(
      'Why Your Business Needs a Fast Website in 2026',
      '၂၀၂၆ တွင် သင့်လုပ်ငန်းအတွက် မြန်ဆန်သော ဝက်ဘ်ဆိုက် ဘာကြောင့် လိုအပ်သနည်း',
    ),
    excerpt: L(
      "Slow pages cost you customers and rankings. Here's what speed really means and how to get it.",
      'နှေးကွေးသော စာမျက်နှာများကြောင့် ဖောက်သည်များနှင့် အဆင့်သတ်မှတ်ချက်များ ဆုံးရှုံးရပါသည်။ မြန်နှုန်းဆိုသည်မှာ အမှန်တကယ် ဘာလဲနှင့် မည်သို့ရယူရမည်ကို ဖော်ပြထားပါသည်။',
    ),
    content: md(
      [
        'Most of your visitors arrive on a phone, often on a mobile connection. If your page takes more than three seconds to appear, many of them will leave before they read a single word.',
        '## Speed affects sales and search\nGoogle uses page experience signals such as Core Web Vitals when ranking results. A faster site is easier to find and more pleasant to use — both of which lead to more inquiries.',
        '## Three quick wins\n1. **Compress and resize images.** Serve modern formats like WebP at the size they are displayed.\n2. **Use a modern framework.** Server rendering and caching make pages appear almost instantly.\n3. **Remove what you do not need.** Every extra plugin and tracking script slows the page down.',
        'Want to know how fast your site really is? Send us the link and we will share a free performance report.',
      ],
      [
        'သင့်ဝက်ဘ်ဆိုက်သို့ ဝင်ရောက်သူအများစုသည် ဖုန်းမှ မိုဘိုင်းဒေတာဖြင့် ဝင်ရောက်လေ့ရှိပါသည်။ စာမျက်နှာ ပေါ်လာရန် သုံးစက္ကန့်ထက် ကြာပါက ၎င်းတို့အများစုသည် စာတစ်လုံးမှ မဖတ်ရသေးမီ ထွက်သွားကြပါမည်။',
        '## မြန်နှုန်းသည် အရောင်းနှင့် ရှာဖွေမှုကို သက်ရောက်သည်\nGoogle သည် ရလဒ်များကို အဆင့်သတ်မှတ်ရာတွင် Core Web Vitals ကဲ့သို့သော စာမျက်နှာအတွေ့အကြုံ အချက်များကို အသုံးပြုပါသည်။ မြန်ဆန်သော ဝက်ဘ်ဆိုက်သည် ရှာတွေ့ရလွယ်ကူပြီး အသုံးပြုရ ပိုမိုသက်တောင့်သက်သာ ရှိသဖြင့် စုံစမ်းမှုများ ပိုမိုရရှိစေပါသည်။',
        '## လွယ်ကူစွာ လုပ်ဆောင်နိုင်သော အချက်သုံးချက်\n1. **ပုံများကို ချုံ့ပြီး အရွယ်အစား ညှိပါ။** WebP ကဲ့သို့ ခေတ်မီပုံစံများကို ပြသမည့် အရွယ်အစားအတိုင်း အသုံးပြုပါ။\n2. **ခေတ်မီ framework ကို အသုံးပြုပါ။** Server rendering နှင့် caching တို့ကြောင့် စာမျက်နှာများ ချက်ချင်းနီးပါး ပေါ်လာပါသည်။\n3. **မလိုအပ်သည်များကို ဖယ်ရှားပါ။** Plugin နှင့် tracking script တစ်ခုစီတိုင်းက စာမျက်နှာကို နှေးကွေးစေပါသည်။',
        'သင့်ဝက်ဘ်ဆိုက် အမှန်တကယ် မည်မျှမြန်သည်ကို သိလိုပါသလား? link ကို ပေးပို့ပါ၊ အခမဲ့ စွမ်းဆောင်ရည် အစီရင်ခံစာကို မျှဝေပေးပါမည်။',
      ],
    ),
  },
  {
    slug: 'seo-checklist-for-myanmar-businesses',
    daysAgo: 18,
    tags: ['seo', 'marketing'],
    cover: { kind: 'dashboard', accent: '#16A34A', tint: '#DCFCE7' },
    title: L(
      'A Simple SEO Checklist for Myanmar Businesses',
      'မြန်မာလုပ်ငန်းများအတွက် ရိုးရှင်းသော SEO စစ်ဆေးစာရင်း',
    ),
    excerpt: L(
      'Ten practical steps to help customers find you on Google — in English and in Myanmar.',
      'ဖောက်သည်များ Google တွင် သင့်ကို အင်္ဂလိပ်နှင့် မြန်မာ နှစ်ဘာသာဖြင့် ရှာတွေ့နိုင်စေရန် လက်တွေ့ကျသော အဆင့်ဆယ်ဆင့်။',
    ),
    content: md(
      [
        'Search engine optimisation does not have to be complicated. Start with these basics and you will already be ahead of most competitors.',
        '## Foundations\n- Give every page a unique title and description.\n- Publish separate English and Myanmar pages, linked with hreflang.\n- Submit a sitemap in Google Search Console.\n- Claim and complete your Google Business Profile.',
        '## Content\n- Answer the questions your customers actually ask.\n- Use clear headings and descriptive image alt text.\n- Link related pages together, such as a service and the projects that used it.',
        '## Measure\nCheck Search Console monthly to see which searches bring visitors, then improve the pages that are close to the first page.',
      ],
      [
        'Search engine optimisation သည် ရှုပ်ထွေးရန် မလိုပါ။ ဤအခြေခံများဖြင့် စတင်ပါက ပြိုင်ဘက်အများစုထက် ရှေ့ရောက်နေပါပြီ။',
        '## အခြေခံများ\n- စာမျက်နှာတိုင်းကို သီးခြား ခေါင်းစဉ်နှင့် ဖော်ပြချက် ပေးပါ။\n- အင်္ဂလိပ်နှင့် မြန်မာ စာမျက်နှာများကို သီးခြားထုတ်ဝေပြီး hreflang ဖြင့် ချိတ်ဆက်ပါ။\n- Google Search Console တွင် sitemap ကို တင်သွင်းပါ။\n- Google Business Profile ကို ရယူပြီး အပြည့်အစုံ ဖြည့်ပါ။',
        '## အကြောင်းအရာ\n- ဖောက်သည်များ အမှန်တကယ် မေးသော မေးခွန်းများကို ဖြေပါ။\n- ရှင်းလင်းသော ခေါင်းစဉ်ခွဲများနှင့် ပုံများအတွက် ဖော်ပြချက် alt text ကို အသုံးပြုပါ။\n- ဝန်ဆောင်မှုတစ်ခုနှင့် ၎င်းကို အသုံးပြုခဲ့သော ပရောဂျက်များကဲ့သို့ ဆက်စပ်စာမျက်နှာများကို ချိတ်ဆက်ပါ။',
        '## တိုင်းတာပါ\nမည်သည့်ရှာဖွေမှုများက ဝင်ရောက်သူများကို ယူဆောင်လာသည်ကို သိရန် Search Console ကို လစဉ် စစ်ဆေးပြီး ပထမစာမျက်နှာနှင့် နီးကပ်နေသော စာမျက်နှာများကို တိုးတက်အောင် ပြုလုပ်ပါ။',
      ],
    ),
  },
  {
    slug: 'how-to-choose-a-pos-system',
    daysAgo: 32,
    tags: ['pos', 'retail'],
    cover: { kind: 'dashboard', accent: '#F59E0B', tint: '#FFFBEB' },
    title: L(
      'How to Choose the Right POS System for Your Shop',
      'သင့်ဆိုင်အတွက် သင့်တော်သော POS စနစ်ကို ရွေးချယ်နည်း',
    ),
    excerpt: L(
      'Five questions to ask before you commit to a point-of-sale system for your retail or F&B business.',
      'လက်လီ သို့မဟုတ် စားသောက်ကုန်လုပ်ငန်းအတွက် POS စနစ်ကို မရွေးချယ်မီ မေးသင့်သော မေးခွန်းငါးခု။',
    ),
    content: md(
      [
        'A POS system is more than a cash register. It becomes the source of truth for your sales, stock and staff, so it is worth choosing carefully.',
        '## Ask these five questions\n1. **Does it work offline?** Internet outages should never stop a sale.\n2. **Can it handle all your branches?** Look for central stock and price management.\n3. **Does it support local payments?** Mobile wallets and bank transfers matter in Myanmar.\n4. **Are reports useful?** You should see profit, not just revenue.\n5. **Who supports it?** Local, bilingual support makes a big difference on busy days.',
        'If an off-the-shelf product does not fit, a custom system built around your workflow can pay for itself quickly.',
      ],
      [
        'POS စနစ်သည် ငွေရှင်းစက်တစ်ခုထက် ပိုပါသည်။ ၎င်းသည် သင့်အရောင်း၊ ကုန်လက်ကျန်နှင့် ဝန်ထမ်းများဆိုင်ရာ အချက်အလက်များ၏ အခြေခံ ဖြစ်လာသဖြင့် ဂရုတစိုက် ရွေးချယ်သင့်ပါသည်။',
        '## ဤမေးခွန်းငါးခုကို မေးပါ\n1. **အင်တာနက်မရှိဘဲ အလုပ်လုပ်နိုင်သလား?** အင်တာနက်ပြတ်တောက်မှုကြောင့် အရောင်း မရပ်တန့်သင့်ပါ။\n2. **ဆိုင်ခွဲအားလုံးကို စီမံနိုင်သလား?** ဗဟိုမှ ကုန်လက်ကျန်နှင့် စျေးနှုန်း စီမံနိုင်မှုကို ရှာပါ။\n3. **ဒေသတွင်း ငွေပေးချေမှုများကို ပံ့ပိုးသလား?** မြန်မာနိုင်ငံတွင် mobile wallet နှင့် ဘဏ်လွှဲငွေများ အရေးကြီးပါသည်။\n4. **အစီရင်ခံစာများ အသုံးဝင်သလား?** ဝင်ငွေသာမက အမြတ်ကိုပါ မြင်နိုင်ရပါမည်။\n5. **မည်သူက ပံ့ပိုးပေးသလဲ?** ဒေသတွင်း နှစ်ဘာသာ ပံ့ပိုးမှုသည် အလုပ်များသောနေ့များတွင် အလွန်အရေးပါပါသည်။',
        'အသင့်သုံးထုတ်ကုန်က မကိုက်ညီပါက သင့်လုပ်ငန်းစဉ်ကို အခြေခံ၍ တည်ဆောက်ထားသော စိတ်ကြိုက်စနစ်သည် အမြန်ပင် အကျိုးအမြတ် ပြန်ပေးနိုင်ပါသည်။',
      ],
    ),
  },
] as const;
