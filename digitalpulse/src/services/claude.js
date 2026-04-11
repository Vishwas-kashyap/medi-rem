// Claude API integration
// Replace ANTHROPIC_API_KEY with your actual key from console.anthropic.com

const ANTHROPIC_API_KEY = 'YOUR_API_KEY_HERE'

export async function generateOutreachMessage({ business, tone, freelancerName }) {
  const toneMap = {
    'Friendly & Conversational': 'warm, friendly, and conversational — like texting a neighbour',
    'Professional & Formal': 'professional and formal — respectful business language',
    'Direct & Brief': 'very direct and brief — get to the point in 3 lines',
    'Enthusiastic & Engaging': 'enthusiastic and engaging — high energy, exciting',
  }

  const toneDesc = toneMap[tone] || 'friendly and professional'

  const prompt = `You are a freelance web developer reaching out to a local business owner in India via WhatsApp.

Business Details:
- Name: ${business.name}
- Type: ${business.type}
- Location: ${business.area}
- Google Rating: ${business.rating} stars (${business.reviews} reviews)
- Has Website: ${business.website ? 'Yes - ' + business.website : 'No'}
- Has Instagram: ${business.instagram ? 'Yes - ' + business.instagram : 'No'}
- Opportunity Score: ${business.score}/100 (higher = more opportunity)

Your name: ${freelancerName || 'a web developer'}

Write a short, personalized WhatsApp cold message in a ${toneDesc} tone.

Rules:
- Max 80 words
- Mention their specific business name
- Reference their Google rating if it's good (4.0+)
- Point out the specific gap (no website, no Instagram, etc.)
- Offer something specific (free demo, affordable website, etc.)
- End with a soft call to action
- Use line breaks for WhatsApp formatting
- Do NOT use markdown, asterisks, or hashtags
- Write in English

Only output the message. Nothing else.`

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) throw new Error('API error')
    const data = await response.json()
    return data.content[0].text
  } catch (err) {
    // Fallback message if API key not set
    return generateFallbackMessage(business, freelancerName)
  }
}

export async function generateContract({ business, freelancerName, projectType, amount }) {
  const prompt = `Generate a simple, professional freelance project contract between:
- Freelancer: ${freelancerName || 'Freelancer'}
- Client: ${business.name} (${business.area})
- Project: ${projectType || 'Website Development'}
- Amount: ₹${amount || '15,000'}

Include: scope, timeline (2 weeks), payment terms (50% upfront via escrow, 50% on delivery), revision policy (2 rounds), ownership rights.

Keep it simple, under 300 words, in plain English. Format with clear sections.`

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) throw new Error('API error')
    const data = await response.json()
    return data.content[0].text
  } catch (err) {
    return `FREELANCE PROJECT CONTRACT

Freelancer: ${freelancerName || 'Freelancer'}
Client: ${business.name}
Project: ${projectType || 'Website Development'}
Amount: ₹${amount || '15,000'}

SCOPE: Design and develop a professional website including: homepage, about, services, contact page, and mobile responsiveness.

TIMELINE: 14 days from project start date.

PAYMENT: 50% (₹${Math.floor((amount || 15000) / 2)}) upfront via DigitalPulse Escrow. Remaining 50% on final delivery and approval.

REVISIONS: 2 rounds of revisions included. Additional revisions billed at ₹500/hour.

OWNERSHIP: Full ownership of the website transfers to client upon final payment.

Both parties agree to the above terms.

______________________    ______________________
Freelancer Signature       Client Signature
Date: ___________          Date: ___________`
  }
}

function generateFallbackMessage(business, freelancerName) {
  const hasWebsite = !!business.website
  const hasIG = !!business.instagram

  if (!hasWebsite && !hasIG) {
    return `Hi ${business.name}! 👋

I came across your business in ${business.area} — your Google rating of ${business.rating}⭐ is impressive!

I noticed you don't have a website or social media presence yet. A simple website could help you get online orders and reach many more customers in your area.

I build affordable websites for local businesses. Would you be open to a free 15-minute demo?`
  } else if (!hasWebsite) {
    return `Hi ${business.name}! 👋

Found you on Google and loved your ${business.rating}⭐ rating — you clearly do great work!

You have a nice Instagram presence but no website yet. A website would let customers book/order directly and really level up your online presence.

I specialize in websites for local businesses. Interested in a free consultation?`
  } else {
    return `Hi ${business.name}! 👋

Your online presence looks good — but I noticed a few areas where you could get more customers with some digital improvements.

I help local businesses like yours maximize their online reach. Would you be open to a quick free audit?`
  }
}
