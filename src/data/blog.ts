import heroKigaliImg from '@/assets/images/hero_kigali_land_1796123951802.jpg';
import heroVillaImg from '@/assets/images/hero_modern_villa_1796123952083.jpg';
import heroCommercialImg from '@/assets/images/hero_commercial_hub_1796123951830.jpg';
import surveyedParcelImg from '@/assets/images/rwandan_surveyed_parcel_1796123953685.jpg';
import journalBannerImg from '@/assets/blog.jpg';
import kigaliHeroImg from '@/assets/hero.png';

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  date: string;
  imageUrl: string;
  readTime?: string;
  author?: {
    name: string;
    role: string;
    avatar: string;
  };
  featured?: boolean;
}

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    title: '5 Crucial Verification Steps Before Buying Land in Rwanda',
    excerpt: 'From title deed verification via Irembo and RLMUA to Kigali Master Plan zoning checks, here is what every buyer must review before signing.',
    content: [
      'Before committing a deposit on any land parcel in Rwanda, always verify the Unique Parcel Identifier (UPI) directly with official National Land Authority (NLA) records. Confirm that the seller’s national ID or company registration matches the registered title holder.',
      'Second, inspect the land-use zoning designation (Residential R1/R2, Commercial C1/C2, Agricultural, or Mixed-Use) against the Kigali Master Plan 2050 or relevant district physical plan so your intended project aligns with permitted building density and setbacks.',
      'Third, conduct a physical boundary inspection on site with neighboring plot owners or a licensed surveyor, verify road frontage and utility corridors, and confirm there are no caveats, mortgages, or family co-ownership encumbrances attached to the title.',
    ],
    category: 'Buying Guide',
    date: 'June 18, 2026',
    readTime: '5 min read',
    imageUrl: surveyedParcelImg,
    featured: true,
    author: {
      name: 'Eric Nkurunziza',
      role: 'Land Documentation Specialist',
      avatar: '/assets/images/Person1.jpg',
    },
  },
  {
    id: '2',
    title: 'Kigali Land & Urban Growth Corridors: Key Neighborhood Insights',
    excerpt: 'An overview of residential and mixed-use demand across Nyarutarama, Remera, Kicukiro, Kanombe, and Gacuriro.',
    content: [
      'Infrastructure upgrades across Gasabo, Kicukiro, and Nyarugenge continue to shape parcel liquidity and residential development demand. Proximity to paved feeder roads, reliable water lines, and transit hubs remains the strongest driver of long-term plot value.',
      'Buyers increasingly compare price-per-square-meter alongside infrastructure readiness—evaluating whether road access, electricity lines, and drainage are already connected versus requiring upfront site preparation.',
    ],
    category: 'Market Insights',
    date: 'June 10, 2026',
    readTime: '6 min read',
    imageUrl: heroKigaliImg,
    featured: false,
    author: {
      name: 'Marie Claire Uwineza',
      role: 'Market Research Lead',
      avatar: '/assets/images/Person2.jpg',
    },
  },
  {
    id: '3',
    title: 'Preparing Clear Documentation & Photos to Sell Land Faster',
    excerpt: 'Accurate boundary photography, road access context, and complete UPI records help serious local and diaspora buyers move quickly.',
    content: [
      'Listings accompanied by clear corner-marker photographs, wide-angle terrain views, and transparent road frontage details attract significantly higher buyer trust.',
      'Uploading readable cadastral extracts and clearly stating tenure type (Freehold or Emphyteutic Lease) reduces back-and-forth questions and accelerates site visit bookings.',
    ],
    category: 'Selling Tips',
    date: 'May 28, 2026',
    readTime: '4 min read',
    imageUrl: heroVillaImg,
    featured: false,
    author: {
      name: 'David Kayitare',
      role: 'Property Advisory',
      avatar: '/assets/images/Person3.jpg',
    },
  },
  {
    id: '4',
    title: 'Commercial & Mixed-Use Plot Selection Along Kigali Corridors',
    excerpt: 'Key factors commercial developers check before acquiring mixed-use parcels in high-growth business zones.',
    content: [
      'Commercial land buyers prioritize arterial road visibility, minimum plot frontage, floor-area-ratio allowances, and municipal utility capacity.',
      'Reviewing surrounding commercial zoning ensures long-term compatibility for retail plazas, hospitality developments, and multi-unit office complexes.',
    ],
    category: 'Property Investment',
    date: 'May 15, 2026',
    readTime: '6 min read',
    imageUrl: heroCommercialImg,
    featured: false,
    author: {
      name: 'Alain Nshuti',
      role: 'Commercial Land Advisor',
      avatar: '/assets/images/Person4.jpg',
    },
  },
  {
    id: '5',
    title: 'Understanding Kigali City Master Plan 2050 Zoning Rules',
    excerpt: 'How building density guidelines, green buffer zones, and residential zoning classifications impact current and future landowners.',
    content: [
      'Kigali’s Master Plan organizes parcels into clear zoning tiers governing height limits, plot coverage ratios, and environmental slope protections.',
      'Checking zoning before purchase protects buyers from costly redesigns and helps estimate realistic construction budgets early.',
    ],
    category: 'Legal & Permits',
    date: 'April 30, 2026',
    readTime: '7 min read',
    imageUrl: journalBannerImg,
    featured: false,
    author: {
      name: 'Eric Nkurunziza',
      role: 'Land Documentation Specialist',
      avatar: '/assets/images/Person1.jpg',
    },
  },
  {
    id: '6',
    title: 'Site Planning & Hillside Architecture Across Rwandan Terrains',
    excerpt: 'Terraced foundations, rainwater harvesting, and hillside orientation strategies for sustainable residential builds.',
    content: [
      'Building on Rwanda’s scenic hills rewards thoughtful site orientation—maximizing natural cross-ventilation, solar exposure, and panoramic views while managing stormwater runoff effectively.',
    ],
    category: 'Architecture & Design',
    date: 'April 14, 2026',
    readTime: '5 min read',
    imageUrl: kigaliHeroImg,
    featured: false,
    author: {
      name: 'Marie Claire Uwineza',
      role: 'Market Research Lead',
      avatar: '/assets/images/Person2.jpg',
    },
  },
];
