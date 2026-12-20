const releaseDetails = {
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
    "Readers, students and independent researchers",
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
    "Research candidate",
    "Developers and cryptography researchers using test data",
    "Seek independent review and interoperability validation."
  ],
  "orbit": [
    "Editorial showcase",
    "People researching product choices",
    "Improve evidence-backed comparisons and buyer clarity."
  ],
  "press": [
    "Sample-data preview",
    "Independent newsletter publishers",
    "Validate sponsorship workflows before live customer use."
  ]
};
export const products = [
  {
    "id": "origin",
    "name": "Origin Thinkers Academy",
    "field": "Learning",
    "slug": "Origin-Thinkers-Academy",
    "line": "Learning begins with wonder.",
    "description": "Explore science, maths and philosophy through guided inquiry.",
    "capabilities": "Junior and Advanced study, guided practice and an interactive knowledge map.",
    "limits": "These independent courses do not confer academic credit.",
    "color": "#355e91",
    "pale": "#dce8f5",
    "art": "book",
    "source": true,
    "url": "https://mongwoi-labs.github.io/Origin-Thinkers-Academy/"
  },
  {
    "id": "german",
    "name": "German Pocket Teacher",
    "field": "Learning",
    "slug": "German-Pocket-Teacher",
    "line": "A language is another world.",
    "description": "Study German with guided lessons, spoken examples and mock exams.",
    "capabilities": "Level-based lessons, 18,360 topic flashcards, listening practice and mock exams.",
    "limits": "Keep a backup of your local progress. Mock exams do not award official qualifications.",
    "color": "#ae603b",
    "pale": "#f4e1cd",
    "art": "language",
    "source": true,
    "url": "https://mongwoi-labs.github.io/German-Pocket-Teacher/"
  },
  {
    "id": "praxis",
    "name": "PraxisForge",
    "field": "Learning",
    "slug": "PraxisForge",
    "line": "Learn through doing.",
    "description": "Build job skills through simulated briefs and practical projects.",
    "capabilities": "Guided simulations, a Project Studio and a skill passport for recording completed work.",
    "limits": "The assignments are simulations. They do not confer employment or internship credit.",
    "color": "#856a42",
    "pale": "#eee3cf",
    "art": "forge",
    "source": true,
    "url": "https://mongwoi-labs.github.io/PraxisForge/"
  },
  {
    "id": "finalora",
    "name": "Finalora",
    "field": "Creation",
    "slug": "Finalora",
    "line": "Prepare the work. Deliver with confidence.",
    "description": "Prepare images, audio and video for publishing in your browser.",
    "capabilities": "Video, image, audio, captions, documents and delivery checks.",
    "limits": "Checks do not guarantee platform acceptance or copyright clearance.",
    "color": "#6d609e",
    "pale": "#e6dff2",
    "art": "media",
    "source": true,
    "url": "https://mongwoi-labs.github.io/Finalora/"
  },
  {
    "id": "lantern",
    "name": "The Lantern Library",
    "field": "Knowledge",
    "slug": "lantern-library",
    "line": "Books belong within reach.",
    "description": "Read open textbooks, save your place or download the original PDF.",
    "capabilities": "15 open textbooks, subject search, PDF downloads and a browser-local Study Desk.",
    "limits": "Exact editions depend on rights review and mirror integrity.",
    "color": "#8b556b",
    "pale": "#f0dce4",
    "art": "library",
    "source": false,
    "url": "https://mongwoi-labs.github.io/lantern-library/"
  },
  {
    "id": "everhold",
    "name": "Everhold",
    "field": "Human systems",
    "slug": "Everhold",
    "line": "Let what matters carry on.",
    "description": "Software exploring continuity planning for responsibilities and trusted helpers.",
    "capabilities": "Local planning, responsibility and recovery workflows.",
    "limits": "Not an emergency service or legal advice; security review continues.",
    "color": "#447970",
    "pale": "#dbece4",
    "art": "continuity",
    "source": true,
    "url": "https://mongwoi-labs.github.io/Everhold/"
  },
  {
    "id": "aetheris",
    "name": "Aetheris",
    "field": "Science",
    "slug": "Aetheris",
    "line": "Make the atmosphere understandable.",
    "description": "Weather and atmosphere visualization using modeled environmental information.",
    "capabilities": "Place search, atmospheric conditions and scientific visualization.",
    "limits": "Model data is not a local sensor measurement or emergency warning.",
    "color": "#416e9d",
    "pale": "#daeaf6",
    "art": "weather",
    "source": true,
    "url": "https://mongwoi-labs.github.io/Aetheris/"
  },
  {
    "id": "aevum",
    "name": "Aevum Cipher",
    "field": "Security",
    "slug": "Aevum-Cipher",
    "line": "Privacy beyond time.",
    "description": "Browser-local hybrid post-quantum cryptography research.",
    "capabilities": "Experimental text and file encryption with documented design.",
    "limits": "Not independently audited; use test data only.",
    "color": "#596780",
    "pale": "#e1e5ef",
    "art": "shield",
    "source": true,
    "url": "https://mongwoi-labs.github.io/Aevum-Cipher/"
  },
  {
    "id": "orbit",
    "name": "OrbitPick",
    "field": "Discovery",
    "slug": "OrbitLink",
    "line": "Choose with understanding.",
    "description": "Editorial product discovery and informed comparison.",
    "capabilities": "Product categories, guides and source-backed model records.",
    "limits": "No active offers, live prices or checkout service claimed.",
    "color": "#46727d",
    "pale": "#d9e9ec",
    "art": "orbit",
    "source": false,
    "url": "https://mongwoi-labs.github.io/OrbitLink/"
  },
  {
    "id": "press",
    "name": "PressPaid",
    "field": "Creation",
    "slug": "PressPaid",
    "line": "Make sponsorship work simpler.",
    "description": "Newsletter sponsorship workflow software with a public sample-data preview.",
    "capabilities": "Sponsor pipeline, slot booking and invoice workflow.",
    "limits": "Preview only: do not enter actual customer information.",
    "color": "#936943",
    "pale": "#f3e8d6",
    "art": "press",
    "source": false,
    "url": "https://mongwoi-labs.github.io/PressPaid/"
  },
  {
    "id": "hub",
    "name": "TOHKHHUI Learning Hub",
    "field": "Learning",
    "slug": "Tohkkhui-Learning-Hub",
    "line": "Plan a path through a new subject.",
    "description": "Turn a collection of resources into a personal study plan.",
    "capabilities": "Topic pathways, a resource directory and a focused study studio.",
    "limits": "External resources have their own terms and availability.",
    "color": "#56618d",
    "pale": "#dcdff3",
    "art": "library",
    "source": true,
    "url": "https://mongwoi-labs.github.io/Tohkkhui-Learning-Hub/"
  }
].map(p => ({ ...p, stage: releaseDetails[p.id][0], audience: releaseDetails[p.id][1], direction: releaseDetails[p.id][2] }));
