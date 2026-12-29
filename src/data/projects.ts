interface FeaturedProject {
  /** File name in src/content/projects */
  slug: string;
  type: string;
  name: string;
  status: string;
  details: Record<"Problem" | "Approach" | "Trade-off" | "Tests" | "Limitations", string>;
  stack: string[];
  links: { label: string; url: string }[];
}

interface Project {
  type: string;
  name: string;
  desc: string;
  stack: string[];
  url: string;
}

export const featuredProjects: FeaturedProject[] = [
  {
    type: "AI · Backend · Change Data Capture",
    slug: "db-native-rag-widget",
    name: "DB-Native RAG Chatbot Widget",
    status: "Solo project · Prototype",
    details: {
      Problem:
        "Website chatbots that rely on crawled pages or uploaded files go out of date when the data changes.",
      Approach:
        "PostgreSQL triggers send each change to a Redis queue. A worker keeps only the fields you allow, turns them into pgvector embeddings, and answers stream to a chat widget added with one script tag.",
      "Trade-off":
        "It listens with Postgres LISTEN/NOTIFY instead of logical replication. That is simpler to set up, but changes missed while disconnected are recovered through each row's updated_at column.",
      Tests:
        "68 tests in 22 files, run against a real PostgreSQL and Redis. The AI providers are mocked.",
      Limitations: "Works with PostgreSQL only. It has not been load-tested or deployed publicly.",
    },
    stack: ["TypeScript", "PostgreSQL", "pgvector", "Redis", "BullMQ", "Docker"],
    links: [
      { label: "View code", url: "https://github.com/kuman002/db-native-rag-widget" },
      {
        label: "Read design docs",
        url: "https://github.com/kuman002/db-native-rag-widget/tree/HEAD/docs",
      },
    ],
  },
  {
    type: "Offline AI · Desktop automation",
    slug: "milo",
    name: "M.I.L.O. — Offline AI Assistant",
    status: "Solo project",
    details: {
      Problem: "Most voice assistants send your speech and personal data to a cloud service.",
      Approach:
        "Speech recognition runs on the PC with faster-whisper. Commands manage tasks, habits, reminders and spending, and transaction details are encrypted before they are saved.",
      "Trade-off":
        "A local Llama 3 model is optional. Without it, a rule-based parser handles commands: faster and lighter, but it understands fewer ways of saying the same thing.",
      Tests: "17 test files covering command parsing, voice, data storage and automation.",
      Limitations: "Built for Windows. The speech model is downloaded once, on first use.",
    },
    stack: ["Python", "PyQt5", "faster-whisper", "SQLite", "Ollama"],
    links: [{ label: "View code", url: "https://github.com/kuman002/M.I.L.O" }],
  },
  {
    type: "AI agents · LangGraph",
    slug: "agentic-ai-backend",
    name: "Agentic AI Backend",
    status: "Solo project",
    details: {
      Problem:
        "Weather, document and database questions each need different tools, but users want one place to ask.",
      Approach:
        "A LangGraph router asks the language model to classify each question, then sends it to one of four agents: weather, documents, meeting advice or database. If the documents don't have the answer, it searches the web.",
      "Trade-off":
        "Each question goes to exactly one agent. That keeps the flow easy to follow, but it can't combine answers from several.",
      Tests:
        "13 security tests covering uploads, database access and API calls. The agents' answers aren't tested yet.",
      Limitations:
        "It doesn't remember earlier messages, and uploaded documents are lost on restart.",
    },
    stack: ["Python", "FastAPI", "LangGraph", "ChromaDB", "Llama 3.3 (Groq)"],
    links: [{ label: "View code", url: "https://github.com/kuman002/agentic-backend" }],
  },
];

export const moreProjects: Project[] = [
  {
    type: "FASTAPI · RULE-BASED ROUTING · WEB SEARCH",
    name: "Agentic AI Chatbot",
    desc: "Chat app that uses keyword rules, not a language model, to send each request to the right tool: meeting booking, weather, document questions or saved meetings. If a document has no answer, it searches the web.",
    stack: ["Python", "FastAPI", "JavaScript", "pypdf", "DuckDuckGo Search"],
    url: "https://github.com/kuman002/agentic-ai-backend",
  },
  {
    type: "RAG · LLAMA · VECTOR RETRIEVAL",
    name: "Academic Notes Intelligence System",
    desc: "Question-answering app for academic notes. It searches uploaded files with local embeddings and ChromaDB, answers with Llama 3.3 through Groq, and returns the source file and page. The prompt tells it to say when the notes don't have the answer.",
    stack: ["Python", "Flask", "ChromaDB", "Llama", "LangChain", "PyPDF"],
    url: "https://github.com/kuman002/academic-notes-ai",
  },
  {
    type: "DATA PIPELINE · PLAYWRIGHT · ETL",
    name: "Slooze Data Engineering Challenge",
    desc: "Pipeline that collects product listings from IndiaMART with Playwright and BeautifulSoup, cleans prices and text with Pandas, and creates charts and a summary report on prices, suppliers and locations.",
    stack: ["Python", "Playwright", "BeautifulSoup", "Pandas", "Matplotlib"],
    url: "https://github.com/kuman002/slooze-take-home-challenge",
  },
  {
    type: "DATA SCIENCE · PROBABILISTIC MODELING",
    name: "Customer Lifetime Value (CLV) Prediction",
    desc: "E-commerce customer transaction modeling using BG/NBD and Gamma-Gamma probabilistic models alongside RFM segmentation to forecast customer churn and 12-month expected customer monetary value.",
    stack: ["Python", "BG/NBD", "Gamma-Gamma", "RFM Analysis", "Scikit-learn"],
    url: "https://github.com/kuman002/customer-lifetime-value-CLV",
  },
];
