export const experience = [
  {
    company: "GIVA",
    role: "AI Engineer",
    type: "Full-time",
    location: "Bengaluru",
    period: "Oct 2026 – Present",
    bullets: [
      "Built trend-scouting and analytics agents that surface what's moving across the catalogue.",
      "Developed price-to-unit movement forecasting models to inform pricing and demand decisions.",
      "Set up competitor monitoring and analysis to track the market continuously.",
      "Built a data layer that agents and humans use alike, so both work from the same source of truth.",
      "Created a dense knowledge graph across SKUs to ground agent and human decisions.",
    ],
    tags: ["AI Agents", "Forecasting", "Knowledge Graph", "Data Layer"],
  },
  {
    company: "BeastLife",
    role: "Artificial Intelligence Intern",
    type: "Internship",
    location: "Gurugram, Haryana · On-site",
    period: "Apr – Sep 2026",
    bullets: [
      "Implementing AI-driven automation across multiple departments within a fast-growing D2C brand.",
      "Designing and deploying workflow automations to improve operational efficiency and scalability.",
      "Integrating AI tools to streamline marketing, operations, and internal processes.",
      "Identifying opportunities where AI can enhance decision-making and productivity.",
      "Contributing to experimentation and deployment of practical AI solutions in real business environments.",
    ],
    tags: ["AI Automation", "D2C", "Workflow Automation", "LLMs"],
  },
  {
    company: "STARTHACK.IO",
    role: "AI Architect",
    type: "Freelance",
    location: "Dehradun · Hybrid",
    period: "Sept 2025 – Feb 2026",
    bullets: [
      "Parallel LangGraph agents for automated code evaluation — latency cut from 7 min to 30 sec.",
      "Real-time voice-to-voice interview system using GPT Real-Time APIs with dynamic persona switching.",
      "RAG pipeline with repo indexing + AST chunking — retrieval accuracy lifted from 62% to 86%.",
    ],
    tags: ["LangGraph", "RAG", "GPT-4o", "Azure"],
  },
  {
    company: "Basal AI",
    role: "AI Data Scientist Intern",
    type: "Remote",
    location: "Bengaluru · Remote",
    period: "May – Aug 2025",
    bullets: [
      "Fine-tuned GPT-4.1 via Azure AI Foundry — content turnaround from 3 days to 15 min at 96% accuracy.",
      "Parallelised Shopify scraper across 130K+ records — compile time from 5+ hrs to under 45 min.",
      "Teams-integrated agents (Power Automate + Copilot Studio) for analytics and automated reporting.",
      "CI/CD pipelines with GitHub Actions for AI inference service deployment.",
    ],
    tags: ["GPT-4.1", "Azure AI Foundry", "Power Automate", "GitHub Actions"],
  },
  {
    company: "Patent Work",
    role: "LLM Engineer",
    type: "App No: 202411035697",
    location: "Dehradun",
    period: "Apr – Jul 2024",
    bullets: [
      "NLP keyword-extraction chatbot using rule-based and statistical filtering on hospitality-domain data.",
      "Fine-tuned GPT-2 on proprietary corpora and implemented a RAG pipeline for document-grounded responses.",
    ],
    tags: ["NLP", "GPT-2", "RAG"],
  },
];

export const projects = [
  // ── Tier 1: PyPI packages with live docs ──────────────────
  {
    name: "DriftGuard",
    slug: "driftguard",
    category: "Agentic Infra · Memory Layer",
    accent: "green",
    description:
      "Semantic mistake-memory system for AI agents. Stores causal chains (action → feedback → outcome) in a knowledge graph and warns agents before they repeat past failures — via semantic similarity, not exact matching. Dual interface: MCP server + in-process guard API for LangGraph.",
    tags: ["MCP", "FastMCP", "NetworkX", "sentence-transformers", "spaCy", "pytest"],
    github: "https://github.com/sujal-maheshwari2004/DriftGuard",
    pypi: "https://pypi.org/project/driftguard-ai/",
    docs: "https://drift-guard-ai-docs.vercel.app/",
  },
  {
    name: "Sentinel",
    category: "MLOps Infra · Observability",
    accent: "blue",
    description:
      "MLOps pipeline that sits transparently between Prometheus and Grafana. Scrapes your metrics, trains lightweight time-series models (Linear, ExponentialSmoothing, ARIMA, SGD), and emits predictions back as standard Prometheus metrics — so Grafana can display real and predicted data side by side with zero changes to your stack.",
    tags: ["Prometheus", "Grafana", "numpy", "joblib", "httpx", "croniter"],
    github: "https://github.com/sujal-maheshwari2004/Sentinel",
    pypi: "https://pypi.org/project/sentinel-mlops/",
    docs: "https://sentinel-docs-jet.vercel.app/",
  },
  {
    name: "ToolStore",
    slug: "toolstore",
    category: "LLM Infra · MCP Builder",
    accent: "indigo",
    description:
      "Automatic MCP server builder. Plain-English tool description → semantic search + cross-encoder reranking → clone repo → AST security scan → single runnable MCP server. 100% build accuracy across 32,767 evaluated subsets.",
    tags: ["MCP", "ChromaDB", "sentence-transformers", "AST"],
    github: "https://github.com/sujal-maheshwari2004",
    pypi: "https://pypi.org/project/toolstorepy/",
    docs: "https://tool-store-py-docs.vercel.app/",
  },

  // ── Tier 2: Research depth ────────────────────────────────
  {
    name: "Librarian Series",
    slug: "librarian",
    category: "Personal Research · LLM From Scratch",
    accent: "violet",
    description:
      "125M param causal LM built end-to-end: custom BPE tokenizer, GPT with RoPE + RMSNorm + SwiGLU, trained on WikiText-103 + TinyStories (6.19 perplexity). LoRA fine-tuned on DailyDialog. Ships with a config-driven SFT framework for task adaptation.",
    tags: ["PyTorch", "LoRA", "BPE", "HuggingFace", "SFT"],
    github: "https://github.com/sujal-maheshwari2004",
    hf: [
      { label: "base-130m", url: "https://huggingface.co/MaheshwariSujal/librarian-base-130m" },
      {
        label: "instruct-130m",
        url: "https://huggingface.co/MaheshwariSujal/Librarian-Instruct-130m",
      },
    ],
    models: [
      { name: "librarian-base-130m", detail: "6.19 ppl · 92k steps", live: true },
      { name: "Librarian-Instruct-130m", detail: "LoRA rank 8 · DailyDialog", live: true },
      { name: "librarian-sft", detail: "config-driven SFT framework", live: true },
      { name: "librarian-base-390m", detail: "~390M params", live: false },
    ],
  },

  {
    name: "librarian-press",
    category: "LLM Infra · Training Framework",
    accent: "violet",
    description:
      "Config-driven framework to pretrain and fine-tune GPT models from a single JSON file. Handles tokenizer training → tokenization → packing → training → eval → export end-to-end. LoRA / BitFit / full fine-tune with completion-only masked loss, restart-safe shard-tracked pipeline, multi-GPU DDP via torchrun, opt-in Prometheus metrics, and Ollama-style export & chat.",
    tags: ["PyTorch", "LoRA", "DDP", "BPE", "Prometheus", "RoPE"],
    github: "https://github.com/sujal-maheshwari2004/librarian-press",
    pypi: "https://pypi.org/project/librarian-press/",
    docs: "https://librarian-press-docs.vercel.app/",
  },

  // ── Tier 3: High technical depth, not deployed ────────────
  {
    name: "Mafia A2A",
    slug: "mafia-a2a",
    category: "Multi-Agent · A2A Protocol",
    accent: "amber",
    description:
      "Mafia (Werewolf) engine with a custom agent-to-agent comm protocol — unicast / multicast / broadcast with dual-layer visibility, where choosing a private channel is itself a visible, suspicion-fuelling move. Pluggable heuristic + LLM agents over one interchangeable interface, plus a FastAPI WebSocket server (Cloud Run) streaming an hourly shared game live.",
    tags: ["FastAPI", "WebSocket", "LangChain", "Pydantic", "Docker"],
    github: "https://github.com/sujal-maheshwari2004/mafia-a2a",
    live: "https://mafia-a2a-frontend-909729949991.asia-south1.run.app/",
  },
  {
    name: "Bot Street",
    slug: "bot-street",
    category: "Simulation · HFT Environment",
    accent: "amber",
    description:
      "Full algorithmic trading simulator on Apache Kafka (KRaft). Price-time priority order book, circuit breakers, sentiment engine, 15+ quant indicators (RSI, MACD, Bollinger, OFI, VaR, CVaR), and an MCP server so LLM agents can trade live against bots.",
    tags: ["Kafka", "FastAPI", "MCP", "Rich", "Docker"],
    github: "https://github.com/sujal-maheshwari2004",
    live: "https://bot-street-terminal-957519594640.us-central1.run.app/", // ← add this
  },
  {
    name: "Coven",
    category: "Agentic Infra · Multi-Agent DAG",
    accent: "violet",
    description:
      "Multi-agent DAG pipeline framework. Give it a task in plain English — it spawns specialized agents, builds a dependency graph, executes agents in parallel across topological levels, and compiles a final output. Per-node MCP servers built automatically via ToolStorePy.",
    tags: ["LiteLLM", "instructor", "NetworkX", "ToolStorePy", "asyncio", "Pydantic"],
    github: "https://github.com/sujal-maheshwari2004/coven",
    pypi: "https://pypi.org/project/coven-ai/",
  },

  // ── Tier 4: Deployed products ─────────────────────────────
  {
    name: "PeakPulse",
    category: "Project · AI Product",
    accent: "green",
    description:
      "Customer support intelligence for e-commerce. 3-node LangGraph pipeline — classify → route → resolve — with deterministic escalation and rule-based fallback at <5ms, $0 cost. Bulk endpoint handles 50 concurrent queries via asyncio.gather.",
    tags: ["LangGraph", "FastAPI", "GPT-4o-mini", "React", "Zustand"],
    github: "https://github.com/sujal-maheshwari2004",
  },
  {
    name: "NewsCheck",
    category: "Project · Pipelines",
    accent: "indigo",
    description:
      "YouTube → yt-dlp audio → Whisper transcription → GPT-4 summary in 5 structured bullets. Magic-link JWT auth, per-user rate limiting, deployed on Azure VM behind FastAPI.",
    tags: ["Whisper", "FastAPI", "Docker", "Azure VM"],
    github: "https://github.com/sujal-maheshwari2004",
  },
];

// Drop real LinkedIn recommendations here, e.g.
//   { quote: "…", name: "Jane Doe", role: "Eng Manager, Acme" }
// Left empty so nothing fabricated ever ships; the About section hides if empty.
export const testimonials = [];

export const stats = [
  { value: "96", unit: "%", label: "Latency cut", sub: "7 min → 30 sec" },
  { value: "86", unit: "%", label: "RAG accuracy", sub: "up from 62%" },
  { value: "125", unit: "M", label: "Params trained", sub: "from scratch" },
  { value: "130", unit: "+", label: "Students mentored", sub: "workshops & projects" },
];

export const stack = {
  "AI / LLM": [
    "LangChain",
    "LangGraph",
    "RAG",
    "Fine-tuning",
    "LoRA",
    "OpenAI API",
    "Whisper",
    "GPT-4o",
    "MCP",
    "FastMCP",
  ],
  "ML / Data": [
    "PyTorch",
    "Scikit-learn",
    "ChromaDB",
    "sentence-transformers",
    "pandas",
    "NetworkX",
  ],
  "Backend & Web": ["FastAPI", "Flask", "Node.js", "React", "REST APIs", "Kafka"],
  "Cloud & DevOps": ["Azure AI Foundry", "Azure VM", "Docker", "GitHub Actions", "Prometheus"],
  Databases: ["PostgreSQL", "MongoDB", "Redis", "ChromaDB"],
};

export const extra = [
  "Top performer · Smart India Hackathon 2024",
  "Patent #202411035697 · Hospitality Robot NLP",
  "Founder & Technical Lead · Graphic Geeks Club",
  "Mentored 130+ students via workshops & project guidance",
  "Exploring Agentic AI workflows with MCP",
];

export const links = {
  portfolio: "https://sujalmaheshwari.com",
  github: "https://github.com/sujal-maheshwari2004",
  linkedin: "https://linkedin.com/in/sujal-maheshwari",
  email: "mailto:sujalmaheshwari07@gmail.com",
  resume: "https://drive.google.com/file/d/10RppnxB6hD42rfWfY2UaftwrW6UB-Fq4/view?usp=drive_link",
  huggingface: "https://huggingface.co/MaheshwariSujal",
};
