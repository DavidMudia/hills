export const images = {
  hero: "/images/hero.webp",
  overview: "/images/overview.webp",
  pipes: "/images/pipes.webp",
  fittings: "/images/fittings.webp",
  valves: "/images/valves.webp",
  lubricants: "/images/lubricants.webp",
  sectors: "/images/sectors.webp",
  support: "/images/support.webp",
};

export const navLinks = [
  { id: "about", label: "About" },
  { id: "products", label: "Products" },
  { id: "support", label: "Services" },
  { id: "process", label: "Process" },
  { id: "sectors", label: "Industries" },
  { id: "contact", label: "Contact" },
];

export const divisions = [
  {
    code: "A",
    title: "Engineering Procurement",
    text: "Steel pipes, fittings, flanges, valves and related engineering and project materials.",
  },
  {
    code: "B",
    title: "Lubricants & Industrial Oils",
    text: "Hydraulic, gear and engine oils, greases and associated lubrication products.",
  },
  {
    code: "C",
    title: "Industrial Supply & Project Support",
    text: "Specification-led sourcing across industrial, construction, energy and infrastructure needs, including heavy-equipment spare parts and transformers.",
  },
];

export const products = [
  {
    key: "Pipes",
    label: "PIPES",
    title: "Steel Pipes & Piping Materials",
    text: "Industrial piping materials and procurement.",
    items: ["Carbon & alloy steel pipe", "Seamless & welded", "Project piping packages"],
    image: images.pipes,
  },
  {
    key: "Fittings",
    label: "FITTINGS",
    title: "Fittings & Flanges",
    text: "Connections, fittings and related components.",
    items: ["Elbows, tees & reducers", "Flanges & couplings", "Gaskets & fasteners"],
    image: images.fittings,
  },
  {
    key: "Valves",
    label: "VALVES",
    title: "Industrial Valves",
    text: "Industrial flow control equipment.",
    items: ["Gate & globe valves", "Ball valves", "Check valves"],
    image: images.valves,
  },
  {
    key: "Lubricants",
    label: "LUBRICANTS",
    title: "Lubricants & Industrial Oils",
    text: "Industrial oils, greases and lubrication products.",
    items: ["Hydraulic & gear oils", "Engine oils", "Greases & lubrication products"],
    image: images.lubricants,
  },
];

export const services = [
  {
    title: "Heavy-equipment spare parts sourcing",
    text: "Sourcing replacement parts for construction, industrial and other heavy equipment, matched to make, model and part references.",
  },
  {
    title: "Transformer supply",
    text: "Procurement of transformers to specified capacity, voltage, phase and installation requirements.",
  },
  {
    title: "Sourcing of specified materials",
    text: "We locate materials to your drawings, datasheets and standards.",
  },
  {
    title: "Product identification & specification support",
    text: "Help matching sizes, grades, ratings and equivalents to the requirement.",
  },
  {
    title: "Enquiries & quotations",
    text: "Clear quotations built on confirmed requirements.",
  },
  {
    title: "Bulk supply coordination",
    text: "Consolidating large and multi-item orders into one point of contact.",
  },
  {
    title: "Delivery & project supply coordination",
    text: "Arranging delivery against project schedules and site needs.",
  },
];

export const enquiryChecklist = [
  ["Product & type", "e.g. gate valve, hydraulic oil, equipment spare part, transformer"],
  ["Size / grade / rating", "Pipe size, material grade, equipment make/model, part number, transformer rating"],
  ["Standard / specification", "Applicable standards, datasheets, equipment details or project spec"],
  ["Quantity & unit", "Pieces, metres, tonnes, drums or litres"],
  ["Delivery location & date", "Site or port, and required-by date"],
  ["Documents required", "Datasheets, material test certificates, drawings"],
];

export const steps = [
  {
    n: "01",
    title: "Submit your requirement",
    text: "Customer provides product specifications, quantities and delivery requirements.",
  },
  {
    n: "02",
    title: "Sourcing and review",
    text: "HILLS reviews the requirements and identifies suitable supply options.",
  },
  {
    n: "03",
    title: "Quotation",
    text: "The customer receives a quotation based on the confirmed requirements.",
  },
  {
    n: "04",
    title: "Supply coordination",
    text: "Order fulfilment and delivery arrangements are coordinated.",
  },
];

export const sectors = [
  "Oil & Gas",
  "Petrochemical",
  "Power Generation",
  "Water & Infrastructure",
  "Construction & EPC",
  "Heavy Industry & Manufacturing",
];
