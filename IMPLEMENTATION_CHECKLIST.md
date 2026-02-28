# FAHM AI: Growth Implementation Checklist

## Pre-Launch Setup (Week 0)

### Technical Infrastructure
- [x] Referral system database schema deployed
- [x] User profiles with auto-generated referral codes
- [x] Ambassador tracking system
- [x] Viral share tracking
- [x] University leaderboard infrastructure
- [x] Onboarding flow component
- [x] Growth analytics dashboard

### Immediate To-Do
- [ ] Integrate OnboardingFlow into main app (Dashboard.tsx)
- [ ] Add ReferralShare component to user dashboard
- [ ] Display UniversityLeaderboard on landing page
- [ ] Add GrowthAnalytics to admin panel
- [ ] Test referral code generation on signup
- [ ] Test share URL tracking
- [ ] Create SQL function for weekly growth report
- [ ] Set up automated university stats updates (cron job)

### Content Preparation
- [ ] Design WhatsApp share templates (3 variations)
- [ ] Create Instagram story templates (Canva)
- [ ] Write TikTok video scripts (10 ideas)
- [ ] Prepare founder story content
- [ ] Design QR code stickers (print-ready PDF)
- [ ] Create campus flyer design
- [ ] Write ambassador welcome packet

---

## Phase 1: Foundation (Days 1-30)

### Week 1: Ambassador Recruitment
- [ ] Create ambassador application form (Google Forms/Typeform)
- [ ] Post in university Facebook groups
- [ ] Reach out to student organization leaders
- [ ] Interview and select 5 founding ambassadors
- [ ] Create private WhatsApp group for ambassadors
- [ ] Host kickoff video call with ambassadors
- [ ] Send first stipend payment (500 DA)

### Week 2: Campus Activation
- [ ] Print 5,000 QR code stickers (1,000 per campus)
- [ ] Distribute stickers to ambassadors
- [ ] Launch first WhatsApp status campaign
- [ ] Join 20 Facebook study groups
- [ ] Post first campus guerrilla marketing photos
- [ ] Track QR code scans with analytics

### Week 3: Organic Growth Push
- [ ] Ambassadors share in personal networks
- [ ] Monitor referral conversions
- [ ] Adjust messaging based on feedback
- [ ] Launch first Instagram posts
- [ ] Create TikTok account
- [ ] Post first 3 TikTok videos

### Week 4: Week 4 Checkpoint
- [ ] Review analytics: 500 users achieved?
- [ ] Calculate K-factor (target: 0.3+)
- [ ] Survey first 100 users for feedback
- [ ] Identify top-performing ambassadors
- [ ] Plan Phase 2 scaling

**Target Metrics:**
- 500 signups
- 10% activation rate (50 users uploaded docs)
- K-factor: 0.3
- 5 active ambassadors

---

## Phase 2: Acceleration (Days 31-60)

### Week 5: Ambassador Scaling
- [ ] Recruit 15 new ambassadors (20 total)
- [ ] Expand to new universities (target: 15 total)
- [ ] Launch weekly leaderboard competition
- [ ] Create ambassador toolkit (graphics, templates)
- [ ] Schedule weekly ambassador sync calls

### Week 6: Viral Features Launch
- [ ] Deploy share-to-unlock feature
- [ ] Enable results screenshot generator
- [ ] Add exam countdown notifications
- [ ] Test WhatsApp share tracking
- [ ] Monitor viral coefficient improvements

### Week 7: Influencer Partnerships
- [ ] Research student micro-influencers (10K-50K followers)
- [ ] Reach out to 10 influencers
- [ ] Negotiate deals (10,000 DA per video)
- [ ] Provide influencer accounts and scripts
- [ ] Schedule first 3 sponsored posts

### Week 8: Content Blitz
- [ ] Post 3 TikTok videos per week
- [ ] Launch Instagram Reels (2 per week)
- [ ] Share university leaderboard updates
- [ ] Feature top ambassadors on social media
- [ ] Run first Facebook ad campaign (50,000 DA budget)

**Week 8 Checkpoint:**
- [ ] Review analytics: 3,000 users achieved?
- [ ] K-factor: 0.8+
- [ ] 50,000 TikTok views
- [ ] 20% activation rate

---

## Phase 3: Explosion (Days 61-90)

### Week 9: University Competition Launch
- [ ] Announce university leaderboard publicly
- [ ] Promote on social media and landing page
- [ ] Weekly prize announcements
- [ ] Create competition hashtag #FAHMChallenge
- [ ] Track university rankings daily

### Week 10: WhatsApp Group Integration
- [ ] Develop WhatsApp bot for group integration
- [ ] Deploy bot to 50 study groups
- [ ] Monitor bot engagement
- [ ] Adjust bot responses based on feedback
- [ ] Target 100 groups by end of week

### Week 11: Exam Season Preparation
- [ ] Identify exam dates for major universities
- [ ] Prepare "Free Premium Week" campaign
- [ ] Design exam survival kit content
- [ ] Schedule push notifications
- [ ] Plan campus study night events

### Week 12: Final Push
- [ ] Launch Free Premium Week
- [ ] Host 10 campus study night events
- [ ] Send press releases to media
- [ ] Founder interviews on radio/podcasts
- [ ] Final WhatsApp blast from ambassadors
- [ ] Run retargeting ads (100,000 DA budget)

**Week 12 Final Goal:**
- [ ] 10,000 users achieved
- [ ] K-factor: 1.2+ (viral loop)
- [ ] 35% activation rate
- [ ] 40% 30-day retention
- [ ] 200,000+ social media reach
- [ ] Featured in 3+ media outlets

---

## Technical Integration Steps

### 1. Add Onboarding to Dashboard
```tsx
// In Dashboard.tsx
import OnboardingFlow from './components/OnboardingFlow'

const [showOnboarding, setShowOnboarding] = useState(false)

useEffect(() => {
  checkOnboardingStatus()
}, [user])

const checkOnboardingStatus = async () => {
  const { data } = await supabase
    .from('user_profiles')
    .select('university')
    .eq('user_id', user?.id)
    .single()

  if (!data?.university) {
    setShowOnboarding(true)
  }
}

return (
  <>
    {showOnboarding && (
      <OnboardingFlow onComplete={() => setShowOnboarding(false)} />
    )}
    {/* rest of dashboard */}
  </>
)
```

### 2. Add Referral Share to Dashboard
```tsx
// In Dashboard.tsx
import ReferralShare from './components/ReferralShare'

// Add in dashboard layout
<div className="grid md:grid-cols-2 gap-6">
  <DocumentUpload />
  <ReferralShare />
</div>
```

### 3. Add Leaderboard to Landing Page
```tsx
// In LandingPage.tsx
import UniversityLeaderboard from './components/UniversityLeaderboard'

// Add section before pricing
<section className="py-20 px-4 bg-white">
  <div className="max-w-6xl mx-auto">
    <UniversityLeaderboard />
  </div>
</section>
```

### 4. Create SQL Function for Weekly Growth
```sql
CREATE OR REPLACE FUNCTION get_weekly_growth()
RETURNS TABLE(week TEXT, signups INTEGER) AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(DATE_TRUNC('week', created_at), 'YYYY-MM-DD') as week,
    COUNT(*)::INTEGER as signups
  FROM user_profiles
  WHERE created_at > NOW() - INTERVAL '12 weeks'
  GROUP BY DATE_TRUNC('week', created_at)
  ORDER BY week DESC;
END;
$$ LANGUAGE plpgsql;
```

### 5. Set Up Automated University Stats Update
```sql
-- Create cron job to update stats hourly
SELECT cron.schedule(
  'update-university-stats',
  '0 * * * *', -- Every hour
  $$ SELECT update_university_stats(); $$
);
```

---

## Marketing Assets Needed

### Print Materials
- [ ] QR code stickers (5cm x 5cm)
- [ ] A4 flyers for bulletin boards
- [ ] A5 handouts for study nights
- [ ] Banner for events (2m x 1m)

### Digital Assets
- [ ] WhatsApp status templates (9:16)
- [ ] Instagram story templates (1080x1920)
- [ ] TikTok video thumbnails
- [ ] Facebook cover images
- [ ] Email signature graphics

### Video Content Scripts
- [ ] "Before/After transformation" (15s)
- [ ] "3 ways FAHM saved my grade" (30s)
- [ ] "POV: Exam tomorrow" (15s)
- [ ] Founder story interview (90s)
- [ ] Student testimonials (30s each, 5 students)

---

## Budget Allocation Tracking

| Item | Budgeted | Spent | Remaining |
|------|----------|-------|-----------|
| Ambassadors | 180,000 DA | 0 DA | 180,000 DA |
| Print Materials | 100,000 DA | 0 DA | 100,000 DA |
| Influencers | 150,000 DA | 0 DA | 150,000 DA |
| Events | 300,000 DA | 0 DA | 300,000 DA |
| Rewards | 200,000 DA | 0 DA | 200,000 DA |
| Prizes | 150,000 DA | 0 DA | 150,000 DA |
| PR/Media | 50,000 DA | 0 DA | 50,000 DA |
| Ads | 200,000 DA | 0 DA | 200,000 DA |
| Misc | 70,000 DA | 0 DA | 70,000 DA |
| **TOTAL** | **1,400,000 DA** | **0 DA** | **1,400,000 DA** |

---

## Key Contact Information

### Universities to Target (Phase 1)
1. USTHB - Algiers
2. Université d'Alger 1 - Algiers
3. Université Constantine 1 - Constantine
4. ESI (École Nationale Supérieure d'Informatique) - Algiers
5. École Polytechnique - Algiers

### Universities to Target (Phase 2)
6. Université d'Oran 1 - Oran
7. Université Sétif 1 - Sétif
8. Université Tizi Ouzou - Tizi Ouzou
9. Université Béjaïa - Béjaïa
10. Université Batna 1 - Batna
11. Université Biskra - Biskra
12. Université Tlemcen - Tlemcen
13. Université Blida 1 - Blida
14. Université Annaba - Annaba
15. Université Ouargla - Ouargla

### Media Contacts for PR
- El Watan: redaction@elwatan.com
- TSA (Tout sur l'Algérie): contact@tsa-algerie.com
- Dzair Daily: contact@dzairdaily.com
- Radio Algeria: contact@radioalgerie.dz
- Ennahar TV: contact@ennaharonline.com

---

## Daily Operations Checklist

### Daily (Mon-Fri)
- [ ] Check analytics dashboard
- [ ] Monitor ambassador WhatsApp group
- [ ] Respond to user support queries
- [ ] Track referral conversions
- [ ] Post on social media (1-2 posts)
- [ ] Review and approve ambassador content

### Weekly
- [ ] Ambassador sync call (1 hour)
- [ ] Update university leaderboard
- [ ] Send ambassador performance report
- [ ] Pay ambassador stipends
- [ ] Review and adjust ad campaigns
- [ ] Analyze growth metrics vs targets

### Monthly
- [ ] Calculate and award leaderboard prizes
- [ ] Survey user satisfaction
- [ ] Review and optimize pricing
- [ ] Plan next month's content calendar
- [ ] Financial review and budget adjustment

---

## Success Indicators

### Green Flags (Keep Going)
- K-factor increasing week over week
- Organic signups > paid signups
- High engagement in WhatsApp groups
- Positive user feedback and testimonials
- Ambassadors actively recruiting

### Red Flags (Need Adjustment)
- K-factor decreasing or stagnant
- High churn rate (>70% Day 7)
- Low activation rate (<15%)
- Ambassador complaints or inactivity
- Negative social media sentiment

---

## Emergency Contingency Plans

### If Growth Stalls
1. Double down on top-performing channels
2. Increase referral rewards temporarily
3. Launch flash campaign (24-hour free premium)
4. Host emergency campus events
5. Boost social media ad spend

### If Budget Overruns
1. Reduce ambassador count to top performers
2. Pause influencer partnerships
3. Focus on organic growth tactics
4. Delay campus events to next phase
5. Seek early revenue from premium conversions

### If Competitors Emerge
1. Emphasize local Algerian identity
2. Double down on Darija explanations
3. Accelerate feature development
4. Lock in ambassadors with long-term contracts
5. Build strong brand loyalty through community

---

## Post-90-Day Next Steps

After reaching 10,000 users:

1. **Monetization Focus**
   - Optimize free-to-paid conversion
   - Target: 10% conversion = 1,000 paying users
   - Revenue goal: $10,000 MRR

2. **Geographic Expansion**
   - Launch in Tunisia (similar market)
   - Launch in Morocco (French + Arabic)
   - Target: +5,000 users per country

3. **Product Evolution**
   - Add auto-summarization feature
   - Build flashcard generator
   - Create study group features
   - Mobile app development

4. **B2B Strategy**
   - Partner with universities as official tool
   - Offer institutional licenses
   - White-label for tutoring centers

5. **Scale Operations**
   - Hire growth manager
   - Expand ambassador program to 50+
   - Professional content production team
   - Dedicated customer support

---

**Ready to execute. Let's build a unicorn. 🦄🚀**
