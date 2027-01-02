const releaseDetails = {
  "agora": ["AI workspace", "People managing several AI assistants", "Make local models more accessible on mobile devices."],
  "hub": ["Study planner", "Independent learners choosing a field of study", "Extend the links between study paths and practical assignments."],
  "origin": [
    "Education platform",
    "Children, independent learners and educators",
    "Improve curriculum depth, reviewed learning sequences and accessibility."
  ],
  "german": [
    "Learning workspace",
    "Independent German learners",
    "Strengthen pronunciation, active recall and reliable assessment."
  ],
  "praxis": [
    "Practice environment",
    "Students and early-career professionals",
    "Improve realistic tasks, assessment and evidence quality."
  ],
  "finalora": [
    "Creator workspace",
    "Independent media creators and small production teams",
    "Improve workflow reliability and device compatibility."
  ],
  "lantern": [
    "Reading preview",
    "Readers, students and independent learners",
    "Maintain verified editions and strengthen reading tools."
  ],
  "everhold": [
    "Continuity workspace",
    "People planning responsibilities and trusted support",
    "Improve consent, recovery and transparent security boundaries."
  ],
  "aetheris": [
    "Scientific visualization",
    "Curious learners and weather-information users",
    "Improve model provenance and observational comparison."
  ],
  "aevum": [
    "Experimental practice",
    "Learners and developers practicing cryptography with synthetic test data",
    "Seek independent review and interoperability validation."
  ],
  "orbit": [
    "Editorial showcase",
    "People comparing products before they buy",
    "Improve evidence-backed comparisons and buyer clarity."
  ],
};
export const products = [
  {
    "id": "hub",
    "name": "TOHKHHUI Learning Hub",
    "field": "Learning",
    "line": "Plan a path through a new subject.",
    "description": "Explore free courses and books, choose a learning path and plan your study sessions.",
    "capabilities": "Topic pathways, a resource directory and a focused study studio.",
    "limits": "External resources have their own terms and availability.",
    "color": "#56618d",
    "pale": "#dcdff3",
    "art": "library"
  },
  {
    "id": "agora",
    "name": "AGORA",
    "field": "Creation",
    "line": "Beyond Intelligence. Toward Wisdom.",
    "description": "Bring multiple AI agents and accounts into one dashboard. Assign tasks, hand off work and track agent usage.",
    "capabilities": "API chat with Gemini, Codex and Claude, voice drafts, multi-account panels, local agents, usage charts, 51 templates, 200 offline handbook prompts, Android APK, Windows and Mac downloads.",
    "limits": "API chat requires a compatible endpoint and your own token. Provider charges may apply.",
    "color": "#0d7352",
    "pale": "#bcf4db",
    "art": "orbit"
  },
  {
    "id": "origin",
    "name": "Origin Thinkers Academy",
    "field": "Learning",
    "line": "Learning begins with wonder.",
    "description": "Explore science, maths and philosophy through guided inquiry.",
    "capabilities": "Junior and Advanced study, guided practice and an interactive knowledge map.",
    "limits": "These independent courses do not confer academic credit.",
    "color": "#355e91",
    "pale": "#dce8f5",
    "art": "book"
  },
  {
    "id": "german",
    "name": "German Pocket Teacher",
    "field": "Learning",
    "line": "A language is another world.",
    "description": "Study German with guided lessons, spoken examples and mock exams.",
    "capabilities": "Level-based lessons, 18,360 topic flashcards, listening practice and mock exams.",
    "limits": "Keep a backup of your local progress. Mock exams do not award official qualifications.",
    "color": "#ae603b",
    "pale": "#f4e1cd",
    "art": "language"
  },
  {
    "id": "praxis",
    "name": "PraxisForge",
    "field": "Learning",
    "line": "Learn through doing.",
    "description": "Build job skills through simulated briefs and practical projects.",
    "capabilities": "Guided simulations, a Project Studio and a skill passport for recording completed work.",
    "limits": "The assignments are simulations. They do not confer employment or internship credit.",
    "color": "#856a42",
    "pale": "#eee3cf",
    "art": "forge"
  },
  {
    "id": "finalora",
    "name": "Finalora",
    "field": "Creation",
    "line": "Prepare the work. Deliver with confidence.",
    "description": "Prepare images, audio and video for publishing in your browser.",
    "capabilities": "Video, image, audio, captions, documents and delivery checks.",
    "limits": "Checks do not guarantee platform acceptance or copyright clearance.",
    "color": "#6d609e",
    "pale": "#e6dff2",
    "art": "media"
  },
  {
    "id": "lantern",
    "name": "The Lantern Library",
    "field": "Knowledge",
    "line": "Books belong within reach.",
    "description": "Read open textbooks, save your place or download the original PDF.",
    "capabilities": "15 open textbooks, subject search, PDF downloads and a browser-local Study Desk.",
    "limits": "Exact editions depend on rights review and mirror integrity.",
    "color": "#8b556b",
    "pale": "#f0dce4",
    "art": "library"
  },
  {
    "id": "everhold",
    "name": "Everhold",
    "field": "Human systems",
    "line": "Let what matters carry on.",
    "description": "Software exploring continuity planning for responsibilities and trusted helpers.",
    "capabilities": "Local planning, responsibility and recovery workflows.",
    "limits": "Not an emergency service or legal advice; security review continues.",
    "color": "#447970",
    "pale": "#dbece4",
    "art": "continuity"
  },
  {
    "id": "aetheris",
    "name": "Aetheris",
    "field": "Science",
    "line": "Make the atmosphere understandable.",
    "description": "Weather and atmosphere visualization using modeled environmental information.",
    "capabilities": "Place search, atmospheric conditions and scientific visualization.",
    "limits": "Model data is not a local sensor measurement or emergency warning.",
    "color": "#416e9d",
    "pale": "#daeaf6",
    "art": "weather"
  },
  {
    "id": "aevum",
    "name": "Aevum Cipher",
    "field": "Security",
    "line": "Experimental practice with test data.",
    "description": "Browser-local experimental practice with hybrid post-quantum cryptography.",
    "capabilities": "Experimental text and file encryption with documented design.",
    "limits": "Not independently audited; use test data only.",
    "color": "#596780",
    "pale": "#e1e5ef",
    "art": "shield"
  },
  {
    "id": "orbit",
    "name": "OrbitPick",
    "field": "Discovery",
    "line": "Choose with understanding.",
    "description": "Editorial product discovery and informed comparison.",
    "capabilities": "Product categories, guides and source-backed model records.",
    "limits": "No active offers, live prices or checkout service claimed.",
    "color": "#46727d",
    "pale": "#d9e9ec",
    "art": "orbit"
  }
].map(p => ({ ...p, stage: releaseDetails[p.id][0], audience: releaseDetails[p.id][1], direction: releaseDetails[p.id][2] }));
