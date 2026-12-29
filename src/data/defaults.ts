import type { BlogPost, ClosedMandate, SiteSettings, Testimonial } from '../types';

export const DEFAULT_SETTINGS: SiteSettings = {
  businessName: 'Bhavin Real Estate',
  tagline: 'South Mumbai Rentals',
  phone: '+91 91378 48224',
  whatsapp: '919137848224',
  email: 'hello@bhavinrealestate.in',
  domain: 'https://bhavinrealestate.in',
  reraId: 'A011172502345',
  address: 'Lodha NCP (Wadala), Worli, Prabhadevi, Lower Parel, Colaba, Mumbai',
  heroTitle: 'Quiet luxury rentals across South Mumbai.',
  heroDesc:
    'Verified residences and private advisory across Worli, Colaba, Prabhadevi, Mahalaxmi, and Lower Parel.',
  heroFeaturedId: '147',
  advisoryMonthlyRange: '₹1L–₹27L+',
  founderQuote:
    'Every lease in South Mumbai should feel unhurried, vetted, and quietly handled from the first viewing to handover.',
};

export const INITIAL_CLOSED_MANDATES: ClosedMandate[] = [
  {
    id: 'cm-1',
    enclave: 'Worli Sea Face',
    config: '4 BHK · Sea View',
    rent: '₹11.5L / mo',
    outcome: 'Leased in 11 days',
  },
  {
    id: 'cm-2',
    enclave: 'Mahalaxmi',
    config: '3 BHK · Racecourse',
    rent: '₹3.2L / mo',
    outcome: 'Corporate tenant placed',
  },
  {
    id: 'cm-3',
    enclave: 'Prabhadevi',
    config: '4.5 BHK · Duplex',
    rent: '₹6.0L / mo',
    outcome: 'Off-market closure',
  },
  {
    id: 'cm-4',
    enclave: 'Byculla East',
    config: '2 BHK · High Floor',
    rent: '₹1.35L / mo',
    outcome: 'Leased in 9 days',
  },
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    quote:
      'Bhavin filtered out the noise and showed us four genuinely exceptional Worli apartments in a single afternoon. Clean negotiation, clear paperwork, zero wasted visits.',
    author: 'Corporate Tenant',
    role: 'Worli Sea Face Residence',
  },
  {
    id: 't-2',
    quote:
      'Finding a high-floor racecourse home from overseas felt daunting until we spoke with Bhavin. Video walkthroughs were honest and handover took less than two weeks.',
    author: 'Returning NRI Family',
    role: 'Mahalaxmi Residence',
  },
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'guide-to-renting-luxury-apartments-south-mumbai',
    title: 'The Ultimate Guide to Renting Luxury Apartments in South Mumbai',
    slug: 'guide-to-renting-luxury-apartments-south-mumbai',
    excerpt:
      'Navigating the high-end rental market in Worli, Lower Parel, and Marine Drive requires local expertise, inventory verification, and seamless agreement handling.',
    coverImage: '',
    date: '2026-07-20',
    author: 'Bhavin Thakkar',
    authorRole: 'Hyperlocal Luxury Real Estate Broker',
    category: 'Market Insights',
    readTime: '5 min read',
    metaTitle: 'Guide to Renting Luxury Apartments in South Mumbai | Bhavin Real Estate',
    metaDescription:
      "Discover expert tips for renting luxury residences in South Mumbai's top neighborhoods—from Worli and Marine Drive to Bandra.",
    published: true,
    content: `<p>Renting a high-end home in South Mumbai is more than just finding a property—it is about securing a residence that matches your lifestyle, status, and long-term comfort. From sea-facing apartments along Marine Drive and Worli to modern high-rises in Lower Parel and Prabhadevi, South Mumbai offers some of India's most prestigious rental addresses.</p>

<h2>1. Understand Hyperlocal Pricing Dynamics</h2>
<p>Rental rates across South & Central Mumbai vary significantly by tower, floor rise, sea view orientation, and society amenities. For instance, high-floor sea-facing apartments in luxury developments command a premium compared to city-facing units.</p>

<h2>2. Prioritize Verified Listings</h2>
<p>In the luxury segment, working with a RERA-registered broker ensures transparent pricing, verified legal ownership documentation, and hassle-free lease registration. Avoid dealing with unverified listings to prevent last-minute landlord disputes.</p>

<h2>3. Corporate Leases & Lock-in Clauses</h2>
<p>Most luxury rentals in South Mumbai follow standard 11 to 36-month lease agreements with standard lock-in periods (typically 12 months). Ensuring corporate lease compliance and clear maintenance responsibility breakdowns is key.</p>

<h2>Conclusion</h2>
<p>Whether you are looking for a 2 BHK or an expansive penthouse across Colaba to Bandra, having a dedicated advisory partner saves time and grants access to off-market inventory. Reach out to Bhavin Real Estate to schedule a consultation for a curated shortlist.</p>`,
  },
  {
    id: 'top-luxury-residential-towers-worli-lower-parel',
    title: 'Top Luxury Residential Towers in Worli & Lower Parel for 2026',
    slug: 'top-luxury-residential-towers-worli-lower-parel',
    excerpt:
      'An overview of premier residential skyscrapers offering world-class amenities, private decks, and panoramic Arabian Sea views.',
    coverImage: '',
    date: '2026-07-10',
    author: 'Bhavin Thakkar',
    authorRole: 'Hyperlocal Luxury Real Estate Broker',
    category: 'Property Spotlight',
    readTime: '4 min read',
    metaTitle: 'Top Luxury Residential Towers in Worli & Lower Parel | Bhavin Real Estate',
    metaDescription:
      'Explore the most sought-after luxury towers in Worli and Lower Parel offering premium rental homes and sea views.',
    published: true,
    content: `<p>Worli and Lower Parel continue to dominate as the central luxury residential hubs of Mumbai, seamlessly connecting South Mumbai to the Western Suburbs while hosting top-tier commercial hubs.</p>

<h2>Why High-Net-Worth Individuals Choose Worli</h2>
<p>With direct proximity to the Coastal Road, Bandra-Worli Sea Link, and luxury shopping centers like Palladium, Worli offers an unmatched urban lifestyle. Developments here feature sprawling floor plans, Olympic-sized swimming pools, private concierge services, and multi-tier security.</p>

<h2>Key Features to Look For</h2>
<ul>
<li>Unobstructed Arabian Sea & Racecourse views</li>
<li>EV charging infrastructure and multi-level parking</li>
<li>Exclusive resident clubhouses, spa, and fine dining spaces</li>
</ul>

<p>Looking for verified inventory in these towers? Contact Bhavin Real Estate directly for landlord-verified availability and scheduled viewings.</p>`,
  },
  {
    id: 'south-mumbai-rental-market-trends-2026',
    title: 'South & Central Mumbai Rental Market Trends: What Tenants Need to Know',
    slug: 'south-mumbai-rental-market-trends-2026',
    excerpt:
      'Demand for spacious 3 BHK and 4 BHK rental residences across Bandra, Worli, and Cuffe Parade continues to rise sharply.',
    coverImage: '',
    date: '2026-06-28',
    author: 'Bhavin Thakkar',
    authorRole: 'Hyperlocal Luxury Real Estate Broker',
    category: 'Market Trends',
    readTime: '6 min read',
    metaTitle: 'South Mumbai Rental Market Trends 2026 | Bhavin Real Estate',
    metaDescription:
      'Latest rental market insights and pricing trends for luxury homes from Colaba to Bandra.',
    published: true,
    content: `<p>As infrastructure projects like the Mumbai Coastal Road transform connectivity across the city, rental preferences in South and Central Mumbai are evolving rapidly.</p>

<h2>1. Shift Towards Fully Furnished Luxury Units</h2>
<p>Corporate executives and expats moving to Mumbai increasingly prefer turn-key, designer-furnished residences. Landlords offering bespoke interiors command faster lease agreements and lower vacancy rates.</p>

<h2>2. Expansion Beyond Core South Mumbai</h2>
<p>While heritage micro-markets like Colaba, Marine Drive, and Churchgate remain highly desirable, modern developments from Byculla and Parel up to Bandra are seeing strong demand for large-format 3 & 4 BHK apartments.</p>`,
  },
  {
    id: 'expat-nri-leasing-guide-south-mumbai',
    title: 'Expat & Returning NRI Guide to Corporate Leasing in South Mumbai',
    slug: 'expat-nri-leasing-guide-south-mumbai',
    excerpt:
      'Everything relocating executives and overseas families need to know about Leave & License registration, security deposits, schools, and Coastal Road commutes.',
    coverImage: '',
    date: '2026-08-04',
    author: 'Bhavin Thakkar',
    authorRole: 'Hyperlocal Luxury Real Estate Broker',
    category: 'Expat & NRI Guide',
    readTime: '6 min read',
    metaTitle: 'Expat & NRI Guide to Leasing in South Mumbai | Bhavin Real Estate',
    metaDescription:
      'Practical guide for expats and NRIs renting luxury apartments in Worli, Mahalaxmi, Prabhadevi, and Colaba.',
    published: true,
    content: `<p>Relocating to South Mumbai from Singapore, London, Dubai, or New York involves more than picking a sea-facing tower. Understanding standard Leave & License structures, deposit norms, and school-commute trade-offs ensures a calm handover.</p>

<h2>1. Standard Leave & License & Deposit Norms</h2>
<p>Most luxury leases in South Mumbai run 11 to 36 months with a 12-month lock-in. Refundable security deposits typically range between 3 and 6 months of rent depending on furnishing grade and corporate lease guarantees. Agreements are e-registered under Maharashtra Leave & License stamp duty rules (0.25% of total license value plus registration fee).</p>

<h2>2. Choosing by Commute & International Schools</h2>
<p>Families targeting Cathedral & John Connon, Hill Spring, Podar International, or Bombay Scottish often prioritize Worli, Mahalaxmi, Prabhadevi, and Colaba—now connected tightly via the Mumbai Coastal Road and Bandra-Worli Sea Link to BKC and Nariman Point.</p>

<h2>3. Turn-Key Handover & Compliance</h2>
<p>For overseas arrivals, we conduct unedited video walkthroughs, coordinate landlord KYC and society NOC approvals, and structure company-lease invoicing with GST documentation so move-in takes under two weeks.</p>`,
  },
];
