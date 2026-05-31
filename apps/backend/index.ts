const server = Bun.serve({
  port: 3001,
  async fetch(request) {
    const url = new URL(request.url);

    // Setup CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // Handle CORS preflight requests
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // Route: POST /api/chat
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json() as { message: string };
        const userMsg = body.message ? body.message.toLowerCase() : "";

        let responseText = "";

        if (userMsg.includes("sector 56") || userMsg.includes("gurgaon") || userMsg.includes("gurugram")) {
          responseText = "Sector 56 Gurugram has seen a massive 12.4% price appreciation in the last 12 months. It's highly connected via the Rapid Metro and contains premium markets. Would you like me to fetch available 3BHK listings there?";
        } else if (userMsg.includes("budget") || userMsg.includes("cr") || userMsg.includes("lakh") || userMsg.includes("price")) {
          responseText = "I see you are filtering by budget. In Gurgaon, DLF Phase 3 and Sector 56 offer great value under ₹1.2 Cr, while Noida Sector 62/137 has options under ₹80L with excellent amenities. What size are you looking for?";
        } else if (userMsg.includes("school") || userMsg.includes("kids") || userMsg.includes("family")) {
          responseText = "For families, proximity to schools is key. Gurugram Sector 50/DLF Phase 2 has top-tier institutions like The Heritage School and DPS within 3km. Would you like to check family-friendly gated communities there?";
        } else if (userMsg.includes("metro") || userMsg.includes("commute") || userMsg.includes("office")) {
          responseText = "Got it, metro access is a high priority. Properties near HUDA City Centre or Rapid Metro stations command a 15% premium but can save you up to 45 minutes in daily commute time. Let's optimize your home-to-office route.";
        } else if (userMsg.includes("noida")) {
          responseText = "Noida is experiencing high growth, especially sectors along the Noida-Greater Noida Expressway (like Sector 137 and 150) which average ₹6,500–₹8,500/sq.ft and feature excellent green spaces. Are you looking for investment or self-use?";
        } else {
          responseText = "Interesting request! SmartSpace AI is analyzing your preferences. Based on NCR market intelligence, I can guide you on price trends, top developers (DLF, Godrej, Sobha), and commute-optimized home-office pairing. Tell me more about your requirements!";
        }

        return new Response(JSON.stringify({ response: responseText }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Invalid JSON input" }), {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      }
    }

    // Route: POST /api/matchmaker
    if (url.pathname === "/api/matchmaker" && request.method === "POST") {
      try {
        const body = await request.json() as {
          city: string;
          officeLocation: string;
          budget: string;
          maxCommute: string;
          priorities: string[];
        };

        const city = body.city || "Gurugram / NCR";
        const officeLocation = body.officeLocation || "Cyber City, Gurugram";
        const budget = body.budget || "₹80L – ₹1.2Cr";
        
        let commuteVal = "22 min door-to-door";
        let route = "Sector 56 → HUDA City Centre → Cyber City";
        let matches = [];

        if (city.includes("Mumbai")) {
          commuteVal = "28 min door-to-door";
          route = "Vashi East → Kurla Inter-link → BKC G-Block";
          matches = [
            {
              type: "home",
              title: "₹1.45 Cr",
              subtitle: "Vashi, Navi Mumbai · 2 BHK",
              score: "96% Match",
              specs: ["2 Beds", "2 Baths", "980 sq.ft"],
              badge: "🏠 Home",
              badgeColor: "var(--accent-teal)",
              visualType: "mumbai_home"
            },
            {
              type: "office",
              title: "Rent: ₹85k/mo",
              subtitle: "BKC Office Plaza, Mumbai",
              score: "92% Match",
              specs: ["Plug & Play", "Grade A", "1,200 sq.ft"],
              badge: "🏢 Office Zone",
              badgeColor: "var(--accent-blue)",
              visualType: "mumbai_office"
            }
          ];
        } else if (city.includes("Bengaluru")) {
          commuteVal = "32 min door-to-door";
          route = "Whitefield Metro → Hoodi → ORR Tech Park";
          matches = [
            {
              type: "home",
              title: "₹1.15 Cr",
              subtitle: "Whitefield, Bengaluru · 3 BHK",
              score: "97% Match",
              specs: ["3 Beds", "3 Baths", "1,550 sq.ft"],
              badge: "🏠 Home",
              badgeColor: "var(--accent-teal)",
              visualType: "blr_home"
            },
            {
              type: "office",
              title: "Rent: ₹75k/mo",
              subtitle: "Outer Ring Road (ORR) Offices",
              score: "95% Match",
              specs: ["Co-working", "Premium", "900 sq.ft"],
              badge: "🏢 Office Zone",
              badgeColor: "var(--accent-blue)",
              visualType: "blr_office"
            }
          ];
        } else if (city.includes("Hyderabad")) {
          commuteVal = "18 min door-to-door";
          route = "Gachibowli → HITEC City Metro → Mindspace";
          matches = [
            {
              type: "home",
              title: "₹1.25 Cr",
              subtitle: "Gachibowli, Hyderabad · 3 BHK",
              score: "95% Match",
              specs: ["3 Beds", "3 Baths", "1,600 sq.ft"],
              badge: "🏠 Home",
              badgeColor: "var(--accent-teal)",
              visualType: "hyd_home"
            },
            {
              type: "office",
              title: "Rent: ₹60k/mo",
              subtitle: "Mindspace Tech Park, HITEC City",
              score: "93% Match",
              specs: ["Modern Desk", "High Speed", "1,000 sq.ft"],
              badge: "🏢 Office Zone",
              badgeColor: "var(--accent-blue)",
              visualType: "hyd_office"
            }
          ];
        } else {
          // Default Gurgaon / NCR
          commuteVal = "22 min door-to-door";
          route = "Sector 56 → HUDA City Centre → Cyber City";
          matches = [
            {
              type: "home",
              title: "₹98.5 Lac",
              subtitle: "Sector 56, Gurugram · 3 BHK",
              score: "98% Match",
              specs: ["3 Beds", "2 Baths", "1,450 sq.ft"],
              badge: "🏠 Home",
              badgeColor: "var(--accent-teal)",
              visualType: "ncr_home"
            },
            {
              type: "office",
              title: "₹1.09 Cr",
              subtitle: "DLF Phase 2, Gurugram · 3 BHK",
              score: "94% Match",
              specs: ["3 Beds", "2 Baths", "1,620 sq.ft"],
              badge: "🏢 Office Zone",
              badgeColor: "var(--accent-blue)",
              visualType: "ncr_office"
            }
          ];
        }

        return new Response(JSON.stringify({
          optimalCommute: {
            icon: "🚇",
            label: "Optimal commute route found",
            val: commuteVal,
            route: route
          },
          matches: matches
        }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Invalid JSON input" }), {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      }
    }

    // Route: POST /api/generate-listing
    if (url.pathname === "/api/generate-listing" && request.method === "POST") {
      try {
        let isImageUploaded = false;
        let voiceInput = "";

        // Check if multipart form data is used
        const contentType = request.headers.get("content-type") || "";
        if (contentType.includes("multipart/form-data")) {
          const formData = await request.formData();
          const file = formData.get("file");
          voiceInput = (formData.get("voiceInput") as string) || "";
          if (file && (file as File).size > 0) {
            isImageUploaded = true;
          }
        } else {
          // Fallback to JSON
          const body = await request.json() as { fileUploaded?: boolean; voiceInput?: string };
          isImageUploaded = !!body.fileUploaded;
          voiceInput = body.voiceInput || "";
        }

        // Generate response features and listing text
        const detectedFeatures = [
          "Room dimensions & layout (3BHK, spacious layout)",
          isImageUploaded ? "Natural lighting quality (Excellent, south-facing windows detected)" : "Natural lighting quality (Optimized based on regional stats)",
          isImageUploaded ? "Furnishing & fixtures (Modular setup, premium tiles)" : "Furnishing & fixtures (Semi-furnished)",
          "Floor & wall materials (Verified marble floorings)",
          "View quality & direction (Balcony overlooking city skyline)",
          "Condition assessment (Ready to move, RERA verified)"
        ];

        const enListing = {
          title: "Luminous 3BHK with City Views — Premium Living in Sector 56",
          sub: "📍 Sector 56, Gurugram · ₹98.5 Lac · RERA Verified · DLF Approved",
          specs: [
            "3 Bedrooms, 2 Bathrooms",
            "1,450 sq.ft carpet area",
            "South-facing, ample light",
            "Modular kitchen included",
            "Covered parking × 2",
            "24/7 security + CCTV"
          ],
          desc: "A rare opportunity to own a meticulously maintained 3BHK apartment in the heart of Sector 56, Gurugram. The south-facing unit receives abundant natural light throughout the day. The spacious living room opens to a private balcony with unobstructed skyline views. The modular kitchen features premium countertops and ample storage. Walking distance to HUDA City Centre metro, top-rated schools, and premium retail."
        };

        const hiListing = {
          title: "सेक्टर 56 में शानदार 3BHK — प्रीमियम लिविंग",
          sub: "📍 सेक्टर 56, गुरुग्राम · ₹98.5 लाख · RERA वेरिफाइड",
          specs: [
            "3 बेडरूम, 2 बाथरूम",
            "1,450 वर्ग फुट कारपेट एरिया",
            "दक्षिण मुखी, भरपूर रोशनी",
            "मॉड्यूलर किचन शामिल",
            "2 कवर्ड पार्किंग",
            "24/7 सुरक्षा + CCTV"
          ],
          desc: "गुरुग्राम के सेक्टर 56 में एक बेहतरीन 3BHK अपार्टमेंट खरीदने का अवसर। दक्षिण मुखी यूनिट में पूरे दिन प्राकृतिक रोशनी रहती है। विशाल लिविंग रूम एक निजी बालकनी से जुड़ा है जहाँ से शहर का नज़ारा दिखता है। मॉड्यूलर किचन में प्रीमियम काउंटरटॉप और भरपूर स्टोरेज है। HUDA सिटी सेंटर मेट्रो, स्कूल और मार्केट तक पैदल दूरी।"
        };

        return new Response(JSON.stringify({
          detectedFeatures: detectedFeatures,
          en: enListing,
          hi: hiListing
        }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Failed to generate listing" }), {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        });
      }
    }

    // Default route
    return new Response(JSON.stringify({ message: "Welcome to SmartSpace Bun Backend APIs!" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  },
});

console.log(`SmartSpace Backend listening on localhost:${server.port}`);