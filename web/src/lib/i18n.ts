/**
 * Locales and the small set of interface strings that are not CMS content
 * (buttons, form labels, footer headings…). Everything else comes from the API.
 */
export const LOCALES = ["en", "my"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "en"

export const hasLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value)

/** BCP-47 tags for <html lang> / hreflang / Open Graph. */
export const LOCALE_META: Record<Locale, { label: string; short: string; htmlLang: string; ogLocale: string }> = {
  en: { label: "English", short: "EN", htmlLang: "en", ogLocale: "en_US" },
  my: { label: "မြန်မာ", short: "MM", htmlLang: "my", ogLocale: "my_MM" },
}

const en = {
  nav: { menu: "Menu", close: "Close menu", skip: "Skip to content", home: "Home", language: "Language" },
  cta: {
    startProject: "Start a Project",
    contact: "Contact us",
    learnMore: "Learn more",
    viewProject: "Visit website",
    allProjects: "All projects",
    readArticle: "Read article",
    backToBlog: "All articles",
    backToServices: "All services",
  },
  home: { trustedBy: "Trusted by growing businesses", scroll: "Scroll" },
  services: { whatYouGet: "What you get", related: "Related work", other: "Other services", talk: "Talk to us about" },
  projects: { all: "All", results: "Results", builtWith: "Built with", client: "Client", empty: "No projects in this category yet." },
  blog: { minRead: "min read", by: "By", tags: "Topics", allTopics: "All topics", latest: "Keep reading", empty: "No articles yet." },
  approach: { step: "Step", deliverables: "Deliverables" },
  team: { linkedin: "LinkedIn" },
  testimonials: { prev: "Previous testimonial", next: "Next testimonial" },
  contact: {
    channels: "Reach us directly",
    phone: "Phone",
    email: "E-mail",
    telegram: "Telegram",
    viber: "Viber",
    messenger: "Messenger",
    address: "Office",
    hours: "Business hours",
    chatOn: "Chat on",
    form: {
      name: "Your name",
      email: "E-mail",
      phone: "Phone (optional)",
      company: "Company (optional)",
      service: "I’m interested in",
      servicePlaceholder: "Choose a service",
      budget: "Budget (optional)",
      message: "Tell us your idea in brief",
      messagePlaceholder: "What would you like to build? Any deadlines or must-have features?",
      submit: "Send message",
      sending: "Sending…",
      verify: "Please complete the verification",
      successTitle: "Thank you — message received!",
      successText: "We’ll get back to you within one business day.",
      another: "Send another message",
      error: "Something went wrong. Please try again or contact us directly.",
      rateLimited: "Too many messages from your network. Please try again later or chat with us.",
      required: "This field is required",
      invalidEmail: "Enter a valid e-mail address",
      tooShort: "Please tell us a little more (at least 10 characters)",
      privacy: "We only use your details to reply to this inquiry.",
      budgets: ["Under $2k", "$2k – $5k", "$5k – $10k", "$10k+", "Not sure yet"],
    },
  },
  footer: { explore: "Explore", services: "Services", contact: "Contact", follow: "Follow us", rights: "All rights reserved." },
  notFound: { title: "Page not found", text: "The page you’re looking for doesn’t exist or has moved.", back: "Back to home" },
}

type Dictionary = typeof en

const my: Dictionary = {
  nav: { menu: "မီနူး", close: "မီနူး ပိတ်ရန်", skip: "အကြောင်းအရာသို့ ကျော်ရန်", home: "ပင်မစာမျက်နှာ", language: "ဘာသာစကား" },
  cta: {
    startProject: "ပရောဂျက် စတင်မည်",
    contact: "ဆက်သွယ်ရန်",
    learnMore: "ပိုမိုသိရှိရန်",
    viewProject: "ဝက်ဘ်ဆိုက် ကြည့်ရန်",
    allProjects: "ပရောဂျက်အားလုံး",
    readArticle: "ဆောင်းပါး ဖတ်ရန်",
    backToBlog: "ဆောင်းပါးအားလုံး",
    backToServices: "ဝန်ဆောင်မှုအားလုံး",
  },
  home: { trustedBy: "ကြီးထွားဆဲ လုပ်ငန်းများ၏ ယုံကြည်မှု", scroll: "အောက်သို့" },
  services: { whatYouGet: "ရရှိမည့်အရာများ", related: "ဆက်စပ် လက်ရာများ", other: "အခြား ဝန်ဆောင်မှုများ", talk: "ဆွေးနွေးရန် —" },
  projects: { all: "အားလုံး", results: "ရလဒ်များ", builtWith: "အသုံးပြုထားသော နည်းပညာ", client: "ဖောက်သည်", empty: "ဤအမျိုးအစားတွင် ပရောဂျက် မရှိသေးပါ။" },
  blog: { minRead: "မိနစ် ဖတ်ရန်", by: "ရေးသားသူ", tags: "ခေါင်းစဉ်များ", allTopics: "ခေါင်းစဉ်အားလုံး", latest: "ဆက်လက်ဖတ်ရှုရန်", empty: "ဆောင်းပါး မရှိသေးပါ။" },
  approach: { step: "အဆင့်", deliverables: "ပေးအပ်မည့်အရာများ" },
  team: { linkedin: "LinkedIn" },
  testimonials: { prev: "ယခင် အကြံပြုချက်", next: "နောက် အကြံပြုချက်" },
  contact: {
    channels: "တိုက်ရိုက် ဆက်သွယ်ရန်",
    phone: "ဖုန်း",
    email: "အီးမေးလ်",
    telegram: "Telegram",
    viber: "Viber",
    messenger: "Messenger",
    address: "ရုံးလိပ်စာ",
    hours: "ဖွင့်ချိန်",
    chatOn: "စကားပြောရန်",
    form: {
      name: "သင့်အမည်",
      email: "အီးမေးလ်",
      phone: "ဖုန်း (ရွေးချယ်နိုင်)",
      company: "ကုမ္ပဏီ (ရွေးချယ်နိုင်)",
      service: "စိတ်ဝင်စားသော ဝန်ဆောင်မှု",
      servicePlaceholder: "ဝန်ဆောင်မှု ရွေးပါ",
      budget: "ဘတ်ဂျက် (ရွေးချယ်နိုင်)",
      message: "သင့်စိတ်ကူးကို အတိုချုံး ပြောပြပါ",
      messagePlaceholder: "ဘာကို တည်ဆောက်လိုပါသလဲ? အချိန်သတ်မှတ်ချက် သို့မဟုတ် မဖြစ်မနေ လိုအပ်ချက်များ ရှိပါသလား?",
      submit: "စာပို့မည်",
      sending: "ပို့နေသည်…",
      verify: "အတည်ပြုချက်ကို ပြီးဆုံးအောင် ပြုလုပ်ပါ",
      successTitle: "ကျေးဇူးတင်ပါသည် — စာ ရရှိပါပြီ!",
      successText: "အလုပ်ချိန် တစ်ရက်အတွင်း ပြန်လည် ဆက်သွယ်ပါမည်။",
      another: "နောက်ထပ် စာပို့ရန်",
      error: "တစ်ခုခု မှားယွင်းသွားပါသည်။ ထပ်မံကြိုးစားပါ သို့မဟုတ် တိုက်ရိုက် ဆက်သွယ်ပါ။",
      rateLimited: "သင့်ကွန်ရက်မှ စာများ အလွန်များနေပါသည်။ နောက်မှ ထပ်ကြိုးစားပါ သို့မဟုတ် ကျွန်ုပ်တို့နှင့် chat ပြုလုပ်ပါ။",
      required: "ဖြည့်ရန် လိုအပ်ပါသည်",
      invalidEmail: "မှန်ကန်သော အီးမေးလ်လိပ်စာ ထည့်ပါ",
      tooShort: "အနည်းငယ် ပိုမိုရေးသားပေးပါ (အနည်းဆုံး စာလုံး ၁၀ လုံး)",
      privacy: "သင့်အချက်အလက်များကို ဤစုံစမ်းမှုအတွက် ပြန်လည်ဆက်သွယ်ရန်သာ အသုံးပြုပါမည်။",
      budgets: ["$2k အောက်", "$2k – $5k", "$5k – $10k", "$10k အထက်", "မသေချာသေးပါ"],
    },
  },
  footer: { explore: "စာမျက်နှာများ", services: "ဝန်ဆောင်မှုများ", contact: "ဆက်သွယ်ရန်", follow: "လိုက်ကြည့်ရန်", rights: "မူပိုင်ခွင့် အားလုံး ရယူထားသည်။" },
  notFound: { title: "စာမျက်နှာ မတွေ့ပါ", text: "သင်ရှာနေသော စာမျက်နှာ မရှိပါ သို့မဟုတ် ရွှေ့ပြောင်းထားပါသည်။", back: "ပင်မစာမျက်နှာသို့" },
}

const DICTIONARIES: Record<Locale, Dictionary> = { en, my }
export const getDictionary = (locale: Locale): Dictionary => DICTIONARIES[locale]
export type { Dictionary }
