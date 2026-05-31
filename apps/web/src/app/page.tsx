"use client";

import { useState, useEffect, useRef, ChangeEvent, KeyboardEvent } from "react";

interface ChatMessage {
  sender: "ai" | "user";
  text: string;
  propertyCardsMini?: Array<{ price: string; location: string; tag: string }>;
}

interface Property {
  type: string;
  title: string;
  subtitle: string;
  score: string;
  specs: string[];
  badge: string;
  badgeColor: string;
  visualType: string;
}

interface CommuteInfo {
  icon: string;
  label: string;
  val: string;
  route: string;
}

interface ListingDetail {
  title: string;
  sub: string;
  specs: string[];
  desc: string;
}

export default function Home() {
  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((el) => {
          if (el.isIntersecting) {
            el.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(".fade-up, .stagger").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // === CHAT DEMO STATE ===
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "Namaste! I'm SmartSpace AI. Tell me about your ideal home — lifestyle, budget, commute preferences — and I'll find your perfect match. 🏡",
    },
    {
      sender: "user",
      text: "3BHK under ₹1.2Cr, close to Cyber City Gurgaon. I need metro access and a quiet neighbourhood for my family.",
    },
    {
      sender: "ai",
      text: "Perfect! Based on your lifestyle profile, I found 3 excellent matches within 8km of Cyber City with HUDA City Centre metro access:",
      propertyCardsMini: [
        { price: "₹98.5L", location: "Sector 56, Gurugram", tag: "🚇 12 min metro" },
        { price: "₹1.1Cr", location: "DLF Phase 2", tag: "🏫 School nearby" },
      ],
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isAiTyping, setIsAiTyping] = useState(false);
  const chatBodyRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat whenever messages list updates
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [chatMessages, isAiTyping]);

  const sendChatMessage = async () => {
    const text = chatInput.trim();
    if (!text) return;

    // Append user message
    setChatMessages((prev) => [...prev, { sender: "user", text }]);
    setChatInput("");
    setIsAiTyping(true);

    try {
      const response = await fetch("http://localhost:3001/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await response.json();
      if (data.response) {
        setChatMessages((prev) => [...prev, { sender: "ai", text: data.response }]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          { sender: "ai", text: "I'm having some trouble connecting to my knowledge base. Please try again." },
        ]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      // Local fallback in case server is not running
      setTimeout(() => {
        setChatMessages((prev) => [
          ...prev,
          { sender: "ai", text: "Connect to Bun backend to access full AI knowledge. Live mock is functioning!" },
        ]);
      }, 600);
    } finally {
      setIsAiTyping(false);
    }
  };

  const handleChatKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendChatMessage();
    }
  };

  // === MARKET MAP STATE ===
  const [activeZone, setActiveZone] = useState("NCR Region");
  const [avgPrice, setAvgPrice] = useState("₹8,240");
  const [mapOverlaySub, setMapOverlaySub] = useState("NCR Region · Live data");

  const zones = [
    { name: "Gurugram", price: "₹12,400", sub: "Hot Market · ▲ 12.4% last year", className: "zone zone-1", label: "Gurugram\n▲ 12.4%" },
    { name: "Noida", price: "₹8,100", sub: "Growing Market · ▲ 8.1% last year", className: "zone zone-2", label: "Noida\n▲ 8.1%" },
    { name: "Faridabad", price: "₹5,200", sub: "Emerging Market · ▲ 5.2% last year", className: "zone zone-3", label: "Faridabad\n▲ 5.2%" },
    { name: "Dwarka", price: "₹9,700", sub: "Stable Market · ▲ 9.7% last year", className: "zone zone-4", label: "Dwarka\n▲ 9.7%" },
  ];

  const handleZoneClick = (zone: string, price: string, detail: string) => {
    setActiveZone(zone);
    setAvgPrice(price);
    setMapOverlaySub(detail);
  };

  // === MATCHMAKER STATE ===
  const [selectedCity, setSelectedCity] = useState("Gurugram / NCR");
  const [officeLocation, setOfficeLocation] = useState("Cyber City, Gurugram");
  const [budget, setBudget] = useState("₹80L – ₹1.2Cr");
  const [maxCommute, setMaxCommute] = useState("30 min");
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([
    "Good Schools",
    "Metro Access",
    "Low Pollution",
  ]);

  const [matchmakerResults, setMatchmakerResults] = useState<{
    optimalCommute: CommuteInfo;
    matches: Property[];
  } | null>(null);
  const [isMatchingLoading, setIsMatchingLoading] = useState(false);

  const prioritiesChips = [
    "Good Schools",
    "Metro Access",
    "Green Spaces",
    "Fine Dining",
    "Low Pollution",
    "Gated Community",
    "Pet Friendly",
    "Weekend Markets",
  ];

  const togglePriority = (priority: string) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority) ? prev.filter((p) => p !== priority) : [...prev, priority]
    );
  };

  const handleMatchSubmit = async () => {
    setIsMatchingLoading(true);
    try {
      const response = await fetch("http://localhost:3001/api/matchmaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: selectedCity,
          officeLocation,
          budget,
          maxCommute,
          priorities: selectedPriorities,
        }),
      });

      const data = await response.json();
      setMatchmakerResults(data);

      setTimeout(() => {
        const resultsEl = document.getElementById("matchResultsSection");
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 100);
    } catch (err) {
      console.error("Matchmaker error:", err);
      // Fallback
      setMatchmakerResults({
        optimalCommute: {
          icon: "🚇",
          label: "Optimal commute route found (Local Mock)",
          val: "22 min door-to-door",
          route: `${officeLocation.split(",")[0]} → HUDA City Centre → Destination`,
        },
        matches: [
          {
            type: "home",
            title: budget.split("–")[0].trim() || "₹98.5 Lac",
            subtitle: `Sector 56, ${selectedCity.split("/")[0].trim()} · 3 BHK`,
            score: "98% Match",
            specs: ["3 Beds", "2 Baths", "1,450 sq.ft"],
            badge: "🏠 Home",
            badgeColor: "var(--accent-teal)",
            visualType: "home1",
          },
          {
            type: "office",
            title: "Rent: ₹65k/mo",
            subtitle: officeLocation,
            score: "94% Match",
            specs: ["Plug & Play", "Grade A", "1,200 sq.ft"],
            badge: "🏢 Office Zone",
            badgeColor: "var(--accent-blue)",
            visualType: "office1",
          },
        ],
      });
    } finally {
      setIsMatchingLoading(false);
    }
  };

  // === AUTO-LISTING GENERATOR STATE ===
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [listingLang, setListingLang] = useState<"en" | "hi">("en");
  const [detectedFeatures, setDetectedFeatures] = useState<string[]>([
    "Room dimensions & layout",
    "Natural lighting quality",
    "Furnishing & fixtures",
    "Floor & wall materials",
    "View quality & direction",
    "Condition assessment",
  ]);

  const [generatedListings, setGeneratedListings] = useState<{
    en: ListingDetail;
    hi: ListingDetail;
  }>({
    en: {
      title: "Luminous 3BHK with City Views — Premium Living in Sector 56",
      sub: "📍 Sector 56, Gurugram · ₹98.5 Lac · RERA Verified · DLF Approved",
      specs: [
        "3 Bedrooms, 2 Bathrooms",
        "1,450 sq.ft carpet area",
        "South-facing, ample light",
        "Modular kitchen included",
        "Covered parking × 2",
        "24/7 security + CCTV",
      ],
      desc: "A rare opportunity to own a meticulously maintained 3BHK apartment in the heart of Sector 56, Gurugram. The south-facing unit receives abundant natural light throughout the day. The spacious living room opens to a private balcony with unobstructed skyline views. The modular kitchen features premium countertops and ample storage. Walking distance to HUDA City Centre metro, top-rated schools, and premium retail.",
    },
    hi: {
      title: "सेक्टर 56 में शानदार 3BHK — प्रीमियम लिविंग",
      sub: "📍 सेक्टर 56, गुरुग्राम · ₹98.5 लाख · RERA वेरिफाइड",
      specs: [
        "3 बेडरूम, 2 बाथरूम",
        "1,450 वर्ग फुट कारपेट एरिया",
        "दक्षिण मुखी, भरपूर रोशनी",
        "मॉड्यूलर किचन शामिल",
        "2 कवर्ड पार्किंग",
        "24/7 सुरक्षा + CCTV",
      ],
      desc: "गुरुग्राम के सेक्टर 56 में एक बेहतरीन 3BHK अपार्टमेंट खरीदने का अवसर। दक्षिण मुखी यूनिट में पूरे दिन प्राकृतिक रोशनी रहती है। विशाल लिविंग रूम एक निजी बालकनी से जुड़ा है जहाँ से शहर का नज़ारा दिखता है। मॉड्यूलर किचन में प्रीमियम काउंटरटॉप और भरपूर स्टोरेज है। HUDA सिटी सेंटर मेट्रो, स्कूल और मार्केट तक पैदल दूरी।",
    },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
      generateListing(file);
    }
  };

  const toggleVoiceRecording = () => {
    setVoiceActive((prev) => !prev);
    if (!voiceActive) {
      setVoiceInput("Luminous 3BHK with excellent natural lighting, marble flooring, and quiet neighborhood");
    } else {
      generateListing(selectedFile);
    }
  };

  const generateListing = async (file: File | null) => {
    setIsGenerating(true);
    try {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
      }
      formData.append("voiceInput", voiceInput);

      const response = await fetch("http://localhost:3001/api/generate-listing", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (data.detectedFeatures) {
        setDetectedFeatures(data.detectedFeatures);
      }
      if (data.en && data.hi) {
        setGeneratedListings({ en: data.en, hi: data.hi });
      }
    } catch (err) {
      console.error("Listing generator error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const currentListing = generatedListings[listingLang];

  return (
    <>
      {/* NAVIGATION */}
      <nav>
        <div className="nav-logo">
          <div className="nav-logo-dot"></div>
          SmartSpace
        </div>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#market">Market Intel</a></li>
          <li><a href="#matchmaker">Matchmaker</a></li>
          <li><a href="#listings">Auto-Listings</a></li>
          <li><a href="#pricing">Pricing</a></li>
        </ul>
        <a href="#matchmaker" className="nav-cta">Find Your Space</a>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg-grid"></div>
        <div className="hero-bg-glow"></div>

        <div className="hero-content">
          <div className="hero-tag">AI-Powered Real Estate Companion</div>
          <h1>Your <em>digital realtor,</em><br />redefined.</h1>
          <p className="hero-sub">
            SmartSpace unifies city-wide market intelligence, lifestyle-aware property matching, and
            zero-friction listing creation — all in one AI-native platform. In English or Hindi.
          </p>
          <div className="hero-actions">
            <a href="#matchmaker" className="btn-primary">Start Matching →</a>
            <a href="#features" className="btn-secondary">See How It Works</a>
          </div>
          <div className="hero-stats">
            <div>
              <div className="stat-num">2.4M+</div>
              <div className="stat-label">Listings Analysed</div>
            </div>
            <div>
              <div className="stat-num">98%</div>
              <div className="stat-label">Match Accuracy</div>
            </div>
            <div>
              <div className="stat-num">47 Cities</div>
              <div className="stat-label">Across India</div>
            </div>
          </div>
        </div>

        {/* AI CHAT DEMO */}
        <div className="hero-demo">
          <div className="demo-card">
            <div className="demo-header">
              <div className="demo-dots">
                <div className="demo-dot"></div>
                <div className="demo-dot"></div>
                <div className="demo-dot"></div>
              </div>
              <span className="demo-title">SmartSpace AI</span>
              <span className="demo-live">LIVE</span>
            </div>
            <div className="demo-body" id="chatBody" ref={chatBodyRef}>
              {chatMessages.map((msg, index) => (
                <div key={index} className={`chat-msg ${msg.sender === "user" ? "user" : ""}`}>
                  <div className={`chat-avatar ${msg.sender === "user" ? "avatar-user" : "avatar-ai"}`}>
                    {msg.sender === "user" ? "You" : "S"}
                  </div>
                  <div className="chat-bubble">
                    <span dangerouslySetInnerHTML={{ __html: msg.text }}></span>
                    {msg.propertyCardsMini && (
                      <div className="property-cards-mini">
                        {msg.propertyCardsMini.map((prop, idx) => (
                          <div key={idx} className="prop-mini">
                            <div className="prop-mini-price">{prop.price}</div>
                            <div className="prop-mini-loc">{prop.location}</div>
                            <div className="prop-mini-tag">{prop.tag}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isAiTyping && (
                <div className="chat-msg">
                  <div className="chat-avatar avatar-ai">S</div>
                  <div className="chat-bubble">Typing...</div>
                </div>
              )}
            </div>
            <div className="demo-input-bar">
              <input
                type="text"
                className="demo-input"
                placeholder="Ask me anything about properties…"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleChatKeyDown}
              />
              <button className="demo-send" onClick={sendChatMessage} aria-label="Send message">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features" id="features">
        <div className="features-header fade-up">
          <div className="section-label">Core Capabilities</div>
          <h2>Everything a realtor does,<br /><em>powered by AI</em></h2>
        </div>

        <div className="features-grid stagger">
          <div className="feature-card">
            <div className="feature-icon" style={{ background: "rgba(201,168,76,0.1)" }}>🗺️</div>
            <h3>City-Wide Market Intelligence</h3>
            <p>
              Interactive heatmaps showing price per sq.ft., appreciation rates, upcoming infrastructure projects,
              and neighbourhood sentiment — updated in real time.
            </p>
            <div className="feature-tag">→ Hyper-local analytics</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: "rgba(58,140,126,0.1)" }}>🏠+🏢</div>
            <h3>Paired Home + Office Matching</h3>
            <p>
              The only platform that finds your ideal home AND office together — with real commute calculations,
              lifestyle scoring, and neighbourhood compatibility.
            </p>
            <div className="feature-tag">→ Commute-aware AI</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: "rgba(212,113,74,0.1)" }}>📸+🎙️</div>
            <h3>Auto-Generated Listings</h3>
            <p>
              Upload photos and speak voice notes in Hindi or English. SmartSpace generates professional property
              listings with descriptions, pricing, and key highlights instantly.
            </p>
            <div className="feature-tag">→ Multimodal AI</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: "rgba(74,111,165,0.1)" }}>🧠</div>
            <h3>Conversational Property Search</h3>
            <p>
              Chat naturally in English or Hindi. Ask &quot;show me 2BHKs near good schools under ₹80L&quot; and get curated
              results with reasoning, not just a filtered list.
            </p>
            <div className="feature-tag">→ Bilingual AI chat</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: "rgba(196,110,120,0.1)" }}>📊</div>
            <h3>Investment Scoring</h3>
            <p>
              Every listing gets an AI-powered investment score based on rental yield, appreciation potential,
              liquidity, and upcoming development — so you buy smart.
            </p>
            <div className="feature-tag">→ Risk-adjusted returns</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: "rgba(201,168,76,0.1)" }}>📄</div>
            <h3>Zero-Friction Paperwork</h3>
            <p>
              Auto-fill legal documents, generate sale agreements, verify RERA registrations, and track deal
              milestones — your AI handles the paperwork so you don&apos;t have to.
            </p>
            <div className="feature-tag">→ End-to-end lifecycle</div>
          </div>
        </div>
      </section>

      {/* MARKET MAP SECTION */}
      <section className="market-section" id="market">
        <div className="map-viz fade-up">
          <div className="map-grid"></div>
          <div className="map-zones">
            {zones.map((zone, idx) => (
              <div
                key={idx}
                className={`${zone.className} ${activeZone === zone.name ? "active-zone-style" : ""}`}
                onClick={() => handleZoneClick(zone.name, zone.price, zone.sub)}
                style={{ whiteSpace: "pre-line" }}
              >
                {zone.label}
              </div>
            ))}
          </div>
          <div className="map-dot" style={{ top: "38%", left: "32%" }} onClick={() => handleZoneClick("Gurugram", "₹12,400", "Hot Market Sector · ▲ 12.4%")}></div>
          <div className="map-dot" style={{ top: "55%", left: "58%", animationDelay: "0.5s" }} onClick={() => handleZoneClick("Noida", "₹8,100", "Expressway SOHO · ▲ 8.1%")}></div>
          <div className="map-dot" style={{ top: "28%", left: "65%", animationDelay: "1s" }} onClick={() => handleZoneClick("Faridabad", "₹5,200", "Industrial Belt · ▲ 5.2%")}></div>
          <div className="map-dot" style={{ top: "60%", left: "28%", animationDelay: "1.5s" }} onClick={() => handleZoneClick("Dwarka", "₹9,700", "Residential Suburb · ▲ 9.7%")}></div>

          <div className="map-overlay">
            <div className="map-overlay-title">Avg Price / Sq.Ft ({activeZone})</div>
            <div className="map-overlay-val">{avgPrice}</div>
            <div className="map-overlay-sub">{mapOverlaySub}</div>
          </div>

          <div className="map-legend">
            <div className="legend-item">
              <div className="legend-dot" style={{ background: "var(--accent-gold)" }}></div>Hot market
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{ background: "var(--accent-teal)" }}></div>Growing
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{ background: "var(--accent-blue)" }}></div>Stable
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{ background: "var(--accent-warm)" }}></div>Emerging
            </div>
          </div>
        </div>

        <div className="fade-up" style={{ transitionDelay: "0.2s" }}>
          <div className="section-label">Market Intelligence</div>
          <h2>City-wide data,<br /><em>hyperlocal</em> depth</h2>
          <p style={{ color: "var(--light-gray)", fontSize: "16px", lineHeight: 1.8, marginTop: "24px", marginBottom: "40px" }}>
            SmartSpace ingests data from 40+ sources — government registrations, builder launches, metro expansions,
            school ratings, air quality, crime data — and surfaces it as actionable intelligence on an interactive map. Know
            exactly why one sector commands a 30% premium over the next.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "20px", background: "var(--charcoal)", border: "0.5px solid var(--border-light)", borderRadius: "16px" }}>
              <div style={{ width: "40px", height: "40px", background: "rgba(201,168,76,0.15)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", flexShrink: 0 }}>📈</div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--cream)", marginBottom: "2px" }}>Price Appreciation Forecasts</div>
                <div style={{ fontSize: "13px", color: "var(--light-gray)" }}>3-year AI-powered price trajectory per micro-market</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "20px", background: "var(--charcoal)", border: "0.5px solid var(--border-light)", borderRadius: "16px" }}>
              <div style={{ width: "40px", height: "40px", background: "rgba(58,140,126,0.15)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", flexShrink: 0 }}>🏗️</div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--cream)", marginBottom: "2px" }}>Infrastructure Pipeline</div>
                <div style={{ fontSize: "13px", color: "var(--light-gray)" }}>Upcoming metro lines, highways, schools, malls on map</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "20px", background: "var(--charcoal)", border: "0.5px solid var(--border-light)", borderRadius: "16px" }}>
              <div style={{ width: "40px", height: "40px", background: "rgba(74,111,165,0.15)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", flexShrink: 0 }}>📋</div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--cream)", marginBottom: "2px" }}>RERA Registry Integration</div>
                <div style={{ fontSize: "13px", color: "var(--light-gray)" }}>Verified, compliant listings only — fraud detection built in</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MATCHMAKER SECTION */}
      <section id="matchmaker">
        <div className="matchmaker">
          <div className="match-container fade-up">
            <div className="match-header">
              <div>
                <div className="section-label">Lifestyle Matchmaker</div>
                <h2>Find your <em>perfect pair</em> of home + office</h2>
              </div>
              <p style={{ color: "var(--light-gray)", fontSize: "15px", lineHeight: 1.8, paddingTop: "16px" }}>
                The only AI that simultaneously matches your home and workplace — factoring in real commute
                times, school catchments, air quality, social scene, and your lifestyle preferences.
              </p>
            </div>

            <div className="match-form">
              <div className="form-group">
                <label className="form-label">City</label>
                <select className="form-select" value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
                  <option value="Gurugram / NCR">Gurugram / NCR</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Office Location</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Cyber City, Gurgaon"
                  value={officeLocation}
                  onChange={(e) => setOfficeLocation(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Budget (Home)</label>
                <select className="form-select" value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option value="₹50L – ₹80L">₹50L – ₹80L</option>
                  <option value="₹80L – ₹1.2Cr">₹80L – ₹1.2Cr</option>
                  <option value="₹1.2Cr – ₹2Cr">₹1.2Cr – ₹2Cr</option>
                  <option value="₹2Cr+">₹2Cr+</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Max Commute</label>
                <select className="form-select" value={maxCommute} onChange={(e) => setMaxCommute(e.target.value)}>
                  <option value="20 min">20 min</option>
                  <option value="30 min">30 min</option>
                  <option value="45 min">45 min</option>
                  <option value="60 min">60 min</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="form-label">Lifestyle Priorities</label>
                <div className="lifestyle-chips">
                  {prioritiesChips.map((chip, idx) => (
                    <button
                      key={idx}
                      className={`chip ${selectedPriorities.includes(chip) ? "active" : ""}`}
                      onClick={() => togglePriority(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <button
                  className="btn-primary"
                  style={{ width: "100%", justifyContent: "center", borderRadius: "16px", padding: "18px" }}
                  onClick={handleMatchSubmit}
                  disabled={isMatchingLoading}
                >
                  {isMatchingLoading ? "Analyzing Perfect Pair..." : "🔍 Find My Perfect Match"}
                </button>
              </div>
            </div>

            {matchmakerResults && (
              <div className="match-results" id="matchResultsSection">
                <div className="commute-bar">
                  <div className="commute-icon">{matchmakerResults.optimalCommute.icon}</div>
                  <div className="commute-info">
                    <div className="commute-label">{matchmakerResults.optimalCommute.label}</div>
                    <div className="commute-val">{matchmakerResults.optimalCommute.val}</div>
                  </div>
                  <div className="commute-route">
                    <div className="route-dot"></div>
                    {matchmakerResults.optimalCommute.route}
                  </div>
                </div>

                {matchmakerResults.matches.map((match, idx) => (
                  <div key={idx} className="match-card">
                    <div className="match-card-img">
                      {/* Generates placeholder premium visual representations using standard SVGs */}
                      <svg className="property-visual" viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
                        <rect width="300" height="160" fill="#1C1A16" />
                        <rect x="30" y="40" width="240" height="100" rx="4" fill="#2E2B26" />
                        <rect x="50" y="20" width="200" height="130" rx="4" fill="#3A3732" />
                        <rect x="70" y="60" width="50" height="60" rx="2" fill="#2E2B26" />
                        <rect x="140" y="70" width="40" height="50" rx="2" fill="#2E2B26" />
                        <rect x="200" y="60" width="40" height="60" rx="2" fill="#2E2B26" />
                        <rect x="80" y="75" width="30" height="20" rx="1" fill={match.type === "home" ? "rgba(201,168,76,0.3)" : "rgba(58,140,126,0.3)"} />
                        <rect x="150" y="82" width="20" height="15" rx="1" fill={match.type === "home" ? "rgba(201,168,76,0.3)" : "rgba(58,140,126,0.3)"} />
                        <rect x="210" y="75" width="20" height="20" rx="1" fill={match.type === "home" ? "rgba(201,168,76,0.3)" : "rgba(58,140,126,0.3)"} />
                        <rect x="100" y="110" width="100" height="40" rx="0" fill="#1C1A16" />
                        <rect x="130" y="118" width="40" height="32" rx="1" fill="#2E2B26" />
                        <circle cx="240" cy="30" r="12" fill="rgba(201,168,76,0.2)" stroke="rgba(201,168,76,0.5)" strokeWidth="1" />
                        <text x="240" y="33" textAnchor="middle" fill="#C9A84C" fontSize="8" fontFamily="sans-serif">90%+</text>
                      </svg>
                      <div className="match-card-badge" style={{ color: match.badgeColor === "var(--accent-teal)" ? "#3A8C7E" : "#4A6FA5" }}>{match.badge}</div>
                      <div className="match-score">{match.score}</div>
                    </div>
                    <div className="match-card-body">
                      <div className="match-price">{match.title}</div>
                      <div className="match-location">📍 {match.subtitle}</div>
                      <div className="match-meta">
                        {match.specs.map((spec, sIdx) => (
                          <span key={sIdx} className="meta-item">{spec}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* AUTO LISTING SECTION */}
      <section className="listing-section" id="listings">
        <div className="section-label">Auto-Listing Generator</div>
        <h2>Upload a photo.<br />Speak a note. <em>Done.</em></h2>

        <div className="listing-container">
          <div>
            <p style={{ color: "var(--light-gray)", fontSize: "16px", lineHeight: 1.8, marginBottom: "32px" }}>
              SmartSpace transforms your raw photos and voice notes into polished, SEO-optimised property listings
              in seconds — in English or Hindi. No copywriting skills needed.
            </p>

            <div className="upload-zone" onClick={triggerFileSelect}>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                accept="image/*"
                onChange={handleFileChange}
              />
              {filePreview ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <img
                    src={filePreview}
                    alt="Preview"
                    style={{ maxHeight: "120px", borderRadius: "10px", marginBottom: "12px", border: "0.5px solid var(--border-light)" }}
                  />
                  <div className="upload-title">Image Uploaded Successfully</div>
                  <div className="upload-sub">Click again to replace image</div>
                </div>
              ) : (
                <>
                  <div className="upload-icon">📸</div>
                  <div className="upload-title">Upload Property Photos</div>
                  <div className="upload-sub">Drag & drop or click to upload · JPG, PNG, HEIC · Max 50MB</div>
                </>
              )}
              <div style={{ display: "flex", justifyContent: "center", marginTop: "16px" }}>
                <button
                  className="voice-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleVoiceRecording();
                  }}
                  style={{
                    borderColor: voiceActive ? "rgba(196,110,120,0.5)" : "rgba(212,113,74,0.3)",
                    background: voiceActive ? "rgba(196,110,120,0.15)" : "rgba(212,113,74,0.15)",
                  }}
                >
                  <div className="voice-wave" id="vwave">
                    <span style={{ animationPlayState: voiceActive ? "running" : "paused", background: voiceActive ? "#C46E78" : "var(--accent-warm)" }}></span>
                    <span style={{ animationPlayState: voiceActive ? "running" : "paused", background: voiceActive ? "#C46E78" : "var(--accent-warm)" }}></span>
                    <span style={{ animationPlayState: voiceActive ? "running" : "paused", background: voiceActive ? "#C46E78" : "var(--accent-warm)" }}></span>
                    <span style={{ animationPlayState: voiceActive ? "running" : "paused", background: voiceActive ? "#C46E78" : "var(--accent-warm)" }}></span>
                    <span style={{ animationPlayState: voiceActive ? "running" : "paused", background: voiceActive ? "#C46E78" : "var(--accent-warm)" }}></span>
                  </div>
                  {voiceActive ? "Generating from Voice Note..." : "Record Voice Note (EN / HI)"}
                </button>
              </div>
            </div>

            <div style={{ marginTop: "24px", padding: "24px", background: "var(--dark)", border: "0.5px solid var(--border-light)", borderRadius: "20px" }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--light-gray)", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "16px" }}>
                What AI detects automatically:
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {detectedFeatures.map((feat, idx) => (
                  <div key={idx} className="listing-feature">{feat}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="generated-listing">
            <div className="listing-preview-header">
              <div className="listing-preview-title">✨ AI-Generated Listing</div>
              <div className="lang-switch">
                <button className={`lang-btn ${listingLang === "en" ? "active" : ""}`} onClick={() => setListingLang("en")}>EN</button>
                <button className={`lang-btn ${listingLang === "hi" ? "active" : ""}`} onClick={() => setListingLang("hi")}>HI</button>
              </div>
            </div>
            <div className="listing-preview-body">
              {isGenerating ? (
                <div style={{ textAlign: "center", padding: "40px", color: "var(--light-gray)" }}>Analyzing property features and generating description...</div>
              ) : (
                <div>
                  <div className="listing-generated-title">{currentListing.title}</div>
                  <div className="listing-generated-sub">{currentListing.sub}</div>
                  <div className="listing-features-grid">
                    {currentListing.specs.map((spec, idx) => (
                      <div key={idx} className="listing-feature">{spec}</div>
                    ))}
                  </div>
                  <div className="listing-desc">{currentListing.desc}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-it-works" id="how">
        <div className="section-label">Process</div>
        <h2>From conversation to<br /><em>keys in hand</em></h2>

        <div className="steps-container">
          <div className="steps-line"></div>
          <div className="step fade-up">
            <div className="step-num">01</div>
            <div className="step-content">
              <h3>Tell SmartSpace your story</h3>
              <p>Chat in English or Hindi. Share your lifestyle, family needs, budget, and where you work. Our AI
                builds a rich preference profile — not just filters, but your actual life context.</p>
            </div>
          </div>
          <div className="step fade-up">
            <div className="step-num">02</div>
            <div className="step-content">
              <h3>AI analyses the entire city market</h3>
              <p>SmartSpace cross-references 40+ data sources — price registries, metro maps, school rankings, air
                quality, crime data, builder reputation — to find neighbourhoods that truly fit you.</p>
            </div>
          </div>
          <div className="step fade-up">
            <div className="step-num">03</div>
            <div className="step-content">
              <h3>Receive paired home + office matches</h3>
              <p>Get a shortlist of homes and office spaces that work together, with real commute times,
                investment scores, and lifestyle compatibility ratings. Each recommendation comes with clear
                reasoning.</p>
            </div>
          </div>
          <div className="step fade-up">
            <div className="step-num">04</div>
            <div className="step-content">
              <h3>Tour, negotiate, and close — guided by AI</h3>
              <p>SmartSpace helps you prepare for site visits, flags negotiation opportunities, generates legal
                checklist, auto-fills documentation, and tracks your deal through to registration.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="pricing" id="pricing">
        <div className="pricing-header fade-up">
          <div className="section-label">Pricing</div>
          <h2>Simple, <em>transparent</em> pricing</h2>
          <p style={{ color: "var(--light-gray)", fontSize: "16px", marginTop: "16px" }}>No hidden charges. Cancel anytime.</p>
        </div>

        <div className="pricing-grid stagger">
          <div className="price-card">
            <div className="price-plan">Explorer</div>
            <div className="price-amount">Free</div>
            <div className="price-period">forever, no card needed</div>
            <ul className="price-features">
              <li>5 AI property searches/month</li>
              <li>Basic market heatmaps</li>
              <li>City overview analytics</li>
              <li>Chat in English</li>
              <li>2 listing generations</li>
            </ul>
            <a href="#" className="btn-secondary" style={{ width: "100%", justifyContent: "center", borderRadius: "12px" }}>Get Started Free</a>
          </div>

          <div className="price-card featured">
            <div className="price-featured-badge">Most Popular</div>
            <div className="price-plan">Professional</div>
            <div className="price-amount">₹999</div>
            <div className="price-period">per month, billed annually</div>
            <ul className="price-features">
              <li>Unlimited AI searches</li>
              <li>Full paired home + office matching</li>
              <li>Real commute calculations</li>
              <li>Bilingual chat (EN + HI)</li>
              <li>Investment scoring & forecasts</li>
              <li>Unlimited listing generation</li>
              <li>RERA verification integration</li>
            </ul>
            <a href="#" className="btn-primary" style={{ width: "100%", justifyContent: "center", borderRadius: "12px" }}>Start Free Trial</a>
          </div>

          <div className="price-card">
            <div className="price-plan">Enterprise</div>
            <div className="price-amount">Custom</div>
            <div className="price-period">for brokerages & developers</div>
            <ul className="price-features">
              <li>All Professional features</li>
              <li>White-label platform</li>
              <li>Bulk listing management</li>
              <li>API access & webhooks</li>
              <li>Dedicated AI model fine-tuning</li>
              <li>Priority support + SLA</li>
            </ul>
            <a href="#" className="btn-secondary" style={{ width: "100%", justifyContent: "center", borderRadius: "12px" }}>Contact Sales</a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <div className="nav-logo-dot"></div>
              SmartSpace
            </div>
            <p className="footer-desc">
              India&apos;s most intelligent real estate companion. From market analysis to matched
              living — powered by AI, designed for humans.
            </p>
            <div className="footer-badges">
              <div className="badge">🔒 SOC 2 Certified</div>
              <div className="badge">✅ RERA Compliant</div>
            </div>
          </div>
          <div className="footer-col">
            <h4>Product</h4>
            <ul className="footer-links">
              <li><a href="#">Market Maps</a></li>
              <li><a href="#">Home Matcher</a></li>
              <li><a href="#">Listing AI</a></li>
              <li><a href="#">Investment Scores</a></li>
              <li><a href="#">Document AI</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul className="footer-links">
              <li><a href="#">About Us</a></li>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Press</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Cities</h4>
            <ul className="footer-links">
              <li><a href="#">Delhi NCR</a></li>
              <li><a href="#">Mumbai</a></li>
              <li><a href="#">Bengaluru</a></li>
              <li><a href="#">Hyderabad</a></li>
              <li><a href="#">Pune</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-copy">© 2026 SmartSpace Technologies Pvt. Ltd. All rights reserved.</div>
          <div style={{ display: "flex", gap: "24px", fontSize: "13px" }}>
            <a href="#" style={{ color: "var(--mid-gray)", textDecoration: "none" }}>Privacy Policy</a>
            <a href="#" style={{ color: "var(--mid-gray)", textDecoration: "none" }}>Terms of Service</a>
          </div>
        </div>
      </footer>
    </>
  );
}
