export type ServiceFaq = { question: string; answer: string };

export type ServiceLanding = {
  slug: string;
  title: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  heading: string;
  intro: string;
  bestFor: string[];
  deliverables: { title: string; description: string }[];
  approach: { title: string; description: string }[];
  relatedProjects: string[];
  faqs: ServiceFaq[];
};

/**
 * Focused, useful landing pages for the services Ayomide actually offers.
 * These are intentionally separate by search intent, not spun variations of
 * one paragraph. Each page is linked from the Services hub, which is linked
 * from the homepage Services section.
 */
export const serviceLandings: ServiceLanding[] = [
  {
    slug: "ai-automation-specialist",
    title: "AI Automation Specialist",
    short: "Plan and build practical automation that removes repetitive work and helps operations run reliably.",
    metaTitle: "AI Automation Specialist in Nigeria | Ayomide Joseph",
    metaDescription: "An AI automation specialist based in Nigeria, working remotely worldwide. Build workflows, agents and integrations around the work your team actually does.",
    kicker: "AI automation · Workflow design",
    heading: "AI automation built around the work your team actually does.",
    intro: "As an AI automation specialist, I help teams find repetitive tasks worth fixing, connect the tools they already use, and introduce AI only where it adds value. The result is a workflow people can understand, test and maintain—not automation for its own sake. Based in Nigeria, I work remotely with clients worldwide.",
    bestFor: [
      "Teams copying the same information between forms, email, spreadsheets and CRMs",
      "Enquiries or support requests that are slow to triage or easy to miss",
      "Processes that need a mix of clear business rules and AI-assisted reading or classification",
      "Businesses that want to improve one workflow before committing to a larger system",
    ],
    deliverables: [
      { title: "A scoped workflow", description: "A clear map of the trigger, data, decisions, exceptions and people involved." },
      { title: "Connected tools", description: "Automations that pass information between your existing apps, APIs and records." },
      { title: "AI with boundaries", description: "Use AI for language-heavy tasks, with validation and human review where judgment matters." },
      { title: "A tested handover", description: "Documented steps, error alerts and a practical handover so your team can own the system." },
    ],
    approach: [
      { title: "Find the right first workflow", description: "We look for a repeatable task with a real operational cost and a measurable improvement." },
      { title: "Build for normal cases and exceptions", description: "The automation is tested against real examples, including missing data and failure paths." },
      { title: "Hand over and improve", description: "Your team gets a clear explanation, and the workflow can be refined as the process changes." },
    ],
    relatedProjects: ["ticketing-sla-escalation", "applicant-screening-interview-scheduling"],
    faqs: [
      { question: "What can an AI automation specialist automate?", answer: "Common projects include lead capture and routing, support triage, application processing, data synchronisation, document handling and follow-up reminders." },
      { question: "Does every automation need AI?", answer: "No. Predictable steps are usually better handled with rules. AI is useful when a workflow needs to interpret language, classify varied information or draft a response." },
      { question: "Can we start with just one process?", answer: "Yes. A focused first workflow is a good way to prove the fit, learn where the exceptions are and decide what—if anything—should be automated next." },
    ],
  },
  {
    slug: "no-code-automation",
    title: "No-Code & Low-Code Automation",
    short: "Connect business apps with n8n, Make, Zapier, webhooks and light code only where needed.",
    metaTitle: "No-Code & Low-Code Automation | Nigeria & Remote",
    metaDescription: "No-code and low-code automation with n8n, Make and Zapier. Based in Nigeria and available remotely worldwide for app integrations and business workflows.",
    kicker: "No-code · Low-code · App integrations",
    heading: "Connect your apps without building a whole new platform.",
    intro: "No-code and low-code automation can remove repetitive handoffs without forcing your team to replace the software it already knows. I use tools such as n8n, Make and Zapier for the workflow, then add an API call or a small amount of code only when the process needs it. Based in Nigeria, I work remotely with clients worldwide.",
    bestFor: [
      "Small teams that rely on spreadsheets, forms, email and SaaS tools",
      "Businesses ready to replace copy-and-paste with repeatable app-to-app workflows",
      "Founders who need a useful internal automation before investing in a custom product",
      "Teams that want clear ownership instead of a hard-to-maintain black box",
    ],
    deliverables: [
      { title: "The right tool for the job", description: "A practical choice between n8n, Make, Zapier or a direct integration based on your process and constraints." },
      { title: "App-to-app workflows", description: "Triggers, filters, branching, data mapping and notifications connecting the systems you already use." },
      { title: "Light code where it helps", description: "Small, documented code steps for API gaps, validation or data formatting—not code for its own sake." },
      { title: "Failure visibility", description: "Useful alerts and recovery steps so a failed run is visible and can be handled." },
    ],
    approach: [
      { title: "Map your current tools", description: "We list the apps, accounts, permissions and handoffs the workflow depends on." },
      { title: "Build the smallest reliable flow", description: "The integration is assembled and tested with normal data and common edge cases." },
      { title: "Make it understandable", description: "You receive a walkthrough and notes about credentials, ownership and what to check if a step fails." },
    ],
    relatedProjects: ["ticketing-sla-escalation", "cold-email-outreach-lead-management"],
    faqs: [
      { question: "What is the difference between no-code and low-code automation?", answer: "No-code tools use visual steps for common integrations. Low-code adds small scripts or API calls when a connector does not expose the exact behaviour a workflow needs." },
      { question: "Do we have to change our current apps?", answer: "Usually not. The aim is to connect the tools you already use. A change is considered only if a real integration or process limitation calls for it." },
      { question: "Which automation platform should I choose?", answer: "It depends on the integrations, hosting, ownership and maintenance needs. We can compare n8n, Make and Zapier against your workflow before choosing." },
    ],
  },
  {
    slug: "ai-integration-developer",
    title: "AI Integration Developer",
    short: "Connect AI models to your apps, data and business workflows with validation and human oversight.",
    metaTitle: "AI Integration Developer in Nigeria | Ayomide Joseph",
    metaDescription: "AI integration development for real business workflows: connect AI models, APIs and existing apps. Based in Nigeria, working remotely worldwide.",
    kicker: "AI integration · APIs · Workflow systems",
    heading: "Bring AI into your existing tools—with the right checks around it.",
    intro: "An AI integration developer connects AI services to the systems and decisions around them. I build workflows that pass relevant information to an AI model, validate the response and send the result to the right place—such as a CRM, support queue, spreadsheet or internal tool. The goal is a useful feature inside your process, not a disconnected AI demo.",
    bestFor: [
      "Teams that want to classify or summarise text arriving through an existing app",
      "Products that need an AI step connected to an API, database or internal workflow",
      "Businesses looking to add AI-assisted support, recruitment or lead handling",
      "Projects where outputs need validation, review or a fallback before a business action happens",
    ],
    deliverables: [
      { title: "Model and API connection", description: "Connect an appropriate AI service to the application or workflow that needs it." },
      { title: "Structured outputs", description: "Shape responses into predictable fields and check them before they update a record or trigger an action." },
      { title: "Context and routing", description: "Pass only the useful context, then route the result to the correct tool or person." },
      { title: "Human fallback", description: "Flag uncertain or exceptional cases for review instead of letting an unreliable answer proceed unchecked." },
    ],
    approach: [
      { title: "Define the AI task", description: "Agree what the model should and should not do, what information it needs and what a good output looks like." },
      { title: "Integrate and validate", description: "Connect the model to your workflow and test it with representative inputs and failure cases." },
      { title: "Keep people in control", description: "Set review points, error handling and clear ownership around consequential actions." },
    ],
    relatedProjects: ["ats-resume-screening", "applicant-screening-interview-scheduling", "blog-research-writing-seo"],
    faqs: [
      { question: "Which AI services can you integrate?", answer: "The project can use services such as OpenAI, Claude or Gemini, depending on your existing stack, data requirements and the task being automated." },
      { question: "Can AI make decisions without a person reviewing them?", answer: "It can handle bounded, low-risk steps when the results are validated. For ambiguous or high-impact decisions, the workflow should route the case to a person." },
      { question: "Can an AI integration work with our current CRM or database?", answer: "Often yes, if the system provides a supported connector or API and the required access is available. We check those constraints before choosing an implementation." },
    ],
  },
  {
    slug: "n8n-workflow-automation",
    title: "n8n & Workflow Automation",
    short: "Build n8n workflows that move information between apps and make each step easier to track.",
    metaTitle: "n8n Workflow Automation Specialist | Nigeria & Remote",
    metaDescription: "n8n workflow automation for lead routing, app integrations and operations. Nigeria-based, available for remote projects worldwide.",
    kicker: "n8n · Workflow automation · Integrations",
    heading: "n8n workflows that connect your apps and handle the follow-through.",
    intro: "I design n8n workflow automation for the whole process—not just the happy path. A workflow can receive a form or webhook, check and transform the data, update a system, notify the right person and make failures visible. n8n can be combined with APIs, AI services and the business tools your team already uses.",
    bestFor: [
      "Teams coordinating work between forms, email, CRMs, spreadsheets and messaging tools",
      "Lead, application or support workflows with repeated routing and follow-up steps",
      "Businesses that need branching logic or integrations beyond a basic app connector",
      "Operators who want run visibility and a clear path for exceptions",
    ],
    deliverables: [
      { title: "Workflow mapping", description: "A readable plan for triggers, conditions, records, notifications and handoffs." },
      { title: "n8n build and integrations", description: "Nodes, webhooks, API connections, data mapping and branching that match the agreed process." },
      { title: "Error paths and alerts", description: "Checks and notifications that show when a step fails or a person needs to intervene." },
      { title: "Testing and handover", description: "Example runs, documentation and a walkthrough of credentials and workflow ownership." },
    ],
    approach: [
      { title: "Specify the workflow", description: "Define what starts a run, what data is required and which outcomes need a human." },
      { title: "Build in testable steps", description: "Create the n8n flow in stages, then test integrations, branching and failure behaviour." },
      { title: "Launch with visibility", description: "Set up practical alerts and hand over how to inspect runs and maintain the workflow." },
    ],
    relatedProjects: ["ticketing-sla-escalation", "applicant-screening-interview-scheduling", "blog-research-writing-seo"],
    faqs: [
      { question: "What can an n8n workflow automate?", answer: "Common examples include syncing records, routing leads, processing form submissions, sending notifications and coordinating steps across APIs and business apps." },
      { question: "Can you work with an existing n8n setup?", answer: "Yes. The first step is to review the current workflows, credentials, integrations and failure points before changing anything." },
      { question: "Will my team be able to maintain the workflow?", answer: "The build should include a walkthrough and clear notes. Ownership and hosting access are agreed as part of the project scope." },
    ],
  },
  {
    slug: "chatbots-voice-agents",
    title: "AI Chatbots & Voice Agents",
    short: "Help customers get answers, qualify enquiries and reach the right next step through chat or voice.",
    metaTitle: "AI Chatbots & Voice Agents | Nigeria & Remote",
    metaDescription: "Build AI chatbots and voice agents for FAQs, lead qualification and booking. Based in Nigeria, working remotely with clients worldwide.",
    kicker: "Customer conversations · Chat · Voice",
    heading: "Give every customer conversation a useful next step.",
    intro: "AI chatbots and voice agents can answer routine questions, capture an enquiry, qualify a lead or help someone book an appointment. I design them around the questions your customers actually ask, connect them to the information and tools they need, and include a human handoff when a request is unclear or outside scope.",
    bestFor: [
      "Businesses that receive repeat questions through a website, messaging channel or phone line",
      "Teams that want to capture and qualify enquiries before a staff member follows up",
      "Service providers who need a consistent path from an incoming call to an appointment request",
      "Support teams that need clear escalation when an automated answer is not enough",
    ],
    deliverables: [
      { title: "Conversation design", description: "A defined scope, approved answers, questions to ask and a clear point for handoff." },
      { title: "Chat or voice workflow", description: "An agent configured for the agreed channel and connected to relevant business steps." },
      { title: "Lead capture and booking", description: "Collect the details needed for follow-up and pass them to the correct system or person." },
      { title: "Fallback and review", description: "Make it easy to reach a human when the agent is uncertain or the request needs judgment." },
    ],
    approach: [
      { title: "Choose the conversation", description: "Start with one repeatable customer need and agree what the agent is allowed to handle." },
      { title: "Connect approved information", description: "Prepare reliable answers and link the agent to the relevant capture, booking or support workflow." },
      { title: "Test real questions", description: "Check expected questions, edge cases and escalation before making the agent available." },
    ],
    relatedProjects: ["ticketing-sla-escalation", "cold-email-outreach-lead-management"],
    faqs: [
      { question: "What is the difference between a chatbot and a voice agent?", answer: "A chatbot handles text conversations; a voice agent handles spoken conversations. Both need a clear scope, trustworthy information and a route to a person." },
      { question: "Can the agent book appointments or qualify leads?", answer: "It can collect the agreed details and connect to a booking or CRM workflow when the required integration and permissions are available." },
      { question: "What happens when the agent does not know an answer?", answer: "The workflow should say so and pass the conversation to a person or a defined follow-up path rather than inventing an answer." },
    ],
  },
  {
    slug: "crm-lead-automation",
    title: "CRM & Lead Automation",
    short: "Capture, organise, route and follow up on leads without losing the human context.",
    metaTitle: "CRM & Lead Automation in Nigeria | Ayomide Joseph",
    metaDescription: "Automate lead capture, CRM updates, assignment and follow-up. Based in Nigeria and open to remote CRM and sales workflow projects worldwide.",
    kicker: "CRM systems · Lead management · Follow-up",
    heading: "Move leads from first enquiry to the right follow-up.",
    intro: "CRM and lead automation connects the steps between a new enquiry and a useful response. I can help capture leads from forms or campaigns, keep records organised, route each enquiry to the right person and make follow-up visible. If AI is useful for summarising or classifying a message, it can be added with checks and human review where needed.",
    bestFor: [
      "Teams receiving leads from several forms, inboxes or campaign sources",
      "Sales pipelines with inconsistent record updates or missed follow-up reminders",
      "Businesses that want to qualify and route enquiries using clear criteria",
      "Outreach processes that need accurate status, reply and opt-out handling",
    ],
    deliverables: [
      { title: "Lead capture and cleanup", description: "Map incoming fields, check required details and reduce duplicate or incomplete records." },
      { title: "Routing and assignment", description: "Send each lead to an owner or queue based on the agreed rules." },
      { title: "Follow-up visibility", description: "Create reminders and status updates so the next action is clear to the team." },
      { title: "Consent-aware outreach", description: "Keep reply and opt-out status in the workflow so people are not contacted inappropriately." },
    ],
    approach: [
      { title: "Map the pipeline", description: "Review the sources, stages, fields, owners and follow-up rules your team already uses." },
      { title: "Connect the lead journey", description: "Build the integrations and alerts that keep records and next steps in sync." },
      { title: "Test the edge cases", description: "Check duplicates, missing details, replies and opt-outs before handover." },
    ],
    relatedProjects: ["cold-email-outreach-lead-management", "applicant-screening-interview-scheduling"],
    faqs: [
      { question: "Can you automate our current CRM?", answer: "Often. The available connector or API, your data model and permissions determine what can be automated. Those are checked during scoping." },
      { question: "Can AI score or qualify leads?", answer: "AI can help organise unstructured information, but qualification criteria should be explicit and results should be reviewable—especially when the decision affects who receives a response." },
      { question: "Can the automation manage follow-ups?", answer: "It can create reminders, update lead status and support approved follow-up sequences. Reply and opt-out status should be respected in any outreach workflow." },
    ],
  },
];

export const serviceHubMeta = {
  title: "AI Automation Services | n8n, Integrations, CRM & AI Agents",
  description: "Explore AI automation, no-code workflows, n8n, AI integrations, chatbots, voice agents and CRM lead systems. Based in Nigeria; remote worldwide.",
};

export function getServiceLanding(slug: string) {
  return serviceLandings.find((service) => service.slug === slug);
}
