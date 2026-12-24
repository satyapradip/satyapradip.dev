import { personalData } from "@/constants/personal";

const github = personalData.contact.github;
export interface Study {
  id: string;
  name: string;
  field: string;
  image: string;
  alt: string;
  intro: string;
  tech: string;
  live?: string;
  repo?: string;
  date: string;
  focus: string;
  detail: string;
  steps: string[][];
  build: string;
}
export const studies: Study[] = [
  {
    id: "safarai",
    name: "SafarAI",
    field: "EV journey planning",
    image: "safarai.jpg",
    alt: "SafarAI route planner with a mountain road and a form for entering a starting point and destination",
    intro:
      "I built SafarAI to help EV drivers in India plan a route, estimate their remaining charge and find places to plug in.",
    tech: "Next.js, TypeScript, Express, PostgreSQL, PostGIS, Prisma, Redis, Socket.IO",
    date: "August 2026 to present",
    live: "https://safar-ai-seven.vercel.app/",
    repo: github + "/SafarAI",
    focus: "From a route to a charging plan",
    detail:
      "A pin on a map tells you where a charger is. It rarely tells you whether the plug fits your car or whether the station can confirm a booking. I kept those questions separate in the trip planner.",
    steps: [
      [
        "Route",
        "Drivers enter two places, choose a vehicle and set a starting charge. Guests can plan before creating an account.",
      ],
      [
        "Estimate",
        "The planner combines route and vehicle inputs to estimate energy use. Drivers can see the assumptions behind the result and where information is missing.",
      ],
      [
        "Charging",
        "PostGIS finds nearby stations along the route. The interface distinguishes reported connectors and unverified listings. A local hold still needs confirmation from the operator.",
      ],
    ],
    build:
      "I indexed charging locations with PostGIS and cached repeated searches in Redis. Socket.IO carries live slot updates. I also added battery diagnostics and an AI trip assistant.",
  },
  {
    id: "deskloom",
    name: "DeskLoom",
    field: "Local AI workspace",
    image: "deskloom.png",
    alt: "DeskLoom workspace showing its agent platform, local model and connected services",
    intro:
      "I co-developed a desktop workspace for running models locally, searching documents and scheduling AI agents.",
    tech: "Next.js, TypeScript, Python, FastAPI, SQLite, SQLAlchemy, llama.cpp, Tailwind CSS",
    repo: "https://github.com/dev-riddhi/Agentic-AI-Workbench",
    date: "September 2026 to present",
    focus: "Answers you can trace back to a file",
    detail:
      "I wanted users to check an agent’s answer against the document it came from. I built search and OCR for PDF, DOCX and text files, with citations that point back to the source.",
    steps: [
      [
        "Search",
        "Semantic search retrieves relevant passages. OCR makes scanned material searchable, and line or page references let readers check the original.",
      ],
      [
        "Automate",
        "A FastAPI service manages local inference with llama.cpp. Users can configure an agent, schedule a task and follow its execution in real time.",
      ],
      [
        "Connect",
        "I integrated 10 services, including Gmail, GitHub, Slack and Notion, with OAuth 2.0 and role-based permissions. Local models can work offline. Connected services require a network.",
      ],
    ],
    build:
      "I optimized SQLite queries and added indexes. In a benchmark with 12,000 simulated runs, median dashboard read time dropped from 190 ms to 9 ms, a 95% reduction.",
  },
  {
    id: "panchayat",
    name: "Panchayat",
    field: "Voice-first civic services",
    image: "panchayat.jpg",
    alt: "Panchayat village complaint portal with language choices, voice reporting and a tracking field",
    intro:
      "I built Panchayat so residents can report a village issue by voice, attach up to five images and track the response.",
    tech: "Next.js, TypeScript, MongoDB Atlas, NextAuth, Sarvam AI, Gemini, Cloudinary, Zod",
    date: "March 2026 to present",
    live: "https://panchayat-lac.vercel.app/",
    focus: "From a voice note to a resolution",
    detail:
      "Someone reporting a broken streetlight shouldn’t have to know which office handles it. Panchayat turns a spoken description into a complaint and routes it to the department responsible.",
    steps: [
      [
        "Report",
        "Residents speak, type or attach a photo. Sarvam AI transcribes speech and Gemini helps prepare a structured draft in Hindi and English.",
      ],
      [
        "Assign",
        "The complaint category determines the department. The system assigns a field officer within the right area and generates a unique tracking ID.",
      ],
      [
        "Track",
        "Residents use their receipt to check progress. Officers add notes and photos when resolving an issue. The public view leaves out personal details and private photos.",
      ],
    ],
    build:
      "I used NextAuth and MongoDB to manage seven complaint categories, three severity levels and five status stages. I added speech input in two languages, Cloudinary uploads, a map of complaints and a directory of government schemes.",
  },
];
export const archive = [
  [
    "Employee Management System",
    "Role-based task management and team dashboards",
    "Employee-Management-System",
    "React, Node.js, MongoDB",
  ],
  [
    "ApnaDoctor AI",
    "Symptom assessment and report scanning",
    "Apna-Doctor---smart-symptom-checker",
    "TypeScript, Supabase, Gemini",
  ],
  [
    "Maya Voice AI",
    "Hands-free news and web commands",
    "Maya_voice_assistant",
    "Python, Gemini",
  ],
  [
    "Mystry Message",
    "Anonymous messages and private inboxes",
    "mystry-message",
    "Next.js, MongoDB, Resend",
  ],
  ["DealDrop", "Product price tracking", "AI-Price-Tracker", "JavaScript"],
  [
    "Insta-Zomato",
    "A food discovery interface",
    "Insta-Zomato",
    "Next.js, React",
  ],
  [
    "SupportDesk",
    "Support ticket classification",
    "Support-Ticket-System",
    "Django, React",
  ],
  [
    "DailyDose",
    "Personalized news briefs",
    "Dailydose-paused",
    "JavaScript, Claude",
  ],
  [
    "DSA with Striver",
    "Algorithm practice by problem pattern",
    "DSA-with-Striver",
    "Python",
  ],
];

export const processSteps = [
  [
    "Define the problem",
    "I start with the person using the product. For Panchayat, the first question was how to report a problem without typing in English.",
  ],
  [
    "Design the system",
    "I sketch the data model, API contracts and permissions before building screens.",
  ],
  [
    "Build the backend",
    "I separate route handlers from business logic and validate inputs at the API boundary.",
  ],
  [
    "Build the interface",
    "I test a small screen early, including what happens when a request is slow or fails.",
  ],
  [
    "Test the assumptions",
    "I check edge cases, run API tests and measure slow queries against repeatable benchmarks.",
  ],
  [
    "Ship and review",
    "I use Git reviews, automated builds and deployment checks to catch regressions.",
  ],
];
