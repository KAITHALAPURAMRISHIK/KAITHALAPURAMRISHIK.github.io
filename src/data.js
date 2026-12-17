export const profile = {
  name: 'Rishik Kaithalapuram',
  firstName: 'Rishik',
  lastName: 'Kaithalapuram',
  place: 'East Lansing, Michigan',
  coords: '42.7370° N, 84.4839° W',
  email: 'rishik.k.rk2005@gmail.com',
  github: 'https://github.com/KAITHALAPURAMRISHIK',
  linkedin: 'https://www.linkedin.com/in/rishik-kaithalapuram-686660293',
  year: 2026
}

export const chapters = [
  { id: 'prologue', label: 'Prologue', color: '#f2efe6' },
  { id: 'origin', label: 'Origin', color: '#121110' },
  { id: 'room', label: 'The room', color: '#173328' },
  { id: 'curriculum', label: 'The audit', color: '#f2efe6' },
  { id: 'patterns', label: 'Patterns', color: '#0b1220' },
  { id: 'builds', label: 'Builds', color: '#13263a' },
  { id: 'field', label: 'The field', color: '#1d1712' },
  { id: 'offclock', label: 'Off the clock', color: '#ff5a36' },
  { id: 'toolkit', label: 'Toolkit', color: '#121110' },
  { id: 'contact', label: 'Next', color: '#3b82f6' }
]

export const heroRoles = ['interactive maps', 'data tools', 'clean front ends', 'things people actually use']

export const origin = {
  lines: [
    'Every map starts with a single point.',
    'Mine was East Lansing, August 2023.',
    'Computer Science Engineering at Michigan State. Class of 2027.',
    'This is where the toolkit started.'
  ],
  courses: ['Data Structures', 'Algorithms', 'Computer Architecture', 'Cyber Security', 'Information Technology', 'Web Development', 'Object-Oriented Programming']
}

export const room = {
  total: 150,
  steps: [
    { title: 'Then I learned to teach.', body: 'PAL session leader for ISS 210 at Michigan State, since November 2025.' },
    { title: '150 students a session.', body: 'That is the average attendance at the review sessions I lead, outside of class.' },
    { title: 'Less lecture, more doing.', body: 'Problem solving, discussion and quick concept checks. Connecting what to learn with how to learn it.' }
  ]
}

export const audit = {
  intro: 'Course Auditing Intern at Rex K-12 (Computer Science for All). Remote, Jan to Mar 2026.',
  cards: [
    { big: '8', title: 'phases', body: 'A full audit of K-12 computer science curricula, run phase by phase.' },
    { big: '25+', title: 'courses', body: 'All from one catalog, each checked for usability, technical content and teaching quality.' },
    { big: '4', title: 'tracks', body: 'Cybersecurity, game development, Python and AP CS.' },
    { big: '3', title: 'standards', body: 'Every course checked against CSTA, ISTE and state standards.' },
    { big: '500k+', title: 'learning hours', body: 'Student learning hours on the AI-based learning platform I reviewed.' }
  ]
}

export const patterns = {
  project: 'Traffic Accident Hotspot Analyzer',
  date: 'Jan 2026',
  stack: ['Python', 'pandas', 'scikit-learn', 'REST API', 'folium', 'matplotlib'],
  steps: [
    { big: '50,000+', text: 'Chicago crash records, pulled from the city Open Data REST API across two years.' },
    { big: 'Noise.', text: 'Cleaned, filtered by location, and broken down by month, hour and day of week.' },
    { big: '100 m', text: 'DBSCAN with the haversine metric groups crashes that happen within 100 meters of each other.' },
    { big: 'Top 25', text: 'The highest-risk intersections, mapped in folium with matplotlib trends for the peak-risk hours.' }
  ]
}

export const builds = [
  {
    id: 'chat',
    name: 'AI Study Companion',
    date: 'Jan 2026',
    stack: ['React', 'JavaScript', 'OpenAI API', 'Git'],
    points: [
      'React front end with 8 reusable components, including a chat window and a session history sidebar.',
      'Streams answers in under 2 seconds with retry logic for failed API calls, tested on about 200 queries.',
      'Used it for 3 courses over a semester and cut my review time by about 40%.'
    ]
  },
  {
    id: 'backup',
    name: 'Automated Backup & Recovery',
    date: 'Nov 2025',
    stack: ['Python', 'AWS S3', 'boto3', 'SHA-256', 'SMTP'],
    points: [
      'Automates archiving, integrity checks, cloud storage and restores.',
      'Stores archives in AWS S3 through boto3 and verifies every restored file against SHA-256 manifests.',
      'Failure handling, logging and SMTP email alerts surface errors in real time.'
    ]
  }
]

export const field = {
  role: 'Research Assistant, Web Development',
  org: 'Lark Lab · MSU Dept. of Plant, Soil and Microbial Sciences',
  when: 'Oct 2026 to now',
  steps: [
    { title: 'Now I map water.', body: 'I build the front end of the Irrigation Explorer, an interactive web map of irrigated land.' },
    { title: 'React, TypeScript, Vite.', body: 'Fed by Google Earth Engine data. I also lead scoping for its microsite.' },
    { title: '75 farmers.', body: 'That is who sees the live demo. It has to be fast, clear and obvious on the first click.' },
    { title: 'And intact U.S. lands.', body: 'For the Land Use Change Initiative (LUCI) map I added an About panel, county-level popups and a CRP pipeline extension.' }
  ]
}

export const offclock = {
  stat: 15,
  suffix: '%',
  statText: 'lower event costs',
  role: 'Director of Logistics, Indian Student Organisation',
  when: 'Michigan State University · Fall 2025 to now',
  points: [
    'I run logistics for large campus events: vendor contracts, inventory and facility bookings.',
    'Renegotiated venue and catering contracts and cut overall event spending by about 15% without dropping quality.'
  ]
}

export const skills = [
  { group: 'Languages', color: '#3b82f6', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'C++', 'C', 'SQL', 'HTML', 'CSS', 'MATLAB'] },
  { group: 'Frameworks & tech', color: '#ff6a3d', items: ['React', 'OpenAI API', 'AWS S3', 'boto3', 'Linux', 'REST APIs', 'JSON', 'pandas', 'scikit-learn'] },
  { group: 'Tools', color: '#22c55e', items: ['Git', 'GitHub', 'Jenkins', 'JUnit', 'Vite', 'Google Earth Engine', 'VS Code'] },
  { group: 'Concepts', color: '#eab308', items: ['DSA', 'OOP', 'Front-End', 'Component Design', 'API Integration', 'Generative AI', 'Testing', 'Debugging', 'Cloud Storage'] }
]

export const chatDemo = {
  question: 'Explain Big O like I have an exam tomorrow',
  answer: 'Big O tells you how the work grows as the input grows. O(1) stays flat, O(n) grows in a line, O(n²) blows up fast. Count the loops.'
}

export const backupFiles = ['notes_week3.pdf', 'lab4_report.docx', 'photos_2025.zip', 'thesis_draft.md', 'budget.xlsx', 'project_src.tar', 'syllabus.pdf', 'backup.db']
