export const ROLL_NUMBER = '2601070009'
export const STARTING_CREDITS = 10
export const STORAGE_KEY = 'skillswap_state_v1'

export const CATEGORIES = [
  'Frontend',
  'Backend',
  'UI/UX Design',
  'Data & AI',
  'DevOps',
  'Mobile',
  'Career & Prep',
]

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export const DEMO_MEMBERS = [
  {
    id: 'ritesh',
    name: 'Ritesh Kumar',
    role: 'Full-Stack & React Mentor',
    initials: 'RK',
    accent: '#7C3AED',
  },
  {
    id: 'rahul',
    name: 'Rahul Sharma',
    role: 'Backend & Distributed Systems',
    initials: 'RS',
    accent: '#06B6D4',
  },
  {
    id: 'priya',
    name: 'Priya Singh',
    role: 'Product Design & Figma Lead',
    initials: 'PS',
    accent: '#EC4899',
  },
  {
    id: 'arjun',
    name: 'Arjun Verma',
    role: 'ML, Python & Cloud Engineer',
    initials: 'AV',
    accent: '#10B981',
  },
]

const MIN = 60 * 1000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

/**
 * Helper to compute a timestamp relative to baseMs, rounded cleanly to nearest 5 minutes
 * (except short-offset slots where exact minutes matter).
 */
function offsetTime(baseMs, offsetMs, snapToHour = false) {
  const target = baseMs + offsetMs
  if (!snapToHour) {
    return Math.round(target / (5 * MIN)) * (5 * MIN)
  }
  const d = new Date(target)
  d.setMinutes(0, 0, 0)
  return d.getTime()
}

/**
 * Generates deterministic initial demo state anchored to `nowMs`.
 * Guarantees:
 * - At least 12 (here 14) skill offers across the 4 members
 * - Multiple future slots within 7 days (including <2h slots for testing 50% refund)
 * - 1 ready-to-complete past-start Booked session (BK-1001) so Mentor Desk completion & Rating can be tested immediately
 * - 1 Fully Booked offer (offer-14) so the Fully Booked badge/state is visible immediately
 * - Strict ledger consistency: every member balance === STARTING_CREDITS + sum(member ledger)
 */
export function createInitialState(nowMs = Date.now()) {
  const offers = [
    {
      id: 'offer-1',
      title: 'React Performance & Custom Hooks Deep Dive',
      mentorId: 'ritesh',
      category: 'Frontend',
      level: 'Intermediate',
      duration: 60,
      cost: 2,
      description:
        'Master memoization, render profiling, and reusable custom hook architecture with real code walkthroughs.',
      createdAt: nowMs - 5 * DAY,
    },
    {
      id: 'offer-2',
      title: 'Modern CSS Architecture & Design Systems',
      mentorId: 'rahul',
      category: 'Frontend',
      level: 'Beginner',
      duration: 45,
      cost: 3,
      description:
        'Build scalable token-based dark SaaS interfaces using CSS custom properties, Grid, and responsive patterns.',
      createdAt: nowMs - 5 * DAY,
    },
    {
      id: 'offer-3',
      title: 'Node.js API Rate Limiting & Redis Caching',
      mentorId: 'rahul',
      category: 'Backend',
      level: 'Advanced',
      duration: 60,
      cost: 4,
      description:
        'Production patterns for sliding-window rate limiters, cache invalidation, and resilient Express microservices.',
      createdAt: nowMs - 4 * DAY,
    },
    {
      id: 'offer-4',
      title: 'Figma Component Tokens & Prototyping Sprint',
      mentorId: 'priya',
      category: 'UI/UX Design',
      level: 'Intermediate',
      duration: 60,
      cost: 2,
      description:
        'Hands-on session covering auto-layout, variable tokens, interactive prototypes, and developer handoff.',
      createdAt: nowMs - 4 * DAY,
    },
    {
      id: 'offer-5',
      title: 'Python Data Pipelines with Pandas & DuckDB',
      mentorId: 'arjun',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      description:
        'Transform multi-million-row CSV and Parquet datasets locally at blazing speed using DuckDB and vectorized Pandas.',
      createdAt: nowMs - 4 * DAY,
    },
    {
      id: 'offer-6',
      title: 'Docker & GitHub Actions CI/CD Zero-to-Prod',
      mentorId: 'rahul',
      category: 'DevOps',
      level: 'Beginner',
      duration: 45,
      cost: 2,
      description:
        'Containerize full-stack apps with multi-stage builds and automate preview + production deployments.',
      createdAt: nowMs - 3 * DAY,
    },
    {
      id: 'offer-7',
      title: 'React Native Navigation & Offline Sync',
      mentorId: 'ritesh',
      category: 'Mobile',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      description:
        'Smooth stack/tab navigation, gesture handling, and optimistic offline-first storage patterns.',
      createdAt: nowMs - 3 * DAY,
    },
    {
      id: 'offer-8',
      title: 'UX Audit & Micro-Interaction Critique',
      mentorId: 'priya',
      category: 'UI/UX Design',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      description:
        'Bring your web app or portfolio for a rapid usability teardown, visual hierarchy polish, and spacing fixes.',
      createdAt: nowMs - 3 * DAY,
    },
    {
      id: 'offer-9',
      title: 'RAG & Vector Search Fundamentals',
      mentorId: 'arjun',
      category: 'Data & AI',
      level: 'Advanced',
      duration: 90,
      cost: 4,
      description:
        'Design hybrid semantic + keyword retrieval pipelines, chunking strategies, and evaluation harnesses.',
      createdAt: nowMs - 2 * DAY,
    },
    {
      id: 'offer-10',
      title: 'PostgreSQL Indexing & Query Plan Tuning',
      mentorId: 'rahul',
      category: 'Backend',
      level: 'Advanced',
      duration: 60,
      cost: 3,
      description:
        'Read EXPLAIN ANALYZE output with confidence, eliminate sequential scans, and design composite B-tree indexes.',
      createdAt: nowMs - 2 * DAY,
    },
    {
      id: 'offer-11',
      title: 'Frontend System Design Mock Interview',
      mentorId: 'ritesh',
      category: 'Career & Prep',
      level: 'Advanced',
      duration: 60,
      cost: 3,
      description:
        'Simulated 45-min architecture interview (state normalization, real-time feeds, accessibility) + 15-min feedback.',
      createdAt: nowMs - 2 * DAY,
    },
    {
      id: 'offer-12',
      title: 'Portfolio Storytelling & Case Study Polish',
      mentorId: 'priya',
      category: 'Career & Prep',
      level: 'Beginner',
      duration: 45,
      cost: 2,
      description:
        'Structure product & engineering case studies so recruiters immediately see impact, trade-offs, and ownership.',
      createdAt: nowMs - 1 * DAY,
    },
    {
      id: 'offer-13',
      title: 'Kubernetes Pods, Ingress & Debugging Live',
      mentorId: 'arjun',
      category: 'DevOps',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      description:
        'Troubleshoot CrashLoopBackOff, readiness probes, ConfigMaps, and ingress routing step by step.',
      createdAt: nowMs - 1 * DAY,
    },
    {
      id: 'offer-14',
      title: 'DSA & Graph Algorithms Pair Practice',
      mentorId: 'arjun',
      category: 'Career & Prep',
      level: 'Intermediate',
      duration: 45,
      cost: 2,
      description:
        'Master BFS/DFS, topological sort, and shortest-path templates through interactive whiteboard coding.',
      createdAt: nowMs - 1 * DAY,
    },
  ]

  // Shared future anchor slots so users can test overlapping-session prevention easily
  const tomorrowMorning = offsetTime(nowMs, 1 * DAY, true)
  const dayTwoAfternoon = offsetTime(nowMs, 2 * DAY + 3 * HOUR, true)

  const slots = [
    // offer-1 (Ritesh): 1 past-start slot booked by Priya (BK-1001), plus 2 future slots
    {
      id: 'slot-101',
      offerId: 'offer-1',
      startTime: nowMs - 45 * MIN,
      isBooked: true,
      bookedByBookingId: 'BK-1001',
    },
    {
      id: 'slot-102',
      offerId: 'offer-1',
      startTime: offsetTime(nowMs, 1 * DAY + 4 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-103',
      offerId: 'offer-1',
      startTime: offsetTime(nowMs, 3 * DAY + 2 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-2 (Rahul, cost 3): includes a +55m slot (within 2h -> test 50% rounded-down refund = 1 credit!)
    {
      id: 'slot-201',
      offerId: 'offer-2',
      startTime: nowMs + 55 * MIN,
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-202',
      offerId: 'offer-2',
      startTime: tomorrowMorning,
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-203',
      offerId: 'offer-2',
      startTime: offsetTime(nowMs, 4 * DAY + 1 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-3 (Rahul): overlaps tomorrowMorning intentionally with offer-2 & offer-4!
    {
      id: 'slot-301',
      offerId: 'offer-3',
      startTime: tomorrowMorning,
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-302',
      offerId: 'offer-3',
      startTime: offsetTime(nowMs, 2 * DAY + 5 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-4 (Priya): overlaps tomorrowMorning + 2 more slots
    {
      id: 'slot-401',
      offerId: 'offer-4',
      startTime: tomorrowMorning + 15 * MIN,
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-402',
      offerId: 'offer-4',
      startTime: dayTwoAfternoon,
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-403',
      offerId: 'offer-4',
      startTime: offsetTime(nowMs, 5 * DAY + 2 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-5 (Arjun): includes a +80m slot + 2 future slots
    {
      id: 'slot-501',
      offerId: 'offer-5',
      startTime: nowMs + 80 * MIN,
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-502',
      offerId: 'offer-5',
      startTime: offsetTime(nowMs, 2 * DAY + 1 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-503',
      offerId: 'offer-5',
      startTime: offsetTime(nowMs, 6 * DAY, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-6 (Rahul)
    {
      id: 'slot-601',
      offerId: 'offer-6',
      startTime: offsetTime(nowMs, 6 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-602',
      offerId: 'offer-6',
      startTime: offsetTime(nowMs, 3 * DAY + 4 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-7 (Ritesh)
    {
      id: 'slot-701',
      offerId: 'offer-7',
      startTime: offsetTime(nowMs, 2 * DAY + 2 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-702',
      offerId: 'offer-7',
      startTime: offsetTime(nowMs, 5 * DAY + 3 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-8 (Priya, cost 1)
    {
      id: 'slot-801',
      offerId: 'offer-8',
      startTime: offsetTime(nowMs, 4 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-802',
      offerId: 'offer-8',
      startTime: offsetTime(nowMs, 1 * DAY + 6 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-803',
      offerId: 'offer-8',
      startTime: offsetTime(nowMs, 4 * DAY + 5 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-9 (Arjun, cost 4)
    {
      id: 'slot-901',
      offerId: 'offer-9',
      startTime: offsetTime(nowMs, 1 * DAY + 5 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-902',
      offerId: 'offer-9',
      startTime: offsetTime(nowMs, 4 * DAY + 2 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-10 (Rahul)
    {
      id: 'slot-1001',
      offerId: 'offer-10',
      startTime: offsetTime(nowMs, 2 * DAY + 6 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-1002',
      offerId: 'offer-10',
      startTime: offsetTime(nowMs, 6 * DAY + 2 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-11 (Ritesh)
    {
      id: 'slot-1101',
      offerId: 'offer-11',
      startTime: offsetTime(nowMs, 3 * DAY + 5 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-1102',
      offerId: 'offer-11',
      startTime: offsetTime(nowMs, 5 * DAY + 6 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-12 (Priya)
    {
      id: 'slot-1201',
      offerId: 'offer-12',
      startTime: offsetTime(nowMs, 1 * DAY + 2 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-1202',
      offerId: 'offer-12',
      startTime: offsetTime(nowMs, 3 * DAY + 1 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-13 (Arjun)
    {
      id: 'slot-1301',
      offerId: 'offer-13',
      startTime: offsetTime(nowMs, 2 * DAY + 4 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },
    {
      id: 'slot-1302',
      offerId: 'offer-13',
      startTime: offsetTime(nowMs, 5 * DAY + 4 * HOUR, true),
      isBooked: false,
      bookedByBookingId: null,
    },

    // offer-14 (Arjun) - Fully Booked initially! Only slot is booked by Priya (BK-1002)
    {
      id: 'slot-1401',
      offerId: 'offer-14',
      startTime: dayTwoAfternoon,
      isBooked: true,
      bookedByBookingId: 'BK-1002',
    },
  ]

  const bookings = [
    {
      id: 'BK-1001',
      offerId: 'offer-1',
      slotId: 'slot-101',
      learnerId: 'priya',
      mentorId: 'ritesh',
      skillTitle: 'React Performance & Custom Hooks Deep Dive',
      startTime: nowMs - 45 * MIN,
      endTime: nowMs + 15 * MIN,
      duration: 60,
      credits: 2,
      status: 'Booked',
      createdAt: nowMs - 6 * HOUR,
      cancelledAt: null,
      completedAt: null,
      refundAmount: null,
    },
    {
      id: 'BK-1002',
      offerId: 'offer-14',
      slotId: 'slot-1401',
      learnerId: 'priya',
      mentorId: 'arjun',
      skillTitle: 'DSA & Graph Algorithms Pair Practice',
      startTime: dayTwoAfternoon,
      endTime: dayTwoAfternoon + 45 * MIN,
      duration: 45,
      credits: 2,
      status: 'Booked',
      createdAt: nowMs - 3 * HOUR,
      cancelledAt: null,
      completedAt: null,
      refundAmount: null,
    },
  ]

  const ledger = [
    {
      id: 'TX-1001',
      memberId: 'priya',
      type: 'BOOKING_DEBIT',
      amount: -2,
      bookingId: 'BK-1001',
      description: 'Booked "React Performance & Custom Hooks Deep Dive"',
      createdAt: nowMs - 6 * HOUR,
    },
    {
      id: 'TX-1002',
      memberId: 'priya',
      type: 'BOOKING_DEBIT',
      amount: -2,
      bookingId: 'BK-1002',
      description: 'Booked "DSA & Graph Algorithms Pair Practice"',
      createdAt: nowMs - 3 * HOUR,
    },
  ]

  const ratings = [
    { id: 'RAT-1', offerId: 'offer-1', bookingId: 'SEED-1', learnerId: 'rahul', score: 5, createdAt: nowMs - 3 * DAY },
    { id: 'RAT-2', offerId: 'offer-1', bookingId: 'SEED-2', learnerId: 'arjun', score: 5, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-3', offerId: 'offer-2', bookingId: 'SEED-3', learnerId: 'priya', score: 4, createdAt: nowMs - 3 * DAY },
    { id: 'RAT-4', offerId: 'offer-2', bookingId: 'SEED-4', learnerId: 'arjun', score: 5, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-5', offerId: 'offer-3', bookingId: 'SEED-5', learnerId: 'ritesh', score: 5, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-6', offerId: 'offer-4', bookingId: 'SEED-6', learnerId: 'ritesh', score: 5, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-7', offerId: 'offer-4', bookingId: 'SEED-7', learnerId: 'rahul', score: 4, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-8', offerId: 'offer-5', bookingId: 'SEED-8', learnerId: 'priya', score: 5, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-9', offerId: 'offer-6', bookingId: 'SEED-9', learnerId: 'arjun', score: 4, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-10', offerId: 'offer-7', bookingId: 'SEED-10', learnerId: 'priya', score: 5, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-11', offerId: 'offer-8', bookingId: 'SEED-11', learnerId: 'rahul', score: 4, createdAt: nowMs - 2 * DAY },
    { id: 'RAT-12', offerId: 'offer-9', bookingId: 'SEED-12', learnerId: 'ritesh', score: 5, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-13', offerId: 'offer-10', bookingId: 'SEED-13', learnerId: 'arjun', score: 5, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-14', offerId: 'offer-11', bookingId: 'SEED-14', learnerId: 'rahul', score: 5, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-15', offerId: 'offer-12', bookingId: 'SEED-15', learnerId: 'arjun', score: 4, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-16', offerId: 'offer-13', bookingId: 'SEED-16', learnerId: 'priya', score: 5, createdAt: nowMs - 1 * DAY },
    { id: 'RAT-17', offerId: 'offer-14', bookingId: 'SEED-17', learnerId: 'ritesh', score: 5, createdAt: nowMs - 1 * DAY },
  ]

  return {
    version: 1,
    rollNumber: ROLL_NUMBER,
    members: DEMO_MEMBERS,
    activeMemberId: 'ritesh',
    offers,
    slots,
    bookings,
    ledger,
    ratings,
    nextBookingSeq: 1003,
    nextTxSeq: 1003,
    nextOfferSeq: 15,
    nextSlotSeq: 1500,
    nextRatingSeq: 18,
  }
}
