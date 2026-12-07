// All public copy lives here. Facts come only from the client brief; nothing is invented.
export const SITE = process.env.SITE_URL || "https://gandhi-construction.vercel.app";
export const BIZ = {
  name: "Gandhi Construction & Centering Works", short: "Gandhi Construction", person: "Mr. Gandhi",
  phone: "+91 72948 74225", tel: "+917294874225", wa: "https://wa.me/917294874225",
  tagline: "Four Decades of Legacy. A New Generation of Excellence.",
  area: "Hyderabad, Telangana and surrounding regions",
};
export const waLink = (msg) => `${BIZ.wa}?text=${encodeURIComponent(msg)}`;

export const SERVICES = [
  { slug: "centering-shuttering", no: "01", icon: "props", title: "Centering & Shuttering Works",
    seo: "Centering & Shuttering Contractors in Hyderabad", kw: "centering contractors in Hyderabad, shuttering contractors Hyderabad, slab centering contractors Hyderabad",
    short: "Slab, beam, column, staircase and foundation shuttering in steel and plywood for residential and commercial buildings.",
    intro: "Centering and shuttering is where a structure takes its shape. We set out, erect, align and strike temporary formwork for slabs, beams, columns, staircases and foundations so the concrete is cast true to the approved drawings.",
    items: ["Residential building centering", "Commercial building centering", "Slab centering", "Beam shuttering", "Column shuttering", "Staircase shuttering", "Foundation shuttering", "Conventional formwork", "Steel and plywood shuttering"], img: "slab-formwork" },
  { slug: "rcc-slab-works", no: "02", icon: "slab", title: "RCC Slab Works",
    seo: "RCC Slab Contractors in Hyderabad", kw: "RCC slab contractors, roof slab contractors Hyderabad, slab casting Hyderabad",
    short: "Roof and floor slabs, beams and columns, reinforced cement concrete and slab casting coordination.",
    intro: "From formwork to the final pour, RCC slab work needs every trade to be ready at the same moment. We plan and execute roof and floor slabs, beam and column work and structural concrete, and coordinate the casting day on site.",
    items: ["Roof slab execution", "Floor slab execution", "Reinforced cement concrete works", "Beam and column execution", "Slab casting coordination", "Structural concrete works"], img: "rebar-formwork" },
  { slug: "civil-construction", no: "03", icon: "building", title: "Civil Construction Contracting",
    seo: "Civil Construction Contractors in Hyderabad", kw: "civil construction contractors Hyderabad, building construction contractors, residential construction contractors, commercial construction contractors",
    short: "Independent houses, villas, apartments and commercial buildings — foundation-to-structure execution.",
    intro: "For owners and developers who want one accountable team for the structure, we take up civil construction contracting from foundation to structure for houses, villas, apartments and commercial buildings.",
    items: ["Residential building construction", "Apartment construction", "Independent house construction", "Villa construction", "Commercial building construction", "Structural construction contracting", "Foundation-to-structure execution"], img: "rcc-frame" },
  { slug: "labour-contracting", no: "04", icon: "crew", title: "Labour Contracting",
    seo: "Construction Labour Contractors in Hyderabad", kw: "construction labour contractors, centering labour Hyderabad, skilled construction workforce Hyderabad",
    short: "Centering carpenters, steel reinforcement workers, concrete workers and on-site supervision.",
    intro: "A dependable crew is the difference between a schedule on paper and a slab on site. We provide and coordinate skilled construction workforce with site supervision for builders and contractors.",
    items: ["Skilled construction workforce", "Centering carpenters", "Steel reinforcement workers", "Concrete workers", "Construction labour coordination", "Site execution supervision"], img: "rebar-mesh" },
  { slug: "material-labour-contracts", no: "05", icon: "contract", title: "Material & Labour Contracts",
    seo: "Labour & Material Construction Contracts in Hyderabad", kw: "labour and material contract Hyderabad, square feet construction contract Hyderabad, item rate contract",
    short: "Labour-only, labour-and-material, square-foot, item-rate and project-based contracts.",
    intro: "Every project is funded and managed differently, so we offer flexible contracting models and explain each quotation line by line before work begins.",
    items: ["Labour-only contracts", "Labour and material contracts", "Square-foot-based contracts", "Item-rate contracts", "Project-based contracts", "Custom construction packages"], img: "red-wall-forms" },
  { slug: "construction-support", no: "06", icon: "plan", title: "Construction Support Services",
    seo: "Construction Planning & Estimation Support in Hyderabad", kw: "site inspection Hyderabad, construction estimation Hyderabad, construction planning",
    short: "Site inspection, work and material estimation, construction and workforce planning, progress coordination.",
    intro: "Good execution starts before the first prop goes up. We inspect sites, estimate work and materials, plan the workforce and coordinate progress so owners and engineers always know where the job stands.",
    items: ["Site inspection", "Work estimation", "Construction planning", "Material requirement estimation", "Workforce planning", "Project progress coordination"], img: "shoring-props" },
];
export const INDUSTRIES = ["Builders and developers", "Civil engineers", "Architects", "Structural consultants", "Independent house owners", "Real estate companies", "Apartment developers", "Commercial property owners", "Infrastructure contractors", "Industrial construction companies"];
export const WHY = ["Four decades of family industry experience", "Second-generation leadership", "Technical understanding and practical experience", "Skilled construction workforce", "Flexible contracting models", "Transparent quotations", "Quality-focused workmanship", "Professional site coordination", "Commitment to agreed project timelines", "Long-term builder relationships"];
export const PROCESS = [
  ["Receive Project Enquiry", "Share your project through the quotation form, a call or WhatsApp."],
  ["Site Visit & Requirement Understanding", "We visit the site to understand access, levels, scope and timelines."],
  ["Review Drawings & Scope of Work", "Approved structural and architectural drawings are reviewed with you."],
  ["Estimation & Quotation", "A clear, itemised estimate for labour, material or both."],
  ["Contract Finalisation", "Scope, rates and timelines are agreed before work begins."],
  ["Workforce & Material Planning", "The right crew and material are scheduled for each stage."],
  ["Site Execution & Progress Monitoring", "Work is executed and progress is shared at every milestone."],
  ["Inspection & Work Handover", "Joint inspection and handover of the completed work."],
];
export const PROJECT_CATS = [["all", "All projects"], ["completed", "Completed"], ["ongoing", "Ongoing"], ["residential", "Residential buildings"], ["commercial", "Commercial buildings"], ["centering", "Centering works"], ["slab", "Slab works"], ["structural", "Structural works"]];
export const CUSTOMER_CATS = ["Builder / Developer", "Civil engineer", "Architect", "Structural consultant", "Independent house owner", "Real estate company", "Apartment developer", "Commercial property owner", "Infrastructure contractor", "Industrial construction company", "Other"];
export const CONSTRUCTION_TYPES = ["Independent house", "Villa", "Apartment", "Commercial building", "Industrial building", "Institutional building", "Other"];
export const CONTRACT_TYPES = ["Labour-only contract", "Labour and material contract", "Square-foot-based contract", "Item-rate contract", "Project-based contract", "Not sure yet — please advise"];
export const ROLES = [
  ["Centering carpenters", "Slab, beam, column and staircase centering and shuttering."],
  ["Steel reinforcement workers", "Bar bending, cutting, tying and fixing reinforcement."],
  ["Masons", "Masonry, block work and allied civil works."],
  ["Construction supervisors", "Site coordination, quality checks and daily reporting."],
  ["Civil engineers", "Site engineering, measurements and progress coordination."],
  ["Skilled labour", "Concrete, shuttering support and general skilled work."],
  ["Labour contractors", "Teams available for regular centering and civil work."],
];
