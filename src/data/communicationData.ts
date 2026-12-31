import { PictureItem, MovieItem } from '../types';

export interface SuggestedTopicPhrase {
  text: string;
  context: string;
}

export interface SuggestedTopicItem {
  id: string;
  label: string;
  phrases: SuggestedTopicPhrase[];
}

export interface EverydayScenario {
  id: string;
  title: string;
  category: string;
  situationContext: string;
  starterQuestion: string;
  mainImage: string;
  avatarIcon: string;
  suggestedTopics: SuggestedTopicItem[];
  suggestedPhrases?: string[];
}

export const EVERYDAY_SCENARIOS: EverydayScenario[] = [
  {
    id: 'immigration_customs',
    title: 'Immigration & Customs',
    category: 'Airport & Customs',
    mainImage: '/assets/EA3CB9BD-EDDA-4C96-83B0-DE5EDB0A7755.png',
    avatarIcon: '/assets/EA3CB9BD-EDDA-4C96-83B0-DE5EDB0A7755.png',
    situationContext: 'You have just landed. An immigration officer asks for your passport, the purpose of your visit, where you will be staying, and how long you plan to remain in the country.',
    starterQuestion: 'Good afternoon. Please hand me your passport and landing declaration. What is the primary purpose of your visit to the country, where will you be staying, and how long do you plan to remain?',
    suggestedTopics: [
      {
        id: 'purpose_visit',
        label: 'Explain visit purpose',
        phrases: [
          { text: "I have arrived on a student visa to commence my postgraduate degree.", context: "Stating academic study visa purpose" },
          { text: "I am entering on an employment visa to work as a software engineer.", context: "Explaining skilled worker visa purpose" },
          { text: "I am visiting for two weeks to attend an academic and tech conference.", context: "Clarifying business/conference stay" }
        ]
      },
      {
        id: 'accommodation_address',
        label: 'Accommodation address',
        phrases: [
          { text: "I have booked university student accommodation on campus.", context: "Specifying student dorm address" },
          { text: "I am staying at a reserved serviced apartment downtown for my first month.", context: "Providing temporary residence details" },
          { text: "I will be staying with my family sponsor at their residential address.", context: "Explaining stay with local host" }
        ]
      },
      {
        id: 'duration_stay',
        label: 'Duration of stay',
        phrases: [
          { text: "My course duration is two years, through to the end of next summer.", context: "Clarifying full study duration" },
          { text: "My initial employment contract is for two years with an option to renew.", context: "Stating work contract timeline" },
          { text: "Here is my confirmed return ticket back to India for next month.", context: "Proving departure timeline" }
        ]
      },
      {
        id: 'supporting_documents',
        label: 'Offer supporting documents',
        phrases: [
          { text: "Here is my university confirmation letter and financial proof.", context: "Presenting student documents" },
          { text: "I have my certificate of sponsorship and company offer letter right here.", context: "Handing work documents" },
          { text: "Would you like to review my accommodation booking receipt as well?", context: "Offering lodging confirmation" }
        ]
      }
    ]
  },
  {
    id: 'lost_baggage',
    title: 'Finding Lost Baggage',
    category: 'Airport Services',
    mainImage: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are at the airport baggage claim, but your suitcase hasn\'t arrived. Report the missing bag to the airline staff and describe what it looks like.',
    starterQuestion: 'Hello, welcome to the Baggage Service Centre. I see Carousel 4 has finished unloading. May I see your baggage claim receipt tag, and could you describe what your missing suitcase looks like?',
    suggestedTopics: [
      {
        id: 'describe_suitcase',
        label: 'Describe suitcase appearance',
        phrases: [
          { text: "It is a navy blue hard-shell trolley suitcase with four spinner wheels.", context: "Detailing suitcase color and material" },
          { text: "It has a bright red ribbon tied around the top handle and a leather luggage tag.", context: "Pointing out unique identifier marks" },
          { text: "It is a medium black Delsey fabric bag with two zippered exterior pockets.", context: "Describing brand and compartments" }
        ]
      },
      {
        id: 'describe_contents',
        label: 'Mention important contents',
        phrases: [
          { text: "It contains my original educational certificates, formal clothes, and daily medicines.", context: "Highlighting essential belongings" },
          { text: "All my winter jackets and necessary adapters are packed inside.", context: "Explaining immediate necessity" },
          { text: "There are no hazardous goods, strictly personal items and Indian spices.", context: "Clarifying baggage contents" }
        ]
      },
      {
        id: 'delivery_coordination',
        label: 'Arrange address delivery',
        phrases: [
          { text: "Can the airline arrange doorstep courier delivery once the bag is located?", context: "Requesting free home delivery" },
          { text: "Here is my local phone number and the exact apartment address.", context: "Supplying contact and address" },
          { text: "Could you please give me the Property Irregularity Report reference code?", context: "Getting formal tracking code" }
        ]
      },
      {
        id: 'emergency_essentials',
        label: 'Ask for emergency kit',
        phrases: [
          { text: "Does the airline provide an emergency allowance for essential clothes and toiletries?", context: "Asking for emergency expense reimbursement" },
          { text: "How long does baggage reconciliation usually take from the transit hub?", context: "Inquiring about search timeline" },
          { text: "Can I track the live status of the baggage search online?", context: "Asking for digital tracking portal" }
        ]
      }
    ]
  },
  {
    id: 'ordering_food_dietary',
    title: 'Ordering Food (Dietary Restrictions)',
    category: 'Dining & Food',
    mainImage: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are at a local restaurant. Order a meal while explicitly asking the waiter about the ingredients to ensure there is no beef or pork, or request a strictly vegetarian option.',
    starterQuestion: 'Good evening! Welcome to the bistro. Can I interest you in our chef\'s daily specials, or would you like to ask any questions about our ingredients and menu?',
    suggestedTopics: [
      {
        id: 'check_meat_broth',
        label: 'Check for beef or pork',
        phrases: [
          { text: "Excuse me, could you confirm if this sauce or soup is prepared with any beef or pork broth?", context: "Inquiring about hidden meat broths" },
          { text: "Does this dish contain any gelatin, lard, or animal fat in the preparation?", context: "Checking for animal fat derivatives" },
          { text: "I do not eat beef or pork due to dietary restrictions. Is the chicken prepared separately?", context: "Clarifying personal dietary boundary" }
        ]
      },
      {
        id: 'vegetarian_options',
        label: 'Request vegetarian meal',
        phrases: [
          { text: "Could you recommend your best strictly vegetarian or plant-based entree?", context: "Asking for pure vegetarian option" },
          { text: "Can the chef prepare the pasta with olive oil and vegetables instead of meat sauce?", context: "Requesting kitchen customization" },
          { text: "Are the fried items cooked in a dedicated fryer separate from meat dishes?", context: "Verifying fryer cross-contamination" }
        ]
      },
      {
        id: 'spice_and_dressing',
        label: 'Adjust spice and dressing',
        phrases: [
          { text: "Could you make this slightly spicy with extra black pepper or chili flakes?", context: "Requesting spice adjustment" },
          { text: "Could you please serve the creamy dressing on the side rather than tossed in?", context: "Asking for dressing on side" },
          { text: "Could I substitute steamed seasonal vegetables for the french fries?", context: "Customizing side dishes" }
        ]
      },
      {
        id: 'drinks_and_bill',
        label: 'Drinks and water',
        phrases: [
          { text: "Could we please get a carafe of regular tap water with lemon for the table?", context: "Ordering complimentary tap water" },
          { text: "Do you offer freshly brewed unsweetened iced tea or sparkling water?", context: "Selecting non-alcoholic drinks" },
          { text: "Could we have the bill split when you are ready, please?", context: "Asking about payment preferences" }
        ]
      }
    ]
  },
  {
    id: 'public_transport_navigation',
    title: 'Public Transport Navigation',
    category: 'Transit & Commute',
    mainImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are at a confusing train station. Ask a transit worker or a local passerby which platform you need to reach the city center, and how to purchase a day pass.',
    starterQuestion: 'Hello there! You look like you might be trying to figure out the transit lines. Where are you trying to travel to today?',
    suggestedTopics: [
      {
        id: 'find_platform',
        label: 'Ask for correct platform',
        phrases: [
          { text: "Excuse me, could you tell me which platform I need for the direct train into the city center?", context: "Inquiring about platform direction" },
          { text: "Does the incoming train on Platform 3 stop at Central Metro Station?", context: "Confirming station stops" },
          { text: "Do I need to take an elevator or stairs to reach the northbound express line?", context: "Asking about physical navigation" }
        ]
      },
      {
        id: 'purchase_day_pass',
        label: 'How to purchase day pass',
        phrases: [
          { text: "How can I purchase an all-day transit pass for unlimited rides today?", context: "Inquiring about day pass ticketing" },
          { text: "Can I buy the travel pass directly from the automated ticket kiosk over there?", context: "Clarifying ticket kiosk usage" },
          { text: "Does the one-day pass cover both the light rail trains and the city feeder buses?", context: "Checking multimodal coverage" }
        ]
      },
      {
        id: 'contactless_tapping',
        label: 'Ask about contactless pay',
        phrases: [
          { text: "Can I just tap my contactless bank card or phone at the entry gates instead of buying a ticket?", context: "Asking about contactless tap-in" },
          { text: "Is there a daily fare cap when tapping with a credit card?", context: "Checking automatic fare cap limits" },
          { text: "Do I need to tap my card again when exiting the train station at my destination?", context: "Confirming tap-out requirement" }
        ]
      },
      {
        id: 'train_frequency',
        label: 'Check frequency & delays',
        phrases: [
          { text: "How often do trains run toward downtown during morning rush hours?", context: "Checking train schedule interval" },
          { text: "Are there any service delays or engineering track closures on this route today?", context: "Checking transit disruptions" },
          { text: "Which mobile application is best for live tracking the train departures?", context: "Asking about transit apps" }
        ]
      }
    ]
  },
  {
    id: 'opening_bank_account',
    title: 'Opening a Bank Account',
    category: 'Banking & Finance',
    mainImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are at a local bank branch. Ask the teller what specific documents (passport, visa, proof of address) are required for an international resident or student to open a basic checking account.',
    starterQuestion: 'Good morning, welcome to Metro Heritage Bank. Are you looking to open an account with us today or speak with a personal banking representative?',
    suggestedTopics: [
      {
        id: 'document_requirements',
        label: 'Ask required documents',
        phrases: [
          { text: "I recently arrived from India. What exact documents do I need to open a basic checking account?", context: "Inquiring about newcomer account requirements" },
          { text: "I have my original passport, student visa vignette, and biometric residence permit with me.", context: "Listing available identification papers" },
          { text: "Will my formal university enrollment letter serve as valid proof of local residential address?", context: "Clarifying proof of address alternatives" }
        ]
      },
      {
        id: 'account_maintenance_fees',
        label: 'Ask fees and zero-balance',
        phrases: [
          { text: "Does this checking account have any monthly maintenance charges or minimum balance rules?", context: "Inquiring about fees and balances" },
          { text: "Is there a student account tier with fee waivers and free mobile banking?", context: "Asking about student banking perks" },
          { text: "Are domestic ATM withdrawals and online bill payments completely free of charge?", context: "Confirming everyday transaction costs" }
        ]
      },
      {
        id: 'international_wire_transfers',
        label: 'International wire from India',
        phrases: [
          { text: "What are the SWIFT code and IBAN details needed for my family to wire funds from India?", context: "Requesting international transfer credentials" },
          { text: "Does the bank charge an incoming foreign exchange wire fee for remittances?", context: "Checking remittance deduction fees" },
          { text: "How many business days do international wire transfers normally take to reflect?", context: "Asking about processing turnaround" }
        ]
      },
      {
        id: 'debit_card_timeline',
        label: 'Debit card delivery time',
        phrases: [
          { text: "How many days will it take for the physical debit card and secure PIN to arrive by mail?", context: "Asking card delivery timeframe" },
          { text: "Can I set up digital Apple Pay or Google Pay on my smartphone immediately today?", context: "Enabling instant digital wallet" },
          { text: "Could you guide me on downloading and registering for your mobile banking application?", context: "Requesting digital app onboarding" }
        ]
      }
    ]
  },
  {
    id: 'supermarket_assistance',
    title: 'Supermarket Assistance',
    category: 'Shopping & Groceries',
    mainImage: 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are in a large grocery store trying to cook a familiar meal. Ask the store clerk where to find specific items like basmati rice, lentils, or the international spice aisle.',
    starterQuestion: 'Hi there! Can I help you locate anything today? We rearranged a few of our food aisles over the weekend.',
    suggestedTopics: [
      {
        id: 'locate_basmati_rice',
        label: 'Find basmati rice & lentils',
        phrases: [
          { text: "Excuse me, which aisle stocks long-grain basmati rice in 5-kilogram bags?", context: "Inquiring about bulk basmati rice" },
          { text: "Where can I find dried lentils such as yellow dal, chickpeas, or red lentils?", context: "Searching for Indian pulses and dal" },
          { text: "Do you carry whole wheat atta flour or semolina in the grains section?", context: "Asking for chapati flour" }
        ]
      },
      {
        id: 'international_spices',
        label: 'International spice aisle',
        phrases: [
          { text: "Could you point me to the international foods or Asian cooking aisle for spices?", context: "Locating international food shelves" },
          { text: "Do you have whole green cardamom, cinnamon bark, and turmeric powder in stock?", context: "Searching for aromatic whole spices" },
          { text: "Where would I find fresh curry leaves and green chilies in produce?", context: "Asking about fresh herbs and aromatics" }
        ]
      },
      {
        id: 'cooking_oil_and_coconut',
        label: 'Cooking oil & coconut milk',
        phrases: [
          { text: "Where can I find pure cold-pressed coconut oil or mustard oil for cooking?", context: "Inquiring about specialty cooking oils" },
          { text: "Which shelf has canned coconut milk and coconut cream?", context: "Locating coconut ingredients" },
          { text: "Do you stock blocks of Indian paneer cheese in the dairy chillers?", context: "Asking for specialty paneer" }
        ]
      },
      {
        id: 'produce_and_checkout',
        label: 'Weighing produce & checkout',
        phrases: [
          { text: "Do I need to weigh and sticker these loose vegetables here or at the checkout cashier?", context: "Clarifying produce weighing rules" },
          { text: "Do you provide paper bags at the counter or should I buy reusable shopping bags?", context: "Asking about bag policies" },
          { text: "Are the self-checkout terminals card-only or do they take cash as well?", context: "Checking checkout payment types" }
        ]
      }
    ]
  },
  {
    id: 'renting_accommodation',
    title: 'Renting an Accommodation',
    category: 'Housing & Rentals',
    mainImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are calling a landlord or real estate agent to ask about an apartment listing. Inquire about the monthly rent, the security deposit, and whether utility bills are included.',
    starterQuestion: 'Hello, Horizon Residential Lettings. Thank you for calling. Are you inquiring about one of our rental properties currently on the market?',
    suggestedTopics: [
      {
        id: 'rent_and_deposit',
        label: 'Inquire rent & deposit',
        phrases: [
          { text: "Hello! I am calling regarding the one-bedroom flat on Victoria Road. Is it still available to rent?", context: "Checking property availability" },
          { text: "Could you confirm the exact monthly rent and the amount required for the security deposit?", context: "Asking rent and deposit figures" },
          { text: "Is the security deposit registered with an official government deposit protection scheme?", context: "Verifying deposit protection compliance" }
        ]
      },
      {
        id: 'utility_bills_included',
        label: 'Clarify utility bills',
        phrases: [
          { text: "Are utility bills such as electricity, heating, water, and broadband included in the rent?", context: "Asking about utility inclusions" },
          { text: "Could you estimate the average monthly cost of heating and electricity for this apartment?", context: "Estimating monthly living bills" },
          { text: "Is local council tax or municipal tax included, or does the tenant pay it separately?", context: "Clarifying municipal tax liabilities" }
        ]
      },
      {
        id: 'furnishing_and_lease',
        label: 'Furnishing & lease terms',
        phrases: [
          { text: "Is the apartment fully furnished with a bed, study desk, wardrobe, and washing machine?", context: "Checking appliance and furniture inventory" },
          { text: "What is the minimum tenancy lease duration, and is there a break clause after six months?", context: "Checking tenancy contract duration" },
          { text: "What referencing documents do you require from international students or workers?", context: "Inquiring about guarantor and reference criteria" }
        ]
      },
      {
        id: 'schedule_viewing',
        label: 'Book in-person viewing',
        phrases: [
          { text: "Could I schedule an in-person viewing this Thursday afternoon or Saturday morning?", context: "Booking physical walkthrough" },
          { text: "Would it be possible to arrange a live virtual video tour if I cannot travel today?", context: "Requesting video walkthrough" },
          { text: "When is the earliest move-in date if my application is approved?", context: "Confirming tenancy start date" }
        ]
      }
    ]
  },
  {
    id: 'mobile_sim_plan',
    title: 'Setting up a Mobile SIM',
    category: 'Mobile & Telecom',
    mainImage: '/assets/2C6334DB-CA45-4CF4-A87D-29246E9DD652.png',
    avatarIcon: '/assets/2C6334DB-CA45-4CF4-A87D-29246E9DD652.png',
    situationContext: 'You are at a mobile network store. Ask the representative about the best prepaid SIM card plan that includes good mobile data and cheap international calling rates to India.',
    starterQuestion: 'Hey there, welcome to Vodafone & Mobile World! How can I help you today? Looking for a new contract phone or a flexible SIM card?',
    suggestedTopics: [
      {
        id: 'prepaid_data_allowance',
        label: 'Ask prepaid data plans',
        phrases: [
          { text: "I just moved to the country. I am looking for a prepaid SIM card with generous high-speed 5G data.", context: "Requesting high-data prepaid SIM" },
          { text: "Do you offer a rolling monthly plan with 30 or 50 gigabytes that requires no credit check?", context: "Asking for no-contract monthly plan" },
          { text: "Can you activate this plan on an eSIM for my smartphone right now in the store?", context: "Requesting instant eSIM download" }
        ]
      },
      {
        id: 'calling_rates_india',
        label: 'Calling minutes to India',
        phrases: [
          { text: "Which prepaid plan offers bundled international calling minutes or the lowest rates to India?", context: "Inquiring about India calling bundles" },
          { text: "Does this plan include international SMS messages back to India?", context: "Checking international texting inclusions" },
          { text: "Is there an international calling add-on pack I can activate whenever I need it?", context: "Asking about booster calling add-ons" }
        ]
      },
      {
        id: 'activation_and_id',
        label: 'Activation & ID proof',
        phrases: [
          { text: "What identification documents do you need to register and activate the SIM card today?", context: "Checking registration requirements" },
          { text: "How many minutes does it take for data and calls to become active after insertion?", context: "Checking activation turnaround" },
          { text: "Will my existing WhatsApp account and contacts remain unaffected when I switch SIM cards?", context: "Confirming WhatsApp number continuity" }
        ]
      },
      {
        id: 'topup_and_roaming',
        label: 'App top-ups & roaming',
        phrases: [
          { text: "Can I easily monitor my data balance and top up using your mobile app or international card?", context: "Checking digital recharge methods" },
          { text: "Can I set up an automated monthly payment so my plan never unexpectedly expires?", context: "Setting up auto-renew" },
          { text: "Does this plan include free data roaming if I travel across neighboring European countries?", context: "Verifying international roaming" }
        ]
      }
    ]
  },
  {
    id: 'doctor_clinic_registration',
    title: 'Doctor\'s Clinic Registration',
    category: 'Healthcare & Clinic',
    mainImage: 'https://images.unsplash.com/photo-1594824813589-9430c455c1b5?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1594824813589-9430c455c1b5?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are feeling slightly unwell with a fever and cough. Call a local medical clinic to ask how to register as a new patient and book an appointment for a check-up.',
    starterQuestion: 'Good morning, Riverdale Medical Centre and General Practice. How may I direct your call today?',
    suggestedTopics: [
      {
        id: 'register_as_patient',
        label: 'Register as new patient',
        phrases: [
          { text: "Good morning. I recently moved into the neighborhood and would like to register as a new patient at your surgery.", context: "Stating intent to register at medical practice" },
          { text: "What documentation or identification do I need to submit to complete my patient registration?", context: "Asking about required proof of address & ID" },
          { text: "Can I complete the registration form online through your website to expedite the process?", context: "Asking about digital patient registration" }
        ]
      },
      {
        id: 'describe_symptoms',
        label: 'Describe fever and cough',
        phrases: [
          { text: "I have had a continuous fever of around 101 degrees and a persistent dry cough for two days.", context: "Explaining fever and cough symptoms" },
          { text: "I am experiencing mild throat pain and fatigue, though I have no severe breathing difficulties.", context: "Detailing secondary symptoms" },
          { text: "Could a duty nurse or doctor evaluate whether I need an urgent prescription?", context: "Asking for nurse triage advice" }
        ]
      },
      {
        id: 'book_appointment_slot',
        label: 'Book appointment slot',
        phrases: [
          { text: "Do you have any same-day acute appointment slots or walk-in consultations open today?", context: "Requesting same-day medical appointment" },
          { text: "Could we arrange a telephone consultation with a general practitioner this afternoon?", context: "Asking for telehealth appointment" },
          { text: "What is the earliest available consultation slot with a physician this week?", context: "Checking routine doctor availability" }
        ]
      },
      {
        id: 'prescription_and_pharmacy',
        label: 'Prescription & pharmacy',
        phrases: [
          { text: "Can the doctor send an electronic prescription directly to the nearest community pharmacy?", context: "Coordinating e-prescription" },
          { text: "I have an Immigration Health Surcharge reference from my visa. Does that cover the consultation?", context: "Confirming healthcare surcharge coverage" },
          { text: "Where is the nearest late-night pharmacy located if I need fever medication after hours?", context: "Locating late-night pharmacy" }
        ]
      }
    ]
  },
  {
    id: 'first_day_introduction',
    title: 'First Day Introduction',
    category: 'Work & Campus',
    mainImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    avatarIcon: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&h=200&crop=faces&q=80',
    situationContext: 'You are at your new university or workplace. Introduce yourself to a colleague or classmate, explain that you are from Kerala, India, and make polite small talk about the new environment.',
    starterQuestion: 'Hi there! Welcome to the team! I don\'t believe we\'ve had a chance to meet yet. Is this your very first day here?',
    suggestedTopics: [
      {
        id: 'introduce_kerala',
        label: 'Introduce self & Kerala',
        phrases: [
          { text: "Hi! Yes, today is my first day. I'm Sreerag, and I recently moved here from Kerala, in southern India.", context: "Introducing name and regional origin" },
          { text: "It's wonderful to meet you! I just arrived last week to join the software engineering division.", context: "Greeting and sharing professional role" },
          { text: "I'm really excited to be here and get to know the campus culture and everyone on the team.", context: "Expressing enthusiasm for new environment" }
        ]
      },
      {
        id: 'background_and_role',
        label: 'Share work & academic role',
        phrases: [
          { text: "Back in India, I worked on cloud databases and data pipelines before deciding to make this move.", context: "Summarizing past career background" },
          { text: "I will be collaborating closely on system architecture and backend optimization here.", context: "Describing scope of responsibilities" },
          { text: "How long have you been with the organization, and what projects do you primarily focus on?", context: "Inquiring about colleague's role" }
        ]
      },
      {
        id: 'weather_and_adjusting',
        label: 'Talk weather & adaptation',
        phrases: [
          { text: "The crisp cool weather here is quite a refreshing change from the tropical humidity in Kerala!", context: "Making light-hearted weather observation" },
          { text: "I am still getting accustomed to the time zone difference, but everyone has been very welcoming.", context: "Sharing transition experience" },
          { text: "Could you recommend any good local spots around the building for lunch or a quick coffee?", context: "Asking for neighborhood lunch recommendations" }
        ]
      },
      {
        id: 'workplace_tips',
        label: 'Ask team customs & tips',
        phrases: [
          { text: "Does the team usually coordinate on Slack or Microsoft Teams for day-to-day questions?", context: "Asking about team communication tools" },
          { text: "Where do team members usually gather for coffee breaks or Friday afternoon catch-ups?", context: "Inquiring about informal team gatherings" },
          { text: "Thank you so much for the warm welcome! I truly appreciate your guidance on my first morning.", context: "Expressing courteous appreciation" }
        ]
      }
    ]
  }
];

export interface MoviePair {
  id: string;
  title: string;
  movieA: MovieItem;
  movieB: MovieItem;
}

export const MOVIE_PAIRS: MoviePair[] = [
  {
    id: 'survival_drama',
    title: 'Gripping Survival & Rescue Stories',
    movieA: {
      id: 'manjummel_boys',
      title: 'Manjummel Boys',
      year: 2024,
      genre: 'Survival Thriller / Drama',
      industry: 'Malayalam',
      posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
      tagline: 'Friendship stronger than the deepest abyss.',
      synopsisBrief: 'A group of close friends from Kochi embark on a vacation to Kodaikanal, where one of them accidentally falls into the perilous, unexplored Guna Caves. Against all odds and bureaucratic paralysis, his friends refuse to leave him behind and mount an audacious rescue.',
      keyThemes: ['Unbreakable Friendship', 'Bravery & Grit', 'Crisis Management', 'Subhash Rescue', 'Guna Caves'],
      suggestedPhrases: [
        'A testament to unwavering loyalty',
        'Heart-stopping tension underground',
        'Courage under extreme duress',
        'Real-life rescue against impossible odds'
      ]
    },
    movieB: {
      id: 'interstellar',
      title: 'Interstellar',
      year: 2014,
      genre: 'Sci-Fi / Epic Drama',
      industry: 'Hollywood',
      posterUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
      tagline: 'Mankind was born on Earth. It was never meant to die here.',
      synopsisBrief: 'With Earth facing catastrophic ecological collapse, a team of courageous explorers travels through a wormhole near Saturn in search of a habitable sanctuary planet to ensure human survival across interstellar space and time.',
      keyThemes: ['Father-Daughter Bond', 'Time Dilation', 'Human Perseverance', 'Relativity & Gravity', 'Sacrifice for Humanity'],
      suggestedPhrases: [
        'A haunting exploration of love transcending dimensions',
        'Visually breathtaking depiction of wormholes and black holes',
        'Emotional core grounded in Cooper and Murph\'s relationship',
        'Philosophical questions about sacrifice and destiny'
      ]
    }
  },
  {
    id: 'crime_intellect',
    title: 'Mind Games & Thrillers',
    movieA: {
      id: 'drishyam',
      title: 'Drishyam',
      year: 2013,
      genre: 'Crime Thriller / Family Drama',
      industry: 'Malayalam',
      posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80',
      tagline: 'Visuals can be deceptive.',
      synopsisBrief: 'Georgekutty, a humble cable TV operator, goes to extraordinary lengths to construct an ironclad alibi and shield his family after an unexpected incident threatens their peaceful life in a small high-range town.',
      keyThemes: ['Family Protection', 'Strategic Alibi', 'Psychological Warfare', 'Police Interrogation', 'Deceptive Visuals'],
      suggestedPhrases: [
        'Brilliantly orchestrated plot twists',
        'Relentless psychological battle with law enforcement',
        'Deep devotion to shielding loved ones',
        'A masterclass in narrative tension'
      ]
    },
    movieB: {
      id: 'the_dark_knight',
      title: 'The Dark Knight',
      year: 2008,
      genre: 'Superhero / Neo-Noir Crime',
      industry: 'Hollywood',
      posterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
      tagline: 'Why so serious?',
      synopsisBrief: 'Batman, Lieutenant Gordon, and District Attorney Harvey Dent unite to dismantle organized crime in Gotham City, only to be plunged into anarchic chaos by a psychopathic criminal mastermind known as the Joker.',
      keyThemes: ['Order vs Chaos', 'Moral Dilemmas', 'The Joker\'s Philosophy', 'The Silent Guardian', 'Corruption of the Hero'],
      suggestedPhrases: [
        'Iconic portrayal of moral ambiguity',
        'Electrifying dynamic between Batman and the Joker',
        'Probing examination of society under terror',
        'A cinematic benchmark for modern thrillers'
      ]
    }
  },
  {
    id: 'romance_nostalgia',
    title: 'Nostalgic Romance & Musical Journeys',
    movieA: {
      id: 'premam',
      title: 'Premam',
      year: 2015,
      genre: 'Romantic Drama / Coming of Age',
      industry: 'Malayalam',
      posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
      tagline: 'Love across the seasons of youth.',
      synopsisBrief: 'Follows George through three distinct phases of his life—school days, college years with Malar Teacher, and adulthood running a bakery—capturing the evolving essence of young love, heartbreak, and emotional maturity.',
      keyThemes: ['Coming of Age', 'Nostalgic Campus Life', 'Heartbreak & Growth', 'Malar Teacher Romance', 'Self-Discovery'],
      suggestedPhrases: [
        'Vibrant celebration of youthful camaraderie',
        'Brimming with nostalgic charm and soulful music',
        'Bittersweet journey of maturation through heartbreak',
        'Captivating performance by the ensemble cast'
      ]
    },
    movieB: {
      id: 'la_la_land',
      title: 'La La Land',
      year: 2016,
      genre: 'Musical Romance / Drama',
      industry: 'Hollywood',
      posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      tagline: 'Here\'s to the fools who dream.',
      synopsisBrief: 'An aspiring actress and a dedicated jazz pianist fall deeply in love in Los Angeles while chasing their artistic dreams, navigating the poignant trade-off between romantic fulfillment and creative ambition.',
      keyThemes: ['Pursuit of Artistic Dreams', 'Nostalgic Musical Aesthetic', 'Love vs Ambition', 'Hollywood Realities', 'The Alternate Montage'],
      suggestedPhrases: [
        'Dazzling homage to classic Golden Age musicals',
        'Poignant reflection on the cost of achieving one\'s dreams',
        'Enchanting choreography and memorable score',
        'Bitter-sweet resonance of what might have been'
      ]
    }
  }
];

export const PICTURE_ITEMS: PictureItem[] = [
  {
    id: 'kerala_backwaters',
    title: 'Serene Kerala Backwaters at Sunrise',
    category: 'Kerala Life',
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
    descriptionPrompt: 'Describe this scenic view of a traditional houseboat cruising through lush green coconut groves along the serene Kerala backwaters.',
    contextTips: [
      'Mention the reflection of golden morning light on the calm water surface',
      'Describe the wooden houseboat architecture (kettuvallam)',
      'Point out the canopy of coconut palms lining the embankments',
      'Reflect on the peaceful, laid-back atmosphere of coastal village life'
    ],
    suggestedVocabulary: [
      'Houseboat / Kettuvallam',
      'Canopy of coconut palms',
      'Mirror-like reflections',
      'Morning mist / golden hue',
      'Tranquil / serene atmosphere'
    ]
  },
  {
    id: 'local_market',
    title: 'Bustling Morning Vegetable & Spice Market',
    category: 'Market & Shop',
    imageUrl: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=1000&q=80',
    descriptionPrompt: 'Describe the vibrant energy, colorful displays of fresh produce, and customer interactions in this open-air local market.',
    contextTips: [
      'Focus on the rich contrast of fresh vegetables and spices on display',
      'Describe the animated body language of vendors and shoppers',
      'Talk about the sensory experience: smells of spices and sounds of haggling',
      'Notice the rustic burlap sacks, wooden crates, and weighing scales'
    ],
    suggestedVocabulary: [
      'Abundance of fresh produce',
      'Bustling / vibrant atmosphere',
      'Haggling / bargaining',
      'Earthy aroma of spices',
      'Neatly arranged wicker baskets'
    ]
  },
  {
    id: 'tea_plantations',
    title: 'Misty Hilltop Tea Gardens in Munnar',
    category: 'Animals & Nature',
    imageUrl: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1000&q=80',
    descriptionPrompt: 'Describe the rolling emerald green hills, morning fog rolling over the slopes, and the geometric beauty of terraced tea estates.',
    contextTips: [
      'Describe the layered hills rolling into the distant morning fog',
      'Mention the vibrant emerald hue of freshly manicured tea bushes',
      'Comment on the altitude, cool breeze, and sense of expansive scale',
      'Notice how the winding footpaths cut through the tea contours'
    ],
    suggestedVocabulary: [
      'Rolling emerald hills',
      'Enshrouded in morning mist',
      'Contour farming / terraced slopes',
      'Panoramic / breathtaking vista',
      'Cool, crisp mountain air'
    ]
  },
  {
    id: 'artisanal_pottery',
    title: 'Traditional Clay Potter Crafting Vessel',
    category: 'Daily Activities',
    imageUrl: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80',
    descriptionPrompt: 'Describe the artisan\'s concentrated expression and deft hands as wet clay takes shape on the spinning potter\'s wheel.',
    contextTips: [
      'Focus on the tactile texture of the wet terracotta clay and the spinning wheel',
      'Describe the artisan\'s weathered hands showing years of muscle memory',
      'Talk about the balance of force and gentle touch required in pottery',
      'Notice the finished earthenware pots drying in the warm background lighting'
    ],
    suggestedVocabulary: [
      'Spinning potter\'s wheel',
      'Terracotta / moist clay',
      'Artisanal craftsmanship',
      'Deft and steady hands',
      'Centering the clay / molding'
    ]
  },
  {
    id: 'modern_workspace',
    title: 'Collaborative Tech Studio Workspace',
    category: 'Technology & Home',
    imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=80',
    descriptionPrompt: 'Describe this bright, open-plan contemporary office featuring ergonomic desks, indoor plants, and natural sunlight.',
    contextTips: [
      'Describe the minimalist aesthetic and abundant natural daylight from floor-to-ceiling windows',
      'Notice the dual monitors, laptop setups, and tidy work surfaces',
      'Point out the potted plants bringing an organic feel to the modern interior',
      'Describe the professional yet relaxed, focused ambiance'
    ],
    suggestedVocabulary: [
      'Minimalist / open-plan layout',
      'Natural daylight streaming through',
      'Ergonomic setup / dual screens',
      'Potted greenery / indoor flora',
      'Productive and modern ambiance'
    ]
  }
];
