export type FontPresetId =
  | "ibm-alexandria"
  | "tajawal"
  | "almarai"
  | "readex"
  | "cairo";

export interface BrandColors {
  burgundy: string;   // عنابي زوايا
  deep: string;       // عنابي داكن
  cream: string;      // كريمي
  honey: string;      // عسلي
  rose: string;       // وردي رملي
}

export interface StoreSettings {
  name: string;
  englishName: string;
  tagline: string;
  subtitle: string;
  phone: string;
  whatsapp: string;
  handle: string;
  website: string;
  showroom: string;
  installmentNote: string;
  fontPreset: FontPresetId;
  colors: BrandColors;
}

export interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  buttonText: string;
  target: string; // e.g. "all" | "offers" | "cat:homes" | "catalogs"
  image: string;
  tone: "burgundy" | "honey" | "deep";
}

export interface SubcategoryNote {
  name: string;
  highlights?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  iconKey: "offices" | "homes" | "cafes" | "bars" | "schools" | "outdoor";
  subcategories: string[];
  subcategoryHighlights?: Record<string, string>;
}

export interface CatalogItem {
  id: string;
  title: string;
  category: string; // main category slug or "general"
  description: string;
  year: string;
  sizeLabel: string;
  hasPrices: boolean;
  isPublic: boolean;
  coverImage: string;
  driveUrl: string;
}

export interface Product {
  id: string;
  model?: string;
  title: string;
  subtitle: string;
  description: string;
  category: string; // main category slug
  subcategory: string; // exact subcategory name
  price: number;
  oldPrice?: number;
  wholesalePrice?: number;
  wholesaleMinQty?: number;
  dimensions: string;
  material: string;
  colors: string[];
  image: string;
  sourceUrl?: string;
  tags: Array<"best" | "offer" | "latest" | "featured">;
  inStock: boolean;
  leadTime: string;
}

export interface Review {
  id: string;
  name: string;
  city: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  eta: string;
}

export interface OrderItem {
  productId: string;
  model?: string;
  title: string;
  color: string;
  qty: number;
  unitPrice: number;
  isWholesale: boolean;
}

export interface Order {
  id: string;
  phone: string;
  customerName: string;
  zoneName: string;
  deliveryFee: number;
  items: OrderItem[];
  total: number;
  status: "confirmed" | "preparing" | "shipping" | "delivered";
  createdAt: string;
  notes?: string;
}

export interface StoreData {
  settings: StoreSettings;
  banners: BannerSlide[];
  categories: Category[];
  catalogs: CatalogItem[];
  products: Product[];
  reviews: Review[];
  zones: DeliveryZone[];
  orders: Order[];
}
