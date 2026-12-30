import heroSofa from "../assets/images/hero-sofa.jpg";
import cafeSet from "../assets/images/cafe-set.jpg";
import officeDesk from "../assets/images/office-desk.jpg";
import outdoorSet from "../assets/images/outdoor-set.jpg";
import restaurantDining from "../assets/images/restaurant-dining.jpg";
import schoolStudy from "../assets/images/school-study.jpg";
import loungeChair from "../assets/images/lounge-chair.jpg";
import coffeeTable from "../assets/images/coffee-table.jpg";
import barFurniture from "../assets/images/bar-furniture.jpg";
import marbleCounter from "../assets/images/marble-counter.jpg";
import kindergartenSet from "../assets/images/kindergarten-set.jpg";
import outdoorUmbrella from "../assets/images/outdoor-umbrella.jpg";
import { CONCENTSA_PRODUCTS } from "./concentsaProducts";
import type { FontPresetId, StoreData } from "../types";

export const FONT_PRESETS: Record<
  FontPresetId,
  { label: string; body: string; display: string; note: string }
> = {
  cairo: {
    label: "Cairo — القاهرة",
    body: '"Cairo", "Segoe UI", Tahoma, sans-serif',
    display: '"Cairo", "Segoe UI", Tahoma, sans-serif',
    note: "خط هوية زوايا الرسمي — واضح وعصري",
  },
  "ibm-alexandria": {
    label: "IBM Plex Arabic + Alexandria",
    body: '"IBM Plex Sans Arabic", "Cairo", Tahoma, sans-serif',
    display: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
    note: "معماري فاخر للعناوين والنصوص",
  },
  tajawal: {
    label: "Tajawal — تجوال",
    body: '"Tajawal", "Cairo", Tahoma, sans-serif',
    display: '"Tajawal", "Cairo", sans-serif',
    note: "ناعم وسلس للمتاجر الإلكترونية",
  },
  almarai: {
    label: "Almarai — المراعي",
    body: '"Almarai", "Cairo", Tahoma, sans-serif',
    display: '"Almarai", "Cairo", sans-serif',
    note: "رسمي ومتوازن ومريح للقراءة",
  },
  readex: {
    label: "Readex Pro — ريدكس",
    body: '"Readex Pro", "Cairo", Tahoma, sans-serif',
    display: '"Readex Pro", "Cairo", sans-serif',
    note: "هندسي حديث بأرقام واضحة",
  },
};

export const MEDIA_LIBRARY: Array<{ id: string; label: string; url: string }> = [
  { id: "hero-sofa", label: "كنبة زاوية مودرن", url: heroSofa },
  { id: "marble-counter", label: "كاونتر استقبال رخامي", url: marbleCounter },
  { id: "office-desk", label: "مكتب تنفيذي", url: officeDesk },
  { id: "cafe-set", label: "جلسة كافيه", url: cafeSet },
  { id: "restaurant-dining", label: "طاولة مطعم وكراسي", url: restaurantDining },
  { id: "bar-furniture", label: "أثاث بارات", url: barFurniture },
  { id: "school-study", label: "أثاث مدارس وجامعات", url: schoolStudy },
  { id: "kindergarten-set", label: "أثاث روضات وألعاب", url: kindergartenSet },
  { id: "outdoor-set", label: "جلسة خارجية ومظلة", url: outdoorSet },
  { id: "outdoor-umbrella", label: "مظلة خارجية جانبية", url: outdoorUmbrella },
  { id: "lounge-chair", label: "كرسي استرخاء بوكليه", url: loungeChair },
  { id: "coffee-table", label: "طاولة قهوة هندسية", url: coffeeTable },
];

export const OFFICIAL_ZAWAYA_COLORS = {
  burgundy: "#761D33",
  deep: "#390F1B",
  cream: "#FEF5EC",
  honey: "#EF9C1F",
  rose: "#E0A496",
};

export const DEFAULT_STORE: StoreData = {
  settings: {
    name: "زوايا للأثاث",
    englishName: "ZAWAYA FURNITURE",
    tagline: "أثاث جملة، قطاعي",
    subtitle: "أثاث يملأ الزاوية",
    phone: "0573904609",
    whatsapp: "966573904609",
    handle: "@zawayafu",
    website: "https://aboody16.github.io/zawaya-furniture/",
    showroom: "معرضنا في حي الخمرة، جدة",
    installmentNote: "التوصيل والتركيب متوفر · تقسيطك مع تمارا وإمكان",
    fontPreset: "cairo",
    colors: { ...OFFICIAL_ZAWAYA_COLORS },
  },
  banners: [
    {
      id: "b-1",
      badge: "أثاث جملة، قطاعي",
      title: "خلّ الزاوية علينا",
      subtitle:
        "أثاث متكامل للمكاتب والكافيهات والمطاعم والبارات والمدارس والجامعات والروضات والأثاث الخارجي والمنزلي من حي الخمرة بجدة.",
      buttonText: "تصفّح الأقسام",
      target: "all",
      image: heroSofa,
      tone: "burgundy",
    },
    {
      id: "b-2",
      badge: "كتالوجات 2026 PDF",
      title: "كتالوجات زوايا",
      subtitle:
        "استعرض أحدث كتالوجات الكافيهات والمكاتب والأثاث الخارجي والمدرسي والمنزلي مباشرة، بما فيها كتالوج كافيهات زوايا بالأسعار.",
      buttonText: "افتح الكتالوجات",
      target: "catalogs",
      image: cafeSet,
      tone: "deep",
    },
    {
      id: "b-3",
      badge: "التوصيل والتركيب متوفر",
      title: "نوصّل ونركّب",
      subtitle:
        "جلسات خارجية، خيم ومظلات، مواقد خارجية، وكاونترات رخامية مع تقسيط مريح عبر تمارا وإمكان.",
      buttonText: "تصفّح الخارجي",
      target: "cat:outdoor",
      image: outdoorSet,
      tone: "honey",
    },
  ],
  categories: [
    {
      id: "cat-offices",
      slug: "offices",
      name: "الأثاث المكتبي",
      description:
        "كراسي دوارة وثابتة، مكاتب، طاولات اجتماعات، أطقم كنب مكتبي وجلسات انتظار، خزن حديد، دواليب وخزانات ملفات ولوكر، محطات العمل المشتركة، وكاونترات الاستقبال.",
      image: officeDesk,
      iconKey: "offices",
      subcategories: [
        "كراسي دوارة",
        "كراسي ثابتة",
        "مكاتب",
        "طاولات اجتماعات",
        "أطقم كنب مكتبي",
        "جلسات انتظار",
        "خزن حديد",
        "دواليب لوكر",
        "دواليب ملفات",
        "خزانات ملفات",
        "محطات العمل المشتركة",
        "كاونترات",
      ],
      subcategoryHighlights: {
        "خزن حديد": "خزن حديدية ومقاومة للحريق وخزائن أموال وأسلحة وأدراج أمان متعددة الأوزان",
        كاونترات: "يشمل الكاونترات الرخامية وكاونترات الاستقبال الحديثة",
      },
    },
    {
      id: "cat-cafes-restaurants",
      slug: "cafes-restaurants",
      name: "أثاث الكافيهات والمطاعم",
      description:
        "جلسات وكراسي وطاولات كافيهات ومطاعم مع كاونترات ضيافة بأسعار الجملة والقطاعي.",
      image: cafeSet,
      iconKey: "cafes",
      subcategories: [
        "جلسات كافيه",
        "كراسي كافيه",
        "طاولات كافيه",
        "طاولات مطاعم",
        "كراسي مطاعم",
        "كاونترات الكافيهات",
      ],
    },
    {
      id: "cat-bars",
      slug: "bars",
      name: "أثاث البارات",
      description:
        "كراسي بار مرتفعة، طاولات بار رخامية وخشبية، كاونترات بار، وأطقم بار كاملة للمقاهي واللاونج.",
      image: barFurniture,
      iconKey: "bars",
      subcategories: [
        "كراسي بار",
        "طاولات بار",
        "كاونترات بار",
        "أطقم بار كاملة",
      ],
    },
    {
      id: "cat-education",
      slug: "education",
      name: "أثاث المدارس والجامعات والروضات",
      description:
        "قسم موحّد يضم أثاث الجامعات (كراسي محاضرات)، أثاث المدارس (طاولات دراسة وسبورات ومختبرات ومكتبات)، وأثاث الروضات (ألعاب وكراسي وطاولات وغيرها).",
      image: schoolStudy,
      iconKey: "schools",
      subcategories: [
        "أثاث الجامعات",
        "أثاث المدارس",
        "أثاث الروضات",
        "كراسي المحاضرات",
        "سبورات",
        "طاولات الطلاب",
        "الكراسي الدراسية",
        "طاولات المعلمين",
        "أثاث الفصول الدراسية",
        "أثاث المختبرات",
        "أثاث المكتبات",
      ],
      subcategoryHighlights: {
        "أثاث الجامعات": "كراسي محاضرات، مدرجات، وطاولات جامعية عملية",
        "أثاث المدارس": "طاولات دراسة، كراسي دراسية، فصول، مختبرات، ومكتبات",
        "أثاث الروضات": "ألعاب تعليمية، كراسي وطاولات أطفال آمنة، وأرفف تخزين وغيرها",
        سبورات: "سبورات بيضاء مغناطيسية متحركة ومعلّقة للمدارس والمكاتب",
      },
    },
    {
      id: "cat-outdoor",
      slug: "outdoor",
      name: "الأثاث الخارجي",
      description:
        "جلسات خارجية، كراسي وطاولات، خيم ومظلات، مواقد خارجية، مراجيح وأسرة خارجية، وإكسسوارات.",
      image: outdoorSet,
      iconKey: "outdoor",
      subcategories: [
        "جلسات خارجية",
        "كراسي خارجية",
        "طاولات خارجية",
        "خيم ومظلات",
        "مواقد خارجية",
        "مراجيح وأسرة خارجية",
        "إكسسوارات خارجية",
      ],
    },
    {
      id: "cat-homes",
      slug: "homes",
      name: "الأثاث المنزلي",
      description:
        "كنب منزلي، كراسي، سراير وغرف نوم، دواليب وخزائن، سفر طعام وطاولات بلازما وخدمة وقهوة، فازات ولوحات وزرع صناعي، إضاءة ومرايا، وإكسسوارات.",
      image: heroSofa,
      iconKey: "homes",
      subcategories: [
        "كنب منزلي",
        "كراسي",
        "سراير وغرف نوم",
        "دواليب وخزائن منزلية",
        "سفر طعام",
        "طاولات بلازما",
        "طاولات خدمة",
        "طاولات قهوة",
        "أرفف",
        "شمّاعات",
        "فازات وزينة",
        "لوحات جدارية",
        "زرع صناعي ومراكن",
        "إضاءة",
        "مرايا",
        "إكسسوارات منزلية",
      ],
    },
  ],
  catalogs: [
    {
      id: "catlog-cafes-prices",
      title: "كتالوج كافيهات زوايا — بالأسعار",
      category: "cafes-restaurants",
      description:
        "الكتالوج الرسمي المحدّث لجلسات وكراسي وطاولات الكافيهات والمطاعم مع الأسعار التفصيلية.",
      year: "2026",
      sizeLabel: "37.2 MB · PDF",
      hasPrices: true,
      isPublic: true,
      coverImage: cafeSet,
      driveUrl:
        "https://drive.google.com/file/d/1y8qA-Cgtp-dWVWS2Qu7VOyKqctziS1yw/view?usp=drivesdk",
    },
    {
      id: "catlog-cafes-profile",
      title: "بروفايل الكافيهات 2026",
      category: "cafes-restaurants",
      description:
        "ملف شامل لمشاريع الكافيهات واللاونج وأفكار التنسيق والتوريد بالجملة.",
      year: "2026",
      sizeLabel: "71.2 MB · PDF",
      hasPrices: false,
      isPublic: false,
      coverImage: restaurantDining,
      driveUrl:
        "https://drive.google.com/file/d/17n1HAk-MimwxdN_UFGQXaUy9FkenqUtB/view?usp=drivesdk",
    },
    {
      id: "catlog-office-profile",
      title: "بروفايل الأثاث المكتبي — شهر 12 / 2026",
      category: "offices",
      description:
        "تشكيلة المكاتب التنفيذية، الكراسي الدوارة، محطات العمل المشتركة، وكاونترات الاستقبال.",
      year: "2026",
      sizeLabel: "15.9 MB · PDF",
      hasPrices: false,
      isPublic: false,
      coverImage: officeDesk,
      driveUrl:
        "https://drive.google.com/file/d/1Zpdxqvwz0Ii7WlyKCY7ClFDE94-cRCp1/view?usp=drivesdk",
    },
    {
      id: "catlog-office-full",
      title: "كتالوج الأثاث المكتبي الكامل",
      category: "offices",
      description:
        "خزانات ودواليب الملفات، دواليب اللوكر، الخزن، طاولات الاجتماعات، والكاونترات.",
      year: "2026",
      sizeLabel: "22.0 MB · PDF",
      hasPrices: false,
      isPublic: false,
      coverImage: marbleCounter,
      driveUrl:
        "https://drive.google.com/file/d/12STev6_yECyFcrO3V49nOKVYGj7RXhCA/view?usp=drivesdk",
    },
    {
      id: "catlog-outdoor",
      title: "كتالوج الأثاث الخارجي — شهر 12 / 2026",
      category: "outdoor",
      description:
        "جلسات وكراسي وطاولات خارجية، خيم ومظلات، مواقد، ومراجيح وأسرة حدائق.",
      year: "2026",
      sizeLabel: "5.6 MB · PDF",
      hasPrices: false,
      isPublic: false,
      coverImage: outdoorSet,
      driveUrl:
        "https://drive.google.com/file/d/1qw86nFndeemQ631yXIXQbbPoW8eYbixu/view?usp=drivesdk",
    },
    {
      id: "catlog-school",
      title: "بروفايل الأثاث المدرسي والجامعي — شهر 12 / 2026",
      category: "education",
      description:
        "كراسي المحاضرات الجامعية، طاولات الدراسة المدرسية، أثاث الفصول والمختبرات والمكتبات.",
      year: "2026",
      sizeLabel: "38.2 MB · PDF",
      hasPrices: false,
      isPublic: false,
      coverImage: schoolStudy,
      driveUrl:
        "https://drive.google.com/file/d/1WUx3STF0atIvdjeSyh08FsBnxoSVutWV/view?usp=drivesdk",
    },
    {
      id: "catlog-home-acc",
      title: "كتالوج أثاث وإكسسوارات 2026",
      category: "homes",
      description:
        "الكنب المنزلي، طاولات القهوة والخدمة، الأرفف، الشمّاعات، والإكسسوارات المنزلية.",
      year: "2026",
      sizeLabel: "49.3 MB · PDF",
      hasPrices: false,
      isPublic: false,
      coverImage: heroSofa,
      driveUrl:
        "https://drive.google.com/file/d/1mMUCgkbz-FEs8n0FwNW8j-G-lHCSUgnY/view?usp=drivesdk",
    },
  ],
  products: [
    {
      id: "concent-8860-blue",
      model: "8860",
      title: "كراسي مطاعم قماش — أزرق",
      subtitle: "قماش مربع التنجيد · قاعدة حديد سوداء",
      description: "كرسي مطاعم قماش من منتجات كونسنت، متوفر بثلاثة ألوان.",
      category: "cafes-restaurants",
      subcategory: "كراسي مطاعم",
      price: 113,
      dimensions: "تواصل لمعرفة المقاس",
      material: "قماش + حديد",
      colors: ["أزرق", "رمادي غامق", "بني"],
      image: "https://drive.google.com/thumbnail?id=1dQ3ZGleZghG3EZ-vvMFHDwHBc8CVRL1M&sz=w1000",
      tags: ["latest"],
      inStock: true,
      leadTime: "التوصيل والتركيب متوفر",
    },
    {
      id: "concent-8860-dark-grey",
      model: "8860",
      title: "كراسي مطاعم قماش — رمادي غامق",
      subtitle: "قماش مربع التنجيد · قاعدة حديد سوداء",
      description: "كرسي مطاعم قماش من منتجات كونسنت، متوفر بثلاثة ألوان.",
      category: "cafes-restaurants",
      subcategory: "كراسي مطاعم",
      price: 113,
      dimensions: "تواصل لمعرفة المقاس",
      material: "قماش + حديد",
      colors: ["رمادي غامق", "أزرق", "بني"],
      image: "https://drive.google.com/thumbnail?id=1wfhp_UUchpGE42RNjnzBAP8Obyhpqzkt&sz=w1000",
      tags: ["latest"],
      inStock: true,
      leadTime: "التوصيل والتركيب متوفر",
    },
    {
      id: "concent-8861-black",
      model: "8861",
      title: "كراسي مطاعم جلد — أسود",
      subtitle: "جلد بخياطة عمودية · أرجل حديد مربعة",
      description: "كرسي مطاعم جلد من منتجات كونسنت، متوفر بلونين.",
      category: "cafes-restaurants",
      subcategory: "كراسي مطاعم",
      price: 144,
      dimensions: "تواصل لمعرفة المقاس",
      material: "جلد + حديد",
      colors: ["أسود", "رمادي"],
      image: "https://drive.google.com/thumbnail?id=1Lr6Zye1cncPlHY5ag4p4vG2t9xrisc7K&sz=w1000",
      tags: ["latest"],
      inStock: true,
      leadTime: "التوصيل والتركيب متوفر",
    },
    {
      id: "concent-8861-grey",
      model: "8861",
      title: "كراسي مطاعم جلد — رمادي",
      subtitle: "جلد بخياطة عمودية · أرجل حديد مربعة",
      description: "كرسي مطاعم جلد من منتجات كونسنت، متوفر بلونين.",
      category: "cafes-restaurants",
      subcategory: "كراسي مطاعم",
      price: 144,
      dimensions: "تواصل لمعرفة المقاس",
      material: "جلد + حديد",
      colors: ["رمادي", "أسود"],
      image: "https://drive.google.com/thumbnail?id=1brJ11XS1Ouuv2gdxT-XsWQa0T60AAZcp&sz=w1000",
      tags: ["latest"],
      inStock: true,
      leadTime: "التوصيل والتركيب متوفر",
    },
    {
      id: "concent-8862-cream",
      model: "8862",
      title: "كراسي كوفي قماش — كريمي",
      subtitle: "قماش معينات بمساند ذراع · قاعدة حديد سوداء",
      description: "كرسي كوفي قماش من منتجات كونسنت.",
      category: "cafes-restaurants",
      subcategory: "كراسي كافيه",
      price: 176,
      dimensions: "تواصل لمعرفة المقاس",
      material: "قماش + حديد",
      colors: ["كريمي"],
      image: "https://drive.google.com/thumbnail?id=1OGDayxK196pWgrXaiLVv9njL4KdQ6zOq&sz=w1000",
      tags: ["latest"],
      inStock: true,
      leadTime: "التوصيل والتركيب متوفر",
    },
    ...CONCENTSA_PRODUCTS,
  ],
  reviews: [
    {
      id: "r-1",
      name: "أبو فيصل الحربي",
      city: "جدة — حي الشاطئ",
      role: "صاحب كافيه",
      rating: 5,
      comment:
        "جهّزنا كامل الكافيه بأسعار الجملة من معرض الخمرة. الخامات ممتازة والتركيب تم في نفس الموعد المتفق عليه بدون أي تأخير.",
      date: "منذ أسبوع",
    },
    {
      id: "r-2",
      name: "نورة الغامدي",
      city: "جدة — حي أبحر",
      role: "عميلة تجزئة",
      rating: 5,
      comment:
        "أخذت كنبة الزاوية وطاولة القهوة بالتقسيط عبر تمارا. النتيجة مطابقة للصور والفريق نظّف المكان بعد التركيب.",
      date: "منذ أسبوعين",
    },
    {
      id: "r-3",
      name: "م. طارق الشهري",
      city: "جدة — حي الروضة",
      role: "مدير مكتب هندسي",
      rating: 5,
      comment:
        "طلبنا كاونتر الاستقبال الرخامي والمكاتب — جودتها عالية جداً وتشطيب الزوايا فعلاً يعكس اسم العلامة.",
      date: "منذ شهر",
    },
  ],
  zones: [
    {
      id: "z-south",
      name: "جنوب جدة (الخمرة، الأجاويد، الأمير فواز)",
      fee: 75,
      eta: "نفس اليوم أو خلال 24 ساعة",
    },
    {
      id: "z-center",
      name: "وسط جدة (الروضة، الفيصلية، الحمراء)",
      fee: 120,
      eta: "خلال 24–48 ساعة",
    },
    {
      id: "z-north",
      name: "شمال جدة (الشاطئ، المحمدية، أبحر)",
      fee: 150,
      eta: "خلال 48 ساعة",
    },
    {
      id: "z-east",
      name: "شرق جدة (الحمدانية، السامر، الصفا)",
      fee: 135,
      eta: "خلال 24–48 ساعة",
    },
    {
      id: "z-pickup",
      name: "استلام من المعرض — حي الخمرة، جدة",
      fee: 0,
      eta: "جاهز خلال 3 ساعات",
    },
    {
      id: "z-ksa",
      name: "شحن لباقي مدن المملكة (اتفاق واتساب)",
      fee: 280,
      eta: "3–5 أيام عمل",
    },
  ],
  orders: [
    {
      id: "ZAW-1042",
      phone: "0573904609",
      customerName: "عميل تجريبي — معرض زوايا",
      zoneName: "وسط جدة (الروضة، الفيصلية، الحمراء)",
      deliveryFee: 120,
      items: [
        {
          productId: "p-counter-marble",
          title: "كاونتر استقبال رخامي خط الزاوية",
          color: "كريمي رخامي / بلوط",
          qty: 1,
          unitPrice: 6900,
          isWholesale: false,
        },
        {
          productId: "p-8",
          title: "طاولة قهوة زاوية 30° خشب بلوط",
          color: "بلوط عسلي",
          qty: 1,
          unitPrice: 950,
          isWholesale: false,
        },
      ],
      total: 7970,
      status: "shipping",
      createdAt: "2026-12-26",
      notes: "توصيل مع تركيب في الدور الأول",
    },
  ],
};
