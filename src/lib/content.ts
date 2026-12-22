// Single source of truth: the CV (dated Dec 2026). Nothing here is invented.

export const person = {
  name: "Muhammad Iqbal Latif",
  short: "Iqbal",
  email: "fa23-bct-026@isbstudent.comsats.edu.pk",
  phone: "+92 332 889 9801",
  phoneHref: "+923328899801",
  base: "Islamabad, Pakistan",
};

export interface ChapterDef {
  id: string;
  label: string;
  /** scroll length of the chapter in viewport heights */
  vh: number;
  /** headline rendered as 3D geometry */
  lines: string[];
  /** em size of headline as % of viewport width */
  emVw: number;
  /** vertical centre of headline block, fraction of visible height above view centre */
  yc: number;
  fov: number;
  theme: "dark" | "sand";
}

export const chapters: ChapterDef[] = [
  { id: "hero", label: "Hero", vh: 300, lines: ["STILL A", "STUDENT.", "ALREADY IN", "THE WIRE."], emVw: 9.6, yc: 0.02, fov: 58, theme: "dark" },
  { id: "profile", label: "Profile", vh: 260, lines: ["MUHAMMAD", "IQBAL LATIF"], emVw: 8, yc: 0.17, fov: 48, theme: "dark" },
  { id: "experience", label: "Experience", vh: 360, lines: ["FIELD", "EXPERIENCE"], emVw: 8, yc: 0.17, fov: 62, theme: "dark" },
  { id: "deepguard", label: "DeepGuard", vh: 520, lines: ["DEEPGUARD"], emVw: 11, yc: 0.17, fov: 70, theme: "dark" },
  { id: "builds", label: "Builds", vh: 420, lines: ["SELECTED", "BUILDS"], emVw: 8, yc: 0.17, fov: 58, theme: "dark" },
  { id: "arsenal", label: "Arsenal", vh: 420, lines: ["ARSENAL"], emVw: 11, yc: 0.17, fov: 62, theme: "dark" },
  { id: "record", label: "Record", vh: 640, lines: ["RECORD"], emVw: 11, yc: 0.17, fov: 50, theme: "sand" },
  { id: "contact", label: "Contact", vh: 240, lines: ["CONTACT"], emVw: 11, yc: 0.17, fov: 56, theme: "dark" },
];

export const hero = {
  sub: "Final-year B.S. Cyber Security candidate at COMSATS University Islamabad, CRTA-certified red-team operator, TryHackMe top 1% globally.",
  cta: "See the work",
};

export const profile = {
  facts: [
    ["Degree", "B.S. Cyber Security"],
    ["University", "COMSATS University Islamabad"],
    ["CGPA", "3.45 / 4.00"],
    ["Expected", "July 2027"],
    ["Based in", "Islamabad, Pakistan"],
  ] as const,
};

export const experience = [
  {
    role: "Vulnerability Assessment Intern",
    org: "Watchium Digital Security",
    date: "Jun–Jul 2026",
    points: [
      "Static and dynamic analysis of Android apps.",
      "API security testing, traffic analysis, reverse engineering, code-obfuscation assessment.",
      "Findings mapped to OWASP Mobile Top 10 and MASVS.",
      "Risk-rated with CVSS/CWE; remediation reports delivered.",
    ],
  },
  {
    role: "SOC & Cybersecurity Intern",
    org: "ITSOLERA Pvt Ltd, Islamabad",
    date: "Jun–Aug 2026",
    points: [
      "Built a Wazuh–n8n security automation workflow.",
      "Investigated malware traffic; extracted IOCs enriched with threat intel.",
      "Monitored telemetry in ELK and Wazuh.",
      "Supported endpoint security, firewall integration, incident response.",
    ],
  },
];

export const deepguard = {
  meta: "Final Year Project · 2026–Present",
  stages: [
    {
      tag: "What it is",
      title: "An explainable npm supply-chain security analyser.",
      body: "Built to speed up triage of suspicious dependency changes.",
    },
    {
      tag: "How it detects",
      title: "Malicious package updates, caught three ways.",
      body: "Differential code analysis, static + dynamic analysis, and ML with CodeBERT.",
    },
    {
      tag: "What it produces",
      title: "A verdict you can read.",
      body: "Attack-chain scoring and compliance mapping.",
    },
  ],
  // nodes labelled in the 3D dependency graph — each is a real DeepGuard capability
  nodes: [
    "differential code analysis",
    "static analysis",
    "dynamic analysis",
    "CodeBERT",
    "attack-chain score",
    "compliance mapping",
  ],
};

export const builds = [
  {
    name: "DeepGuard",
    meta: "Final Year Project · 2026–Present",
    text: "Explainable npm supply-chain security analyser. See chapter 04.",
  },
  {
    name: "Chess Encryption Document System",
    meta: "Applied Cryptography · 2024",
    text: "Secure document workflow built around a custom cipher whose key transformations follow chess-piece movement.",
  },
  {
    name: "Local Gaming Platform",
    meta: "Full-stack · 2025",
    text: "Locally hosted browser gaming platform with an integrated Node.js service and responsive multiplayer interface.",
  },
  {
    name: "Hack The Box lab work",
    meta: "2024–Present",
    text: "Full exploitation chains — foothold, pivoting, privilege escalation — with technical write-ups.",
  },
];

export const arsenal = {
  offensive: ["Active Directory", "Web & API testing", "Android security", "Privilege escalation", "Reverse engineering", "Binary exploitation", "OSINT"],
  defensive: ["Incident response", "Malware analysis", "Threat intelligence", "Endpoint security"],
  tools: ["Burp Suite", "Nmap", "Metasploit", "OpenVAS", "Ghidra", "IDA Pro", "Wireshark", "Splunk", "ELK", "Wazuh", "n8n", "CTFd", "Linux"],
};

export const record = [
  {
    when: "2023–27",
    title: "B.S. Cyber Security",
    org: "COMSATS University Islamabad",
    text: "CGPA 3.45.",
  },
  {
    when: "2024",
    title: "CEH training course",
    org: "MetaPi Technologies / NAVTTC",
    text: "",
  },
  {
    when: "May 2024 – Present",
    title: "CTF Tech & Organizing Team",
    org: "Cyber-Hacktivators Club",
    text: "Co-organized a multi-university CTF with 50 teams — 30 advanced to the onsite final. Designed OSINT and digital-forensics challenges; deployed and monitored them on CTFd.",
    big: "50 teams · 30 to the final",
  },
  {
    when: "2024 – Present",
    title: "Hack The Box",
    org: "",
    text: "Penetration testing, binary exploitation, OSINT labs.",
  },
  {
    when: "2026",
    title: "Certified Red Team Analyst (CRTA)",
    org: "CyberWarFare Labs",
    text: "Credential ID CRTA-6a6ec19b8aed14e94c95e9f4.",
  },
  {
    when: "In progress",
    title: "Active Directory Red Team Specialist (AD-RTS)",
    org: "CyberWarFare Labs",
    text: "",
  },
];

export const contact = {
  line: "Open to internships, authorized security testing, research, and technically ambitious collaborations.",
};
