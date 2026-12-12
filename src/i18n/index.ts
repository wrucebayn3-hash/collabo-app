import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, Platform } from 'react-native';

const resources = {
  en: {
    translation: {
      appName: 'Collabo',
      tagline: 'The marketplace where brands find verified creators, agree a deal, and pay safely, all in one place.',
      tabs: {
        home: 'Home',
        jobs: 'Jobs',
        discover: 'Discover',
        post: 'Post',
        inbox: 'Inbox',
        deals: 'Deals',
        profile: 'Profile',
      },
      welcome: {
        slide1Title: 'Get paid for every deal, guaranteed.',
        slide1Body: 'The money is held in escrow before you hit record. Zero chasing invoices.',
        slide2Title: 'Every follower checked. Every permit on file.',
        slide2Body: 'Benchmark-verified engagement rates and UAE Advertiser Permit tracking built in.',
        slide3Title: 'Agree terms in chat. Release on approval.',
        slide3Body: 'AI price bands, auto-generated contracts, and instant AED escrow protection.',
        imCreator: "I'm a creator",
        imBrand: "I'm a brand",
        signIn: 'Sign in',
      },
      auth: {
        title: 'Welcome to Collabo',
        subtitle: 'Sign in or try the full interactive UAE marketplace demo.',
        email: 'Email',
        password: 'Password',
        continueEmail: 'Continue with Email',
        continueGoogle: 'Continue with Google',
        continueDemo: 'Continue in demo mode',
        demoHint: 'No API keys required — instant access to Qahwa & Co. and @fatima.cafes.',
      },
      deal: {
        agreed: 'Agreed',
        funded: 'Funded',
        in_progress: 'In progress',
        delivered: 'Delivered',
        revision_requested: 'Revision requested',
        approved: 'Approved',
        paid: 'Paid',
        cancelled: 'Cancelled',
        escrowHeld: 'Escrow Held',
        escrowReleased: 'Escrow Released',
        escrowNone: 'Awaiting funding',
        fundEscrow: 'Fund escrow',
        uploadDelivery: 'Upload delivery',
        approveRelease: 'Approve & release',
        requestRevision: 'Request revision',
        leaveReview: 'Leave a review',
        contractSummary: 'Contract summary',
        simulate3Days: 'Simulate 3 days (auto-release)',
      },
      badges: {
        verified: 'Verified',
        permitVerified: 'Permit Verified',
        permitPending: 'Permit pending',
        verifiedDeal: 'Verified deal',
        match: 'match',
      },
      warnings: {
        noPermit: 'No UAE Advertiser Permit on file. Required for promotional posts made from the UAE since 1 Feb 2026.',
      },
      disclaimers: {
        stats: 'Stats are indicative.',
        payments: 'Payments are in Stripe test mode for this demo.',
      },
      actions: {
        sendOffer: 'Send offer',
        apply: 'Apply now',
        accept: 'Accept',
        decline: 'Decline',
        counter: 'Counter',
        viewDeal: 'View deal',
        message: 'Message',
        shortlist: 'Shortlist',
        compare: 'Compare',
        postJob: 'Post a job',
        cancel: 'Cancel',
        save: 'Save',
        next: 'Next',
        back: 'Back',
      },
    },
  },
  ar: {
    translation: {
      appName: 'كولابو',
      tagline: 'السوق الذي يجمع العلامات التجارية بصنّاع المحتوى الموثّقين لإتمام الصفقات والدفع بأمان في مكان واحد.',
      tabs: {
        home: 'الرئيسية',
        jobs: 'الفرص',
        discover: 'استكشاف',
        post: 'نشر',
        inbox: 'الرسائل',
        deals: 'الصفقات',
        profile: 'ملفي',
      },
      welcome: {
        slide1Title: 'احصل على مستحقاتك عن كل صفقة، مضموناً.',
        slide1Body: 'يتم حجز المبلغ في الضمان قبل أن تبدأ التصوير. لا مزيد من ملاحقة الفواتير.',
        slide2Title: 'كل متابع موثّق. كل تصريح محفوظ.',
        slide2Body: 'معدلات تفاعل موثّقة وفق المعايير وتتبع تصريح المعلن في الإمارات.',
        slide3Title: 'اتفق في المحادثة. استلم عند الموافقة.',
        slide3Body: 'نطاقات أسعار ذكية وعقود تلقائية وحماية ضمان بالدرهم الإماراتي.',
        imCreator: 'أنا صانع محتوى',
        imBrand: 'أنا علامة تجارية',
        signIn: 'تسجيل الدخول',
      },
      auth: {
        title: 'مرحباً بك في كولابو',
        subtitle: 'سجّل الدخول أو جرّب العرض التفاعلي الكامل لسوق الإمارات.',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        continueEmail: 'المتابعة بالبريد الإلكتروني',
        continueGoogle: 'المتابعة عبر Google',
        continueDemo: 'المتابعة في الوضع التجريبي',
        demoHint: 'لا حاجة لمفاتيح خارجية — وصول فوري لحسابات العرض.',
      },
      deal: {
        agreed: 'تم الاتفاق',
        funded: 'تم التمويل',
        in_progress: 'قيد التنفيذ',
        delivered: 'تم التسليم',
        revision_requested: 'طلب تعديل',
        approved: 'تمت الموافقة',
        paid: 'تم الدفع',
        cancelled: 'ملغاة',
        escrowHeld: 'محجوز في الضمان',
        escrowReleased: 'تم تحرير الضمان',
        escrowNone: 'بانتظار التمويل',
        fundEscrow: 'تمويل الضمان',
        uploadDelivery: 'رفع التسليم',
        approveRelease: 'الموافقة والتحرير',
        requestRevision: 'طلب تعديل',
        leaveReview: 'إضافة تقييم',
        contractSummary: 'ملخص العقد',
        simulate3Days: 'محاكاة 3 أيام (تحرير تلقائي)',
      },
      badges: {
        verified: 'موثّق',
        permitVerified: 'تصريح موثّق',
        permitPending: 'التصريح قيد المراجعة',
        verifiedDeal: 'صفقة موثّقة',
        match: 'تطابق',
      },
      warnings: {
        noPermit: 'لا يوجد تصريح معلن إماراتي مسجّل. مطلوب للمنشورات الترويجية من الإمارات منذ 1 فبراير 2026.',
      },
      disclaimers: {
        stats: 'الإحصائيات استرشادية.',
        payments: 'المدفوعات في وضع Stripe التجريبي لهذا العرض.',
      },
      actions: {
        sendOffer: 'إرسال عرض',
        apply: 'تقديم الآن',
        accept: 'قبول',
        decline: 'رفض',
        counter: 'عرض مضاد',
        viewDeal: 'عرض الصفقة',
        message: 'مراسلة',
        shortlist: 'قائمة مختصرة',
        compare: 'مقارنة',
        postJob: 'نشر حملة',
        cancel: 'إلغاء',
        save: 'حفظ',
        next: 'التالي',
        back: 'رجوع',
      },
    },
  },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}

export function setAppLanguage(lang: 'en' | 'ar') {
  i18n.changeLanguage(lang);
  const isRTL = lang === 'ar';
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  } else if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }
}

export default i18n;
