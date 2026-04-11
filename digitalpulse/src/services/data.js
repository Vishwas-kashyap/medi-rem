// Mock business data — replace with real Google Places API calls
export const MOCK_BUSINESSES = [
  { id: 1, name: 'Sharma Sweet Shop', type: 'Food & Beverage', rating: 4.5, reviews: 312, phone: '+919876543210', area: 'Sector 17, Chandigarh', website: null, instagram: null, lat: 30.7414, lng: 76.7784, score: 92 },
  { id: 2, name: 'Priya Tailors', type: 'Retail', rating: 4.2, reviews: 87, phone: '+919812345678', area: 'Lajpat Nagar, Delhi', website: null, instagram: '@priyatailors', lat: 28.5672, lng: 77.2437, score: 74 },
  { id: 3, name: 'Dr. Ravi Dental Clinic', type: 'Healthcare', rating: 4.8, reviews: 204, phone: '+919988776655', area: 'Koramangala, Bangalore', website: 'ravidental.in', instagram: null, lat: 12.9352, lng: 77.6245, score: 30 },
  { id: 4, name: 'Green Leaf Café', type: 'Food & Beverage', rating: 4.1, reviews: 156, phone: '+919765432100', area: 'Bandra West, Mumbai', website: null, instagram: null, lat: 19.0596, lng: 72.8295, score: 95 },
  { id: 5, name: 'Wellness Yoga Studio', type: 'Fitness', rating: 4.7, reviews: 98, phone: '+919876001122', area: 'Jubilee Hills, Hyderabad', website: null, instagram: '@wellnessyoga', lat: 17.4318, lng: 78.4071, score: 68 },
  { id: 6, name: 'Mehta Hardware', type: 'Retail', rating: 3.9, reviews: 43, phone: '+919887766554', area: 'C.G. Road, Ahmedabad', website: null, instagram: null, lat: 23.0395, lng: 72.5622, score: 97 },
  { id: 7, name: 'Sunrise Guest House', type: 'Hospitality', rating: 4.3, reviews: 72, phone: '+919776655443', area: 'Pushkar, Rajasthan', website: null, instagram: null, lat: 26.4890, lng: 74.5511, score: 88 },
  { id: 8, name: 'TechFix Mobile Repair', type: 'Services', rating: 4.0, reviews: 185, phone: '+919998887776', area: 'T. Nagar, Chennai', website: null, instagram: null, lat: 13.0418, lng: 80.2341, score: 90 },
  { id: 9, name: 'Aroma Spa & Salon', type: 'Beauty', rating: 4.6, reviews: 267, phone: '+919876543000', area: 'Salt Lake, Kolkata', website: 'aromaspa.in', instagram: '@aromaspa', lat: 22.5726, lng: 88.4136, score: 15 },
  { id: 10, name: 'Gupta Coaching Classes', type: 'Education', rating: 4.4, reviews: 134, phone: '+919765000123', area: 'Civil Lines, Jaipur', website: null, instagram: null, lat: 26.9124, lng: 75.7873, score: 86 },
]

export const BUSINESS_TYPES = [
  'All Types', 'Food & Beverage', 'Retail', 'Healthcare', 'Fitness',
  'Beauty', 'Education', 'Hospitality', 'Services', 'Real Estate',
]

export const RADIUS_OPTIONS = [
  { label: '500m', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
]

export function filterBusinesses({ businesses, type, radius, minScore, maxScore }) {
  return businesses.filter(b => {
    if (type && type !== 'All Types' && b.type !== type) return false
    if (b.score < minScore || b.score > maxScore) return false
    return true
  })
}

export function getDigitalScore(business) {
  if (business.website && business.instagram) return 'strong'
  if (business.website || business.instagram) return 'partial'
  return 'none'
}

export function getScoreColor(score) {
  if (score >= 75) return 'var(--red)'
  if (score >= 40) return '#E8A020'
  return 'var(--green)'
}

export function getScoreLabel(score) {
  if (score >= 75) return 'High Opportunity'
  if (score >= 40) return 'Medium Opportunity'
  return 'Low Opportunity'
}
