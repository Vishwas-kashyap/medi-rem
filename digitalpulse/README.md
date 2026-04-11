# DigitalPulse

AI-powered lead generation for freelancers. Find local businesses with no digital presence, generate personalized outreach messages, and protect your payments.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## API Keys (to activate AI features)

### Claude API (for AI message generation)
1. Go to https://console.anthropic.com
2. Create an API key
3. Open `src/services/claude.js`
4. Replace `'YOUR_API_KEY_HERE'` with your key

### Google Places API (for real business data)
1. Go to https://console.cloud.google.com
2. Enable: Maps JavaScript API + Places API
3. Create an API key
4. Replace mock data in `src/services/data.js` with real Places API calls

## Demo Login
- Email: demo@digitalpulse.ai
- Password: demo123

Or use any email + any password (4+ chars)

## Features
- Landing page with dark/light theme
- Login / Signup
- AI onboarding (5-step preference survey)
- Lead search with area, radius, business type, score filter
- Business cards with opportunity scores
- AI outreach message generator (WhatsApp ready)
- AI contract generator
- Escrow payment calculator
- Batch send to WhatsApp
- Freelancer ecosystem page

## Tech Stack
- React 18 + Vite
- No CSS frameworks (pure CSS variables)
- Claude API (Anthropic)
- Google Places API (ready to integrate)
- Fonts: Fraunces + DM Sans
