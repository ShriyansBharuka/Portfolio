// The whole route lives here. To add a stop, add one object to `stations`.
//
// kind:
//   'origin'  grey  — where I come from
//   'main'    orange — things I built and still run or maintain
//   'branch'  blue   — built in a weekend at a hackathon
//   'next'    the open end of the line
//
// Anything in [SQUARE BRACKETS] is a placeholder for Shriyans to fill in.

const GH = 'https://github.com/ShriyansBharuka'

export const stations = [
  {
    id: 'aurangabad',
    kind: 'origin',
    name: 'Aurangabad',
    when: '2023',
    tagline: 'Where the line starts.',
    body: 'SSC at Cambridge School (95.4%). My first programs were in C, C++ and Java.',
    stack: ['C', 'C++', 'Java'],
  },
  {
    id: 'vjti',
    kind: 'main',
    name: 'VJTI Mumbai',
    when: '2025',
    tagline: 'B.Tech IT, batch of 2029. Second year now.',
    body: 'MHT-CET 99.49 percentile and JEE Main 95.9 percentile got me on the train. Python, React and FastAPI got me moving.',
    stack: ['Python', 'React', 'FastAPI', 'MongoDB'],
  },
  {
    id: 'cognitask',
    kind: 'branch',
    name: 'CogniTask',
    when: 'HackXcelerate 2026 · Finalist',
    tagline: 'A to-do list that knows when you are tired.',
    body: 'Reorders your tasks based on how much mental load you are carrying, using the Gemini API.',
    stack: ['React', 'Flask', 'Gemini API'],
  },
  {
    id: 'lynx',
    kind: 'main',
    name: 'Lynx Fashions business system',
    when: 'Feb 2026 · In production',
    tagline: 'The software a real uniform business runs on, every day.',
    body: 'Enquiries, quotations, orders, PDF documents and role-based access for staff. Frontend on Vercel, API on Render, data on MongoDB Atlas.',
    stack: ['React', 'FastAPI', 'MongoDB', 'RBAC'],
    links: [{ label: 'Live', href: 'https://lynx-fashions.vercel.app' }],
  },
  {
    id: 'warpulse',
    kind: 'main',
    name: 'WarPulse',
    when: 'Mar 2026',
    tagline: 'Built inside one news cycle.',
    body: 'A real-time conflict news dashboard with a live ticker and a faction tracker, shipped as a single HTML file while the story was still live.',
    stack: ['JavaScript', 'GNews API'],
    links: [
      { label: 'Live', href: 'https://warpulse-flax.vercel.app' },
      { label: 'Code', href: `${GH}/warpulse` },
    ],
  },
  {
    id: 'algotrade',
    kind: 'main',
    name: 'AlgoTrade ML',
    when: 'Mar 2026 · Paper trading',
    tagline: 'Decides what kind of market it is in before it decides to trade.',
    body: 'Detects bull, sideways, bear and crisis regimes from the VIX, then gates every trade on it. A walk-forward test reached a Sharpe ratio of 1.06. A Monte Carlo stress test then said there were too few trades to trust that, so it stays on paper money.',
    stack: ['Python', 'XGBoost', 'LightGBM', 'Alpaca'],
    metric: { value: '1.06', label: 'walk-forward Sharpe' },
  },
  {
    id: 'cravemap',
    kind: 'main',
    name: 'CraveMap',
    when: 'Apr 2026 · Live',
    tagline: 'Paste a food reel. Get a map.',
    body: 'Listens to Instagram reels and YouTube Shorts, reads the frames, and pins every restaurant mentioned on a map you can share. Every processed reel is kept, so one day it can run on its own small model.',
    stack: ['React', 'FastAPI', 'MongoDB', 'Whisper', 'LLaMA'],
    links: [{ label: 'Live', href: 'https://reel-eats-seven.vercel.app' }],
  },
  {
    id: 'trustmesh',
    kind: 'branch',
    name: 'TrustMesh',
    when: 'SYN3RGY 3.0 · [MONTH YEAR]',
    tagline: 'Is that AI agent still running the code it should?',
    body: 'A runtime integrity system for autonomous AI agents. [ONE LINE ON HOW IT WORKS OR HOW IT PLACED]',
    stack: ['[STACK]'],
  },
  {
    id: 'ghostnet',
    kind: 'branch',
    name: 'GhostNet',
    when: 'INVASION · [MONTH YEAR]',
    tagline: 'Messages that still get through when the network is gone.',
    body: 'An emergency mesh network over Bluetooth Low Energy. [ONE LINE ON HOW IT WORKS OR HOW IT PLACED]',
    stack: ['BLE', '[STACK]'],
  },
  {
    id: 'anvesh',
    kind: 'main',
    name: 'ANVESH',
    when: 'Aug 2026 · Team project',
    tagline: 'Which sea creatures are in this water sample?',
    body: 'An environmental DNA pipeline: upload raw sequencing reads, get species, confidence, conservation flags and biodiversity scores. The best finding was a bug: reads from the reverse DNA strand scored 0.38% accuracy until we classified both orientations.',
    stack: ['Python', 'scikit-learn', 'FastAPI', 'React'],
    metric: { value: '98.66%', label: 'test accuracy, 500 species' },
    links: [
      { label: 'Live', href: 'https://e-dna-seven.vercel.app' },
      { label: 'Code', href: `${GH}/eDNA` },
    ],
  },
  {
    id: 'targetleak',
    kind: 'main',
    name: 'TargetLeak',
    when: 'Sep 2026 · On PyPI',
    tagline: 'Did your model learn, or did you leak?',
    body: 'A pip-installable tool that finds the columns secretly carrying the answer in a training set, before you ship a model whose test score was never real. Swept across 96 public datasets, with every bug it hit written down.',
    stack: ['Python', 'pandas', 'PyPI'],
    metric: { value: '93%', label: 'of planted leaks found' },
    links: [
      { label: 'pip install targetleak', href: 'https://pypi.org/project/targetleak/' },
      { label: 'Code', href: `${GH}/TargetLeak` },
    ],
  },
  {
    id: 'auditpilot',
    kind: 'branch',
    name: 'AuditPilot',
    when: 'ELEVATE 1.0, DJSCE · Oct 2026',
    tagline: 'Audit every invoice, not a sample.',
    body: 'An AI-run statutory revenue audit: 16 detector families test 100% of the books, and the whole audit is exposed as an MCP server (a standard way for AI agents to use tools) with 53 tools.',
    stack: ['Next.js', 'FastAPI', 'Supabase', 'MCP'],
    metric: { value: '100%', label: 'of invoices tested' },
    links: [
      { label: 'Live', href: 'https://audit-pilot-rosy.vercel.app' },
      { label: 'Code', href: `${GH}/Audit-Pilot` },
    ],
  },
  {
    id: 'pr-analyser',
    kind: 'main',
    name: 'PR Analyser',
    when: 'Oct 2026',
    tagline: 'AI that shows its evidence.',
    body: 'A local-first agent that reviews incoming changes and repairs Python dependency problems, then proves each claim by running real tests. Every statement is labelled observed, verified or AI opinion.',
    stack: ['Python', 'pytest', 'git'],
    links: [{ label: 'Code', href: `${GH}/PR-Analyser` }],
  },
  {
    id: 'doppel',
    kind: 'branch',
    name: 'Doppel',
    when: 'D3COY 2026 · Oct 2026',
    tagline: 'Its credentials are valid. But is it still itself?',
    body: 'A security gateway that spots identity drift in autonomous AI agents, using signed role contracts. Still in progress.',
    stack: ['FastAPI', 'React', 'JWT', 'Gemini'],
    links: [
      { label: 'Live', href: 'https://doppel-brown.vercel.app' },
      { label: 'Code', href: `${GH}/Doppel` },
    ],
  },
  {
    id: 'next',
    kind: 'next',
    name: 'Next stop',
    when: 'Boarding now',
    tagline: 'Open source, and whatever I start next.',
    body: 'If you are building something interesting, this is where you get on.',
    stack: ['You?'],
  },
]

export const onBoard = {
  committees: ['E-Cell', 'Technovanza (sponsorship)', 'Digital VJTI', 'Enthusia'],
  ctf: 'picoCTF, IIT Madras CTF: RSA, SQL injection, JWT, forensics, steganography',
  offClock: 'Badminton, HIMYM reruns, and eating my way through Mumbai.',
}

export const contact = {
  email: 'shriyansbharuka@gmail.com',
  github: GH,
  linkedin: 'https://www.linkedin.com/in/shriyans-bharuka/',
  openTo: '[OPEN TO: e.g. internships for summer 2027, hackathon teams]',
}
