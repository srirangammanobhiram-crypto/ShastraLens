import { useState, useEffect } from "react";
import {
  Home,
  BookOpen,
  Scale,
  Info,
  Settings,
  Sparkles,
  Bot,
  UserCheck,
  Lightbulb,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  ChevronRight,
  Sun,
  Moon,
  X,
  ShieldCheck,
  Brain,
  Library,
  Flower2,
} from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_URL || "https://shastralens.onrender.com";

const CATEGORIES = [
  {
    name: "Philosophy & Upanishads",
    sub: "Isha Upanishad, Taittiriya Upanishad...",
    icon: "ॐ",
  },
  {
    name: "Ethics & Niti",
    sub: "Chanakya Niti, Hitopadesha...",
    icon: "📜",
  },
  {
    name: "Ayurveda & Science",
    sub: "Charaka Samhita, Sushruta Samhita...",
    icon: "🌿",
  },
  {
    name: "Epics & Gita",
    sub: "Bhagavad Gita, Ramayana...",
    icon: "🏛️",
  },
];

export default function App() {
  const [activeNav, setActiveNav] = useState("Home");
  const [darkMode, setDarkMode] = useState(true);
  const [inputTab, setInputTab] = useState("custom"); // custom | library
  const [scriptType, setScriptType] = useState("devanagari"); // devanagari | iast
  const [inputText, setInputText] = useState(
    "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥"
  );
  const [scriptures, setScriptures] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeStep, setActiveStep] = useState(1);
  const [copied, setCopied] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Fetch starter scripture library on load
  useEffect(() => {
    fetch(`${API_BASE}/api/scriptures`)
      .then((res) => res.json())
      .then((data) => setScriptures(data))
      .catch(() => console.error("Could not load scripture library."));
  }, []);

  // Analyze any Sanskrit text
  const handleAnalyze = async (customText = inputText, customScript = scriptType) => {
    if (!customText.trim()) return;
    setLoading(true);
    setError("");
    setActiveStep(1);

    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: customText, script: customScript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);
      setActiveStep(2);
    } catch (err) {
      setError(err.message || "Failed to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  // Load a verse from one of the 4 categories
  const handleSelectCategory = (categoryName) => {
    const found = scriptures.find((s) => s.category === categoryName);
    if (found) {
      const textToLoad =
        scriptType === "iast" ? found.iast : found.sanskrit_devanagari;
      setInputText(textToLoad);
      setInputTab("library");
      handleAnalyze(textToLoad, scriptType);
    }
  };

  const handleCopyCitation = () => {
    if (!result?.citation) return;
    navigator.clipboard.writeText(result.citation);
    setCopied(true);
    setActiveStep(4);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`min-h-screen flex flex-col lg:flex-row transition-colors ${
        darkMode ? "bg-[#0B0E1A] text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* LEFT SIDEBAR */}
      <aside
        className={`w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r flex flex-col justify-between p-5 ${
          darkMode
            ? "bg-[#0E1222] border-amber-500/15"
            : "bg-white border-slate-200"
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-300/20 to-amber-600/20 border border-amber-400/40 flex items-center justify-center mb-2 shadow-lg shadow-amber-500/10">
              <Flower2 className="w-7 h-7 text-amber-400" />
            </div>
            <h1 className="font-serif-brand text-2xl font-bold tracking-wide text-amber-400">
              ShastraLens
            </h1>
            <p className="text-[11px] italic text-slate-400 mt-0.5">
              Explore • Understand • Preserve
            </p>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1.5">
            {[
              { label: "Home", icon: Home },
              { label: "Scripture Library", icon: BookOpen },
              { label: "Compare & Analyze", icon: Scale },
              { label: "About", icon: Info },
              { label: "Settings", icon: Settings },
            ].map(({ label, icon: Icon }) => {
              const isActive = activeNav === label;
              return (
                <button
                  key={label}
                  onClick={() => setActiveNav(label)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 shadow-md shadow-amber-500/20"
                      : darkMode
                      ? "text-slate-300 hover:bg-white/5"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom IKS Card */}
        <div
          className={`mt-8 p-4 rounded-2xl border text-center ${
            darkMode
              ? "bg-[#13182E]/80 border-amber-500/20"
              : "bg-amber-50 border-amber-200"
          }`}
        >
          <p className="text-xs font-semibold text-amber-400">
            Indian Knowledge System, Powered by AI
          </p>
          <Flower2 className="w-6 h-6 text-amber-400/70 mx-auto my-2.5" />
          <p className="text-[11px] text-slate-400 leading-relaxed">
            From the timeless wisdom of our scriptures to today&apos;s curiosity.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HERO BANNER */}
        <header
          className={`relative px-6 lg:px-8 py-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            darkMode
              ? "bg-gradient-to-r from-[#10152B] via-[#151B36] to-[#1D1A2F] border-amber-500/15"
              : "bg-gradient-to-r from-amber-50 to-indigo-50 border-slate-200"
          }`}
        >
          <div>
            <h2 className="font-serif-brand text-3xl lg:text-4xl font-bold tracking-tight">
              <span className={darkMode ? "text-white" : "text-slate-900"}>
                Shastra
              </span>
              <span className="text-amber-400">Lens</span>
            </h2>
            <p className="text-sm text-amber-300/90 mt-1">
              Your AI-Powered Sanskrit Companion
            </p>
            <p className="text-xs text-slate-400 mt-1 tracking-wide">
              Translate • Compare • Verify • Cite
            </p>
          </div>

          <div className="max-w-md text-left md:text-right">
            <p className="font-sanskrit text-sm text-amber-200/90 leading-relaxed">
              “यदा यदा हि धर्मस्य ग्लानिर्भवति भारत। अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥”
            </p>
            <p className="text-xs text-slate-400 mt-1">— Bhagavad Gita 4.7</p>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="self-start md:self-center p-2 rounded-full border border-amber-400/30 bg-black/20 text-amber-400 hover:bg-amber-400/10 transition"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* WORKSPACE BODY */}
        <main className="flex-1 p-5 lg:p-7 space-y-6">
          {/* 4-STEP PROGRESS STEPPER */}
          <div
            className={`flex flex-wrap items-center justify-center gap-3 sm:gap-6 py-3 px-5 rounded-2xl border ${
              darkMode
                ? "bg-[#11162B]/90 border-amber-500/15"
                : "bg-white border-slate-200"
            }`}
          >
            {[
              { id: 1, label: "Translate" },
              { id: 2, label: "Compare" },
              { id: 3, label: "Verify" },
              { id: 4, label: "Cite" },
            ].map((step, idx) => (
              <div key={step.id} className="flex items-center gap-3">
                <button
                  onClick={() => setActiveStep(step.id)}
                  className="flex items-center gap-2"
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                      activeStep >= step.id
                        ? "bg-amber-400 text-slate-950"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {step.id}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      activeStep === step.id
                        ? "text-amber-400 underline underline-offset-8 decoration-2"
                        : "text-slate-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
                {idx < 3 && <ArrowRight className="w-4 h-4 text-slate-600 hidden sm:block" />}
              </div>
            ))}
          </div>

          {/* 3-COLUMN DASHBOARD GRID */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* COLUMN 1: INPUT & LIBRARY (4 cols) */}
            <section
              className={`xl:col-span-4 rounded-2xl border p-5 flex flex-col justify-between space-y-5 ${
                darkMode
                  ? "bg-[#11162B]/90 border-amber-500/15"
                  : "bg-white border-slate-200"
              }`}
            >
              <div>
                <h3 className="text-sm font-semibold text-amber-300 mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Input Sanskrit Text
                </h3>

                {/* Custom / Library Toggle */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    onClick={() => setInputTab("custom")}
                    className={`py-2 text-xs font-medium rounded-lg border transition ${
                      inputTab === "custom"
                        ? "border-amber-400 bg-amber-400/15 text-amber-300"
                        : "border-slate-700 text-slate-400 hover:bg-white/5"
                    }`}
                  >
                    Custom Input
                  </button>
                  <button
                    onClick={() => setInputTab("library")}
                    className={`py-2 text-xs font-medium rounded-lg border transition ${
                      inputTab === "library"
                        ? "border-amber-400 bg-amber-400/15 text-amber-300"
                        : "border-slate-700 text-slate-400 hover:bg-white/5"
                    }`}
                  >
                    From Library
                  </button>
                </div>

                {/* Textarea */}
                <div className="relative">
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Paste any Sanskrit shloka, sutra, or passage..."
                    className={`w-full rounded-xl p-3.5 text-sm font-sanskrit leading-relaxed border focus:outline-none focus:border-amber-400 resize-none ${
                      darkMode
                        ? "bg-[#0B0E1A] border-slate-700 text-slate-100"
                        : "bg-slate-50 border-slate-300 text-slate-900"
                    }`}
                  />
                  <span className="absolute bottom-2.5 right-3 text-[11px] text-slate-500">
                    {inputText.length} / 1000
                  </span>
                </div>

                {/* Script Radio */}
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-3">
                  <span>Script:</span>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="script"
                      checked={scriptType === "devanagari"}
                      onChange={() => setScriptType("devanagari")}
                      className="accent-amber-400"
                    />
                    Devanagari
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="script"
                      checked={scriptType === "iast"}
                      onChange={() => setScriptType("iast")}
                      className="accent-amber-400"
                    />
                    IAST
                  </label>
                </div>

                {/* Translate CTA */}
                <button
                  onClick={() => handleAnalyze()}
                  disabled={loading}
                  className="w-full mt-4 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition disabled:opacity-50 shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {loading ? "Analyzing Sanskrit..." : "Translate →"}
                </button>

                {error && (
                  <p className="text-xs text-rose-400 mt-2 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                    {error}
                  </p>
                )}
              </div>

              {/* Multi-Scripture Library */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-slate-400">
                    Or Choose from Our Library
                  </span>
                  <span className="text-xs text-amber-400">4 Categories</span>
                </div>
                <div className="space-y-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.name}
                      onClick={() => handleSelectCategory(cat.name)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        darkMode
                          ? "bg-[#0E1326] border-slate-800 hover:border-amber-400/50"
                          : "bg-slate-50 border-slate-200 hover:border-amber-400"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg">{cat.icon}</span>
                        <div className="truncate">
                          <p className="text-xs font-semibold text-amber-200 truncate">
                            {cat.name}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {cat.sub}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* COLUMN 2: TRANSLATION COMPARISON & NLP BREAKDOWN (5 cols) */}
            <section
              className={`xl:col-span-5 rounded-2xl border p-5 flex flex-col justify-between space-y-5 ${
                darkMode
                  ? "bg-[#11162B]/90 border-amber-500/15"
                  : "bg-white border-slate-200"
              }`}
            >
              <div>
                <h3 className="text-sm font-semibold text-amber-300 mb-4 flex items-center gap-2">
                  <Scale className="w-4 h-4" /> Translation Comparison
                </h3>

                {/* Split-Screen VS Cards */}
                <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                  {/* Machine Translation Card */}
                  <div className="rounded-2xl p-4 bg-gradient-to-b from-indigo-950/80 to-[#0E1328] border border-indigo-500/30 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                          <Bot className="w-4 h-4" /> Machine Translation
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                          AI
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {result
                          ? result.machine_translation
                          : "Click Translate or select a scripture from the library to compare live Machine Translation against a scholarly reference."}
                      </p>
                    </div>
                  </div>

                  {/* VS Badge */}
                  <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#0B0E1A] border-2 border-amber-400 text-amber-400 font-bold text-xs items-center justify-center shadow-lg shadow-amber-500/30">
                    VS
                  </div>

                  {/* Human / Scholarly Translation Card */}
                  <div className="rounded-2xl p-4 bg-gradient-to-b from-amber-950/40 to-[#1A1624] border border-amber-500/35 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4" /> Human Translation
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                          {result?.source_type || "Expert"}
                        </span>
                      </div>
                      <p className="text-sm text-amber-50/95 leading-relaxed">
                        {result
                          ? result.human_translation
                          : "Verified human translations and contextual nuances will appear here for side-by-side verification."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Word Breakdown (Sanskrit NLP) */}
              <div className="pt-4 border-t border-slate-800/80">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Word Breakdown (Sanskrit NLP)
                  </h4>
                  {result?.word_breakdown?.length > 0 && (
                    <button
                      onClick={() => {
                        setShowDetailsModal(true);
                        setActiveStep(3);
                      }}
                      className="text-xs px-3 py-1 rounded-lg border border-amber-400/40 text-amber-300 hover:bg-amber-400/10 transition cursor-pointer"
                    >
                      View Details →
                    </button>
                  )}
                </div>

                {result?.word_breakdown?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {result.word_breakdown.slice(0, 8).map((item, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setShowDetailsModal(true);
                          setActiveStep(3);
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0C1021] border border-slate-700/80 hover:border-amber-400/60 text-center transition cursor-pointer"
                      >
                        <p className="font-sanskrit text-sm text-amber-200 font-medium">
                          {item.word}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          ({item.meaning})
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Sandhi-split words and grammatical roots will appear here after analysis.
                  </p>
                )}
              </div>
            </section>

            {/* COLUMN 3: INSIGHTS & CITATIONS (3 cols) */}
            <section className="xl:col-span-3 flex flex-col gap-5">
              {/* Insights Card */}
              <div
                className={`rounded-2xl border p-5 flex-1 ${
                  darkMode
                    ? "bg-[#11162B]/90 border-amber-500/15"
                    : "bg-white border-slate-200"
                }`}
              >
                <h3 className="text-sm font-semibold text-amber-300 mb-4 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" /> Insights
                </h3>
                <ul className="space-y-3.5 text-xs leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-200">Context: </span>
                      <span className="text-slate-300">
                        {result?.insights?.context || "Awaiting Sanskrit input..."}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-200">Theme: </span>
                      <span className="text-slate-300">
                        {result?.insights?.theme || "—"}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-200">Key Message: </span>
                      <span className="text-slate-300">
                        {result?.insights?.key_message || "—"}
                      </span>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Citations Card */}
              <div
                className={`rounded-2xl border p-5 ${
                  darkMode
                    ? "bg-gradient-to-b from-[#13182E] to-[#1A1525] border-amber-500/20"
                    : "bg-white border-slate-200"
                }`}
              >
                <h3 className="text-sm font-semibold text-amber-300 mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Citations
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {result?.citation ||
                    "Translate a verse to generate a responsible academic citation."}
                </p>
                <button
                  onClick={handleCopyCitation}
                  disabled={!result}
                  className="w-full py-2 px-3 rounded-xl border border-amber-400/40 bg-amber-400/10 text-amber-300 text-xs font-medium flex items-center justify-center gap-2 hover:bg-amber-400/20 transition disabled:opacity-40 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied Reference!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Reference
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        </main>

        {/* BOTTOM VALUE FOOTER */}
        <footer
          className={`px-6 py-4 border-t grid grid-cols-2 lg:grid-cols-5 gap-4 items-center text-xs ${
            darkMode
              ? "bg-[#0D1120] border-amber-500/15 text-slate-300"
              : "bg-white border-slate-200 text-slate-600"
          }`}
        >
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Advanced Sanskrit NLP Engine</span>
          </div>
          <div className="flex items-center gap-2">
            <Library className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Multi-Scripture Library</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Accurate & Responsible Translations</span>
          </div>
          <div className="flex items-center gap-2">
            <Flower2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Preserve Our Timeless Wisdom</span>
          </div>
          <div className="col-span-2 lg:col-span-1 text-amber-400/90 italic font-serif-brand text-right">
            Because ancient wisdom deserves a deeper understanding...
          </div>
        </footer>
      </div>

      {/* WORD BREAKDOWN & NUANCE DETAILS MODAL */}
      {showDetailsModal && result && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12172E] border border-amber-500/30 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <h3 className="text-base font-semibold text-amber-300">
                Deep Sanskrit NLP Breakdown & Nuance Alerts
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {result.word_breakdown.map((w, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#0B0E1A] border border-slate-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="font-sanskrit text-base font-semibold text-amber-300">
                      {w.word}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                      {w.grammar}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200">
                    <strong>Meaning:</strong> {w.meaning}
                  </p>
                  <p className="text-xs text-amber-200/80 mt-1">
                    <strong>Nuance Alert:</strong> {w.nuance}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}