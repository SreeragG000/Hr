export type StandardPracticeCategory =
  | 'HR'
  | 'Behavioural'
  | 'Situational'
  | 'Technical'
  | 'Common';

export interface StandardPracticeQuestionItem {
  id: number;
  question: string;
  evaluationCriteria: string;
}

export const STANDARD_PRACTICE_CATEGORIES: StandardPracticeCategory[] = [
  'HR',
  'Behavioural',
  'Situational',
  'Technical',
  'Common',
];

export const STANDARD_PRACTICE_QUESTIONS: Record<
  StandardPracticeCategory,
  StandardPracticeQuestionItem[]
> = {
  HR: [
    {
      id: 1,
      question: "Tell me about yourself.",
      evaluationCriteria:
        "Must use the Present-Past-Future formula (current role -> how you got here -> where you are headed). Keep it under 2 minutes.",
    },
    {
      id: 2,
      question: "Why do you want to work here?",
      evaluationCriteria:
        "Must mention specific things admired about the company (culture, product) and align with own goals. Generic answers are a red flag.",
    },
    {
      id: 3,
      question: "What are your strengths?",
      evaluationCriteria:
        "Must pick 2-3 relevant strengths backed with concrete examples.",
    },
    {
      id: 4,
      question: "What is your greatest weakness?",
      evaluationCriteria:
        "Must choose a real weakness not critical to the role and explain active improvement. Avoid clichés like \"I work too hard\".",
    },
    {
      id: 5,
      question: "Where do you see yourself in 5 years?",
      evaluationCriteria:
        "Must show ambition aligned with the company.",
    },
    {
      id: 6,
      question: "Why should we hire you?",
      evaluationCriteria:
        "Must summarise relevant skills and the unique value brought to the role.",
    },
    {
      id: 7,
      question: "Tell me about a time you failed.",
      evaluationCriteria:
        "Must use the STAR method (Situation, Task, Action, Result).",
    },
    {
      id: 8,
      question: "What motivates you?",
      evaluationCriteria:
        "Must mention learning or solving problems; cannot say \"money\" as the only motivator.",
    },
    {
      id: 9,
      question: "How do you handle work pressure and stress?",
      evaluationCriteria:
        "Must describe specific coping strategies like task prioritisation or taking short breaks.",
    },
    {
      id: 10,
      question: "Do you have any questions for us?",
      evaluationCriteria:
        "Must say yes and ask about team culture or growth; never ask about salary in the first round.",
    },
  ],

  Behavioural: [
    {
      id: 1,
      question: "Describe a time you worked in a team and faced conflict.",
      evaluationCriteria:
        "Check for STAR method. Must describe a specific disagreement, listening to the other person's viewpoint, seeking a compromise or escalating appropriately, and the outcome. Look for empathy and communication skills, not just 'winning'.",
    },
    {
      id: 2,
      question: "Tell me about a time you took initiative.",
      evaluationCriteria:
        "Must describe a situation where the candidate identified a problem or opportunity outside their direct responsibility, took concrete steps to address it, and explained the resulting impact.",
    },
    {
      id: 3,
      question: "How do you prioritise tasks when everything is urgent?",
      evaluationCriteria:
        "Check for a clear prioritization framework (e.g., Eisenhower Matrix, impact/effort estimation, tackling highest-impact items first) and proactive communication with stakeholders when deadlines clash.",
    },
    {
      id: 4,
      question: "Tell me about a time you made a mistake at work.",
      evaluationCriteria:
        "Check for honesty and accountability (no blame-shifting). Must explain what happened, immediate fix taken, and most importantly what process/habit they changed to prevent it from happening again.",
    },
    {
      id: 5,
      question: "Describe a time you had to learn something quickly.",
      evaluationCriteria:
        "Must give an example with tight ramp-up time, explain their concrete learning strategy (docs, tutorials, asking colleagues), and show how they applied the knowledge.",
    },
    {
      id: 6,
      question: "Tell me about a challenging project and how you managed it.",
      evaluationCriteria:
        "Must cover project scope, the biggest challenge (deadline, unclear requirements, technical difficulty), specific actions taken by the candidate, and a measurable result.",
    },
    {
      id: 7,
      question: "Give an example of when you showed leadership.",
      evaluationCriteria:
        "Leadership does not require a title. Look for taking ownership of a task, guiding teammates, making a decision under pressure, or keeping the group focused.",
    },
    {
      id: 8,
      question: "How do you handle criticism or negative feedback?",
      evaluationCriteria:
        "Tests emotional intelligence. Look for listening without becoming defensive, asking clarifying questions, thanking the person, acting on the feedback, and ideally giving a real example.",
    },
  ],

  Situational: [
    {
      id: 1,
      question: "What would you do if you disagreed with your manager's decision?",
      evaluationCriteria:
        "Must state they would first ask questions to understand the manager's reasoning. If they still disagree, share concerns respectfully and privately with data or alternative solutions, and ultimately respect the final call. Penalize saying they would just go along silently or escalate immediately.",
    },
    {
      id: 2,
      question: "How would you handle a situation where a deadline is at risk?",
      evaluationCriteria:
        "Look for identifying the risk early, assessing what can be descoped or accelerated, communicating proactively to stakeholders with options (not just problems), and being transparent if extra effort is needed.",
    },
    {
      id: 3,
      question: "What would you do if a colleague was not pulling their weight?",
      evaluationCriteria:
        "Must start with a private, non-confrontational conversation to check if they are struggling and offer help. Only escalate to the manager if the issue persists and impacts the team—focusing on project impact, not personal blame.",
    },
    {
      id: 4,
      question: "If you were given a task you had never done before, how would you approach it?",
      evaluationCriteria:
        "Look for breaking the task into smaller parts, researching similar problems, consulting docs or colleagues, building an early prototype/plan, and asking for feedback before investing too much time in the wrong direction.",
    },
    {
      id: 5,
      question: "How would you deal with a difficult client or stakeholder?",
      evaluationCriteria:
        "Must emphasize active listening to understand frustration, acknowledging concerns without getting defensive, setting clear expectations, and consistent follow-up. Escalate only if project viability is at risk.",
    },
    {
      id: 6,
      question: "You are asked to do something unethical at work. What do you do?",
      evaluationCriteria:
        "Check for firm ethical boundaries and professionalism. Must clarify the request to ensure there is no misunderstanding, refuse to violate policies/ethics calmly, and escalate through proper channels (manager, HR, or compliance) if pressured.",
    },
  ],

  Technical: [
    {
      id: 1,
      question: "Walk me through how you would design a scalable system or pipeline for handling high-volume user requests or data ingestion.",
      evaluationCriteria:
        "Look for clarifying requirements (scale, latency, consistency), concrete architecture components (load balancing, caching, queues, storage partitioning), bottleneck identification, and explicit trade-offs.",
    },
    {
      id: 2,
      question: "How do you systematically debug a production issue that you cannot immediately reproduce locally?",
      evaluationCriteria:
        "Check for structured root-cause investigation: checking logs/metrics/traces, isolating recent deployments or config changes, narrowing scope via hypotheses, mitigating user impact first, and writing a regression test/postmortem.",
    },
    {
      id: 3,
      question: "How would you diagnose and optimize a slow database query or data processing job?",
      evaluationCriteria:
        "Must mention measuring before optimizing (EXPLAIN/query plan, profiling), indexing strategies, avoiding full table scans or N+1 queries, partitioning/batching, and verifying improvements with benchmarks.",
    },
    {
      id: 4,
      question: "What key principles do you follow when designing reliable, maintainable APIs or service interfaces?",
      evaluationCriteria:
        "Look for clear contracts/schemas, consistent naming & error codes, idempotency, pagination/rate limiting, backwards-compatible versioning, authentication/authorization, and clear documentation.",
    },
    {
      id: 5,
      question: "How do you balance writing clean, maintainable code and tests against tight product delivery deadlines?",
      evaluationCriteria:
        "Check for pragmatic engineering judgment: focusing tests on critical paths/edge cases, documenting deliberate technical debt with a paydown plan, avoiding unsafe shortcuts in security/data integrity, and communicating trade-offs clearly.",
    },
    {
      id: 6,
      question: "Explain how you approach application security and protecting sensitive user data in production systems.",
      evaluationCriteria:
        "Look for concrete practices: least-privilege access, input validation/parameterized queries, encryption in transit and at rest, secure secret management (no hardcoded keys), authentication/authorization checks, and dependency auditing.",
    },
    {
      id: 7,
      question: "Describe your strategy for automated testing, CI/CD, and safe production deployments.",
      evaluationCriteria:
        "Must cover testing pyramid (unit, integration, end-to-end), automated CI checks, safe rollout strategies (staging, canary/blue-green, feature flags), monitoring alerts, and fast rollback procedures.",
    },
    {
      id: 8,
      question: "How do you evaluate trade-offs when choosing between two competing technologies, databases, or architectural approaches?",
      evaluationCriteria:
        "Check for structured decision-making: aligning with functional/non-functional requirements, team familiarity, operational cost, scalability limits, community maturity, prototyping/benchmarking, and documenting the decision.",
    },
  ],

  Common: [
    {
      id: 1,
      question: "What is your expected salary?",
      evaluationCriteria:
        "Look for a researched, realistic salary range based on market standards and role scope rather than a random number or 'anything is fine'. Check for openness to discussing total compensation and value.",
    },
    {
      id: 2,
      question: "Are you willing to relocate?",
      evaluationCriteria:
        "Check for honesty and clarity. If open, should sound enthusiastic; if there are limitations, should state them calmly while showing willingness to discuss practical arrangements.",
    },
    {
      id: 3,
      question: "How soon can you join?",
      evaluationCriteria:
        "Must give a clear, realistic timeline or actual notice period without overpromising (overpromising damages trust). Mentioning flexibility to join sooner if possible is a plus.",
    },
    {
      id: 4,
      question: "What do you know about our company?",
      evaluationCriteria:
        "Must demonstrate genuine research: mentioning the company's product/service, mission, or recent developments, and explaining why it excites them. Penalize generic answers that could apply to any company.",
    },
    {
      id: 5,
      question: "How would your previous colleagues describe you?",
      evaluationCriteria:
        "Should highlight realistic, positive traits (e.g., reliable, collaborative, fast learner) and ideally back them up with a brief example or actual feedback received.",
    },
    {
      id: 6,
      question: "What are your hobbies and interests outside work?",
      evaluationCriteria:
        "Check for authenticity. Bonus points for connecting hobbies to transferable skills (e.g., strategic thinking, communication, discipline). Penalize vague or purely passive one-word answers.",
    },
    {
      id: 7,
      question: "Are you applying to other companies?",
      evaluationCriteria:
        "It is fine to say yes honestly (shows demand), but the candidate must reinforce why THIS specific role is particularly exciting to them. Ideally avoid naming direct competitors.",
    },
  ],
};
