import type { Question } from '../../types'

export const HOSPITALITY_QUESTIONS: Question[] = [
  // ---------------------------------------------------------------------------
  // Customer service & hospitality (10)
  // ---------------------------------------------------------------------------
  {
    id: 'hosp-1',
    topic: 'hospitality',
    difficulty: 'foundation',
    type: 'single',
    prompt:
      'A guest arrives at the front desk at check-in time with a confirmed reservation, but the room is still being cleaned. What is the best first response?',
    options: [
      { id: 'a', text: 'Acknowledge the delay, apologise sincerely, explain what is happening, and give a realistic wait time with a comfortable place to wait' },
      { id: 'b', text: 'Tell the guest the room is ready and hope housekeeping finishes before they notice' },
      { id: 'c', text: 'Explain that housekeeping is behind schedule and that nothing can be done until the room is clean' },
      { id: 'd', text: 'Offer a full refund immediately without checking whether the room will be ready soon' },
    ],
    correct: ['a'],
    explanation:
      'Guests care most about being acknowledged and given clear expectations. Own the delay without blaming another department, check with housekeeping so you can give an honest estimate, and make the wait comfortable with seating, luggage storage, or a drink. A false promise or a shrug turns a short delay into a trust problem, while a refund may be unnecessary if the room will be ready shortly.',
    reference: { label: 'Stayntouch — Hotel front desk check-in procedure checklist', url: 'https://www.stayntouch.com/articles/hotel-check-in-procedure-checklist' },
  },
  {
    id: 'hosp-2',
    topic: 'hospitality',
    difficulty: 'foundation',
    type: 'single',
    prompt:
      'A guest says, “This is the third time I have called about the noise and nobody has helped.” Which response best shows active listening?',
    options: [
      { id: 'a', text: '“I understand this is the third call and that you are frustrated. Let me confirm: the noise is coming from the room above, and you need it resolved tonight. I will check with security now and call you back within ten minutes.”' },
      { id: 'b', text: '“You should have reported it sooner; there is not much we can do at this hour.”' },
      { id: 'c', text: '“I know exactly how you feel — the same thing happened to me once.”' },
      { id: 'd', text: '“Calm down, please. Guests in the next room are allowed to watch television.”' },
    ],
    correct: ['a'],
    explanation:
      'Active listening means hearing both the content and the feeling, reflecting them back accurately so the guest knows they have been understood, and confirming the specific request. Acknowledging frustration is not the same as agreeing to everything, and pairing it with a practical action and a committed follow-up shows the guest they are being taken seriously.',
    reference: { label: 'SkillsYouNeed — Active Listening', url: 'https://www.skillsyouneed.com/ips/active-listening.html' },
  },
  {
    id: 'hosp-3',
    topic: 'hospitality',
    difficulty: 'foundation',
    type: 'single',
    prompt:
      'What is the safe minimum internal temperature for cooked poultry, such as chicken or turkey, recommended by FoodSafety.gov?',
    options: [
      { id: 'a', text: '60°C (140°F)' },
      { id: 'b', text: '68°C (155°F)' },
      { id: 'c', text: '74°C (165°F)' },
      { id: 'd', text: '82°C (180°F)' },
    ],
    correct: ['c'],
    explanation:
      'Poultry should reach an internal temperature of 74°C (165°F), measured with a food thermometer in the thickest part and away from bone or fat. Colour alone is not a reliable sign of safety, and checking temperatures is a core part of food-safety practice in any kitchen or food-service role.',
    reference: { label: 'FoodSafety.gov — Safe minimum internal temperatures', url: 'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures' },
  },
  {
    id: 'hosp-4',
    topic: 'hospitality',
    difficulty: 'foundation',
    type: 'single',
    prompt: 'A guest tells you they have a severe nut allergy. What is the most appropriate response?',
    options: [
      { id: 'a', text: 'Take the allergy seriously, tell the kitchen and your supervisor, explain the cross-contact risk honestly, and never promise a dish is safe unless the kitchen can confirm it' },
      { id: 'b', text: 'Say every dish is safe because the kitchen cleans its pans' },
      { id: 'c', text: 'Remove the nuts you can see from the dish and serve it' },
      { id: 'd', text: 'Tell the guest to choose something else because allergies are not the restaurant’s responsibility' },
    ],
    correct: ['a'],
    explanation:
      'Severe allergies are a health and safety matter, not a preference. Staff should escalate to the kitchen and a supervisor, check ingredients and cross-contact risks, and communicate honestly with the guest. There is no safe guarantee unless the kitchen can verify it, and simply removing visible nuts does not remove hidden ingredients or cross-contact.',
    reference: { label: 'FDA — Food Allergies', url: 'https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies' },
  },
  {
    id: 'hosp-5',
    topic: 'hospitality',
    difficulty: 'intermediate',
    type: 'single',
    prompt: 'What does the “service recovery paradox” describe?',
    options: [
      { id: 'a', text: 'A guest whose service failure is resolved exceptionally well can end up more satisfied or loyal than if nothing had gone wrong' },
      { id: 'b', text: 'Guests who complain are always less satisfied than guests who stay silent' },
      { id: 'c', text: 'A guest never returns after any service failure, regardless of how it is handled' },
      { id: 'd', text: 'Staff should wait for guests to complain before following up on issues' },
    ],
    correct: ['a'],
    explanation:
      'Service recovery research observes that an effective recovery — listening, a sincere apology, a fair fix, and follow-up — can produce higher satisfaction and loyalty than a problem-free experience. It is not a reason to rely on recovery instead of preventing failures, and poor recovery (“double deviation”) leaves guests worse off than the original problem did.',
    reference: { label: 'EHL Insights — Customer service recovery: turning discontent into loyalty', url: 'https://insights.ehl.edu/customer-service-recovery-program' },
  },
  {
    id: 'hosp-6',
    topic: 'hospitality',
    difficulty: 'intermediate',
    type: 'single',
    prompt:
      'A hotel is overbooked and a guest with a guaranteed reservation arrives to find no room available. What is the best handling?',
    options: [
      { id: 'a', text: 'Apologise sincerely, arrange comparable or better accommodation nearby at the hotel’s expense, arrange transport, explain clearly, and follow up later' },
      { id: 'b', text: 'Cancel the reservation in the system without explanation and let the guest find another hotel' },
      { id: 'c', text: 'Offer the guest a seat in the lobby and wait to see if another arrival cancels' },
      { id: 'd', text: 'Blame the booking website and ask the guest to contact customer support themselves' },
    ],
    correct: ['a'],
    explanation:
      'Walking a guest with a guaranteed reservation is a serious service failure, so the hotel must own the problem and reduce the burden on the guest: secure a comparable or better room nearby, cover the cost and transport, explain what happens next, and follow up afterwards. The guest should not be left to solve the hotel’s overbooking problem.',
    reference: { label: 'Revfine — Hotel overbooking: How to handle it the right way', url: 'https://www.revfine.com/hotel-overbooking/' },
  },
  {
    id: 'hosp-7',
    topic: 'hospitality',
    difficulty: 'intermediate',
    type: 'multiple',
    prompt: 'Which practices help protect guest payment card data at the front desk? (Select all that apply.)',
    options: [
      { id: 'a', text: 'Use the approved payment terminal or system that tokenises card data instead of writing numbers down' },
      { id: 'b', text: 'Never store the full card number or security code on paper, sticky notes, or in chat messages' },
      { id: 'c', text: 'Check the guest’s identity or authorisation before changing their reservation or payment details' },
      { id: 'd', text: 'Read the full card number and security code aloud in the lobby so other staff can help' },
      { id: 'e', text: 'Keep a shared spreadsheet of guest card numbers for faster checkouts' },
    ],
    correct: ['a', 'b', 'c'],
    explanation:
      'Payment card data should be handled through approved, secure systems under PCI DSS: never write down full card numbers or security codes, never share them aloud or in plain text, and verify identity before changing a reservation or payment method. Reading card details aloud or keeping spreadsheets creates easy opportunities for fraud.',
    reference: { label: 'PCI Security Standards Council — PCI DSS', url: 'https://www.pcisecuritystandards.org/standards/pci-dss/' },
  },
  {
    id: 'hosp-8',
    topic: 'hospitality',
    difficulty: 'intermediate',
    type: 'single',
    prompt:
      'A guest who uses a wheelchair has booked a room advertised as “accessible.” What should staff confirm before the guest arrives?',
    options: [
      { id: 'a', text: 'The specific room features the guest needs — such as a step-free route, doorway widths, and a roll-in shower — and that the room is held as booked' },
      { id: 'b', text: 'Nothing: every room labelled “accessible” has identical features that suit every guest' },
      { id: 'c', text: 'That the guest is comfortable being carried up any stairs' },
      { id: 'd', text: 'That the guest would prefer a standard room on a higher floor' },
    ],
    correct: ['a'],
    explanation:
      '“Accessible” is not one fixed set of features: rooms differ in door widths, bathroom layout, shower type, and the route from the entrance. Ask the guest which features they need, confirm the room meets them, and make sure that room is held and recorded correctly. That is part of providing equal, independent access rather than making assumptions.',
    reference: { label: 'ADA.gov — 2010 Standards for Accessible Design', url: 'https://www.ada.gov/law-and-regs/design-standards/' },
  },
  {
    id: 'hosp-9',
    topic: 'hospitality',
    difficulty: 'advanced',
    type: 'single',
    prompt:
      'A 120-room hotel sells 90 rooms and records $13,500 in rooms revenue for the night. What is its RevPAR (revenue per available room)?',
    options: [
      { id: 'a', text: '$90.00' },
      { id: 'b', text: '$112.50' },
      { id: 'c', text: '$135.00' },
      { id: 'd', text: '$150.00' },
    ],
    correct: ['b'],
    explanation:
      'RevPAR divides rooms revenue by the number of available rooms: $13,500 ÷ 120 = $112.50. Equivalently, ADR ($13,500 ÷ 90 = $150) multiplied by occupancy (90 ÷ 120 = 75%) gives $112.50. ADR alone ignores unsold rooms, which is why RevPAR is the standard measure of how well room inventory is converted into revenue.',
    reference: { label: 'EHL Insights — What is RevPAR?', url: 'https://insights.ehl.edu/what-is-revpar' },
  },
  {
    id: 'hosp-10',
    topic: 'hospitality',
    difficulty: 'advanced',
    type: 'boolean',
    prompt:
      'True or false: Once a guest’s complaint has been resolved and the guest seems satisfied, there is no need to log the complaint or share it with the team.',
    options: [
      { id: 'a', text: 'True' },
      { id: 'b', text: 'False' },
    ],
    correct: ['b'],
    explanation:
      'A satisfied guest is the end of that conversation, not the end of the incident. Recording the complaint type, cause, resolution, and time taken lets supervisors spot repeated problems and fix the root cause — such as a slow check-in process or a recurring maintenance fault — so the same issue does not affect other guests. Complaint-handling guides recommend keeping a simple log and reviewing it regularly.',
    reference: { label: 'Xero — How to handle customer complaints', url: 'https://www.xero.com/uk/guides/handle-customer-complaints/' },
  },
]
