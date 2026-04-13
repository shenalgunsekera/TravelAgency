import { NextRequest, NextResponse } from 'next/server';

interface Message { role: string; content: string; }

// Auto-reply rules — checked in order, first match wins
const RULES: { keywords: RegExp; reply: string }[] = [
  {
    keywords: /\b(package|tour|offer|deal|option|available)\b/i,
    reply: "We offer a range of Sri Lanka packages from **Cultural Heritage** (7 days, from $490) to **Grand Island Tour** (14 days, from $1,890). Each can be fully customised. Would you like details on a specific type of trip — cultural, beach, wildlife, or adventure?",
  },
  {
    keywords: /\b(price|cost|how much|pricing|budget|expensive|cheap|afford)\b/i,
    reply: "Our packages range from **$490 to $2,890 per person**, depending on duration and style. Custom itineraries are available for any budget. Would you like a rough quote? Just tell us how many days and your travel style.",
  },
  {
    keywords: /\b(book|booking|reserve|reservation|how to book|purchase|buy)\b/i,
    reply: "Booking is easy! Browse our packages, select your preferred one, choose your dates and group size, and complete the secure checkout. A confirmation email arrives instantly and our team follows up within 24 hours to personalise your trip.",
  },
  {
    keywords: /\b(best time|when to visit|weather|season|monsoon|climate|rain)\b/i,
    reply: "The **best overall time** to visit Sri Lanka is **December–March** for the west and south coasts (Galle, Mirissa, Colombo). For the east coast (Trincomalee, Arugam Bay), **May–September** is ideal. The hill country (Ella, Kandy) is beautiful year-round!",
  },
  {
    keywords: /\b(visa|passport|entry|requirement|eta|document)\b/i,
    reply: "Most nationalities need an **ETA (Electronic Travel Authorisation)** which you can get online at eta.gov.lk before travel — it costs around $50 and is approved within minutes. EU, UK, US, and Australian passport holders are eligible. Want me to list the exact countries?",
  },
  {
    keywords: /\b(sigiriya|ella|galle|kandy|yala|mirissa|trinco|colombo|polonnaruwa|dambulla|nuwara|arugam)\b/i,
    reply: "Sri Lanka is packed with incredible destinations! **Sigiriya** (ancient rock fortress), **Ella** (scenic hills & Nine Arch Bridge), **Galle** (colonial fort & beach), **Yala** (leopard safari), and **Kandy** (Temple of the Tooth) are our most popular. Which region interests you most?",
  },
  {
    keywords: /\b(wildlife|safari|leopard|elephant|whale|bird|animal|nature)\b/i,
    reply: "Sri Lanka is a wildlife paradise! **Yala National Park** has the world's highest leopard density. **Udawalawe** is perfect for elephant herds. **Mirissa** offers blue whale watching (December–April). All our wildlife packages include expert naturalist guides.",
  },
  {
    keywords: /\b(beach|swim|surf|ocean|coast|sea|water|snorkel|dive)\b/i,
    reply: "Sri Lanka's beaches are world-class! **Mirissa** and **Unawatuna** for snorkelling and whale watching; **Arugam Bay** for surfing (May–October); **Trincomalee** for crystal-clear diving. Most are included in our coastal and grand tour packages.",
  },
  {
    keywords: /\b(food|eat|cuisine|restaurant|dish|meal|curry|rice)\b/i,
    reply: "Sri Lankan cuisine is amazing — aromatic curries, hoppers, kottu roti, and fresh seafood. All our packages include breakfast and select meals. We can accommodate vegetarian, vegan, and allergy requirements — just let us know when booking!",
  },
  {
    keywords: /\b(custom|customise|customize|tailor|personal|private|specific|own|plan)\b/i,
    reply: "Absolutely! All our itineraries are **fully customisable**. Tell us your travel dates, budget, interests (beach, culture, wildlife, adventure), and group size — our team will craft a personalised itinerary just for you. Would you like to start planning?",
  },
  {
    keywords: /\b(contact|phone|email|call|speak|talk|human|agent|person|team)\b/i,
    reply: "Our team is happy to help directly! You can reach us at **hello@serendibtravel.com** or call **+94 11 200 0000** (Mon–Sat, 9am–6pm Sri Lanka time). Or keep chatting — I'll flag your message for our team to follow up shortly.",
  },
  {
    keywords: /\b(hello|hi|hey|good morning|good afternoon|good evening|greetings)\b/i,
    reply: "Hello! Welcome to Serendib Travel 🌿 I'm Seren, your Sri Lanka travel guide. Are you looking to explore our tour packages, get travel advice, or plan a custom trip?",
  },
  {
    keywords: /\b(thank|thanks|thank you|appreciated|great|awesome|perfect|helpful)\b/i,
    reply: "You're very welcome! If you have any more questions or are ready to start planning your Sri Lanka adventure, I'm here. Feel free to ask anything!",
  },
];

const FALLBACK = "Thanks for your message! Our travel team will get back to you shortly with a personalised response. In the meantime, you can also reach us at **hello@serendibtravel.com**.";

function autoReply(userMessage: string): string | null {
  for (const rule of RULES) {
    if (rule.keywords.test(userMessage)) return rule.reply;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const { messages }: { messages: Message[] } = await req.json();
  const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')?.content ?? '';

  // Try Gemini first if key is available
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'your_gemini_api_key') {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: 'You are Seren, a friendly travel assistant for Serendib Travel, a Sri Lanka travel agency. Keep responses to 2-3 sentences. Packages range from $490–$2,890. Best time to visit: Dec–Mar for south/west, May–Sep for east coast.' }] },
            contents: messages.map((m: Message) => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content }],
            })),
            generationConfig: { temperature: 0.7, maxOutputTokens: 300 },
          }),
        }
      );
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return NextResponse.json({ reply: text });
    } catch { /* fall through to auto-reply */ }
  }

  // Smart keyword auto-reply
  const reply = autoReply(lastUserMsg) ?? FALLBACK;
  return NextResponse.json({ reply });
}
