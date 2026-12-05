/**
 * All copy and editable facts live here.
 * Empty strings are intentional placeholders: the UI renders them as clearly
 * labelled, non-clickable placeholders instead of broken links.
 */

export const LINKS = {
  email: '', // e.g. 'you@domain.com'
  linkedin: '', // e.g. 'https://www.linkedin.com/in/your-handle'
  github: '', // e.g. 'https://github.com/your-handle'
  resume: '', // e.g. '/Daksh-Masulkar-Resume.pdf' (put the file in /public)
};

export const NAV = [
  { id: 'portrait', label: 'PORTRAIT' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'ARSENAL' },
  { id: 'projects', label: 'WORK' },
  { id: 'education', label: 'PATH' },
  { id: 'contact', label: 'CONTACT' },
] as const;

export const HERO = {
  lines: ['DAKSH', 'MASULKAR'],
  subtitle: 'BUILDING TOMORROW. ONE LINE AT A TIME.',
  meta: ['18 YEARS OLD', 'AI & DS ENGINEER', 'INDIA'],
  intro:
    'An aspiring engineer exploring the intersection of artificial intelligence, technology, creativity, and human potential.',
};

export const ABOUT = [
  {
    no: '01',
    title: 'THE BEGINNING',
    text: "Meet Daksh Masulkar — an ambitious 18-year-old technology enthusiast pursuing a Bachelor of Technology in Artificial Intelligence and Data Science at Ajeenkya D Y Patil University. Young in age, but driven by a mindset that refuses to settle for ordinary. With a growing passion for programming, emerging technologies, and artificial intelligence, Daksh is building the foundation to become an engineer who doesn't simply adapt to the future but actively contributes to creating it.",
  },
  {
    no: '02',
    title: 'THE MINDSET',
    text: 'Curiosity is his starting point, but execution is what defines his ambition. From exploring Python and software development to experimenting with AI-powered applications and digital experiences, Daksh believes that every challenge is an opportunity to learn something extraordinary. He approaches technology with an experimental mindset, embraces the process of learning through mistakes, and constantly looks for ways to turn ideas into meaningful creations.',
  },
  {
    no: '03',
    title: 'THE VISION',
    text: 'His ambition extends beyond earning a degree or securing a job. Daksh wants to develop the technical expertise, creative thinking, and problem-solving abilities required to build impactful technology. With an interest in artificial intelligence, entrepreneurship, and innovation, he is focused on becoming a versatile engineer capable of contributing to ambitious projects and collaborating with people who think beyond limitations. His journey is only beginning, and he intends to make every step count.',
  },
];

// Descriptions say what each skill is *for*. No proficiency levels are claimed.
export const SKILLS = [
  { name: 'Python', desc: 'A first language for logic, automation and AI experiments.' },
  { name: 'C Programming', desc: 'Learning how memory, pointers and low-level fundamentals work.' },
  { name: 'HTML', desc: 'Structuring pages with semantic, accessible markup.' },
  { name: 'CSS', desc: 'Layout, typography and motion for the visual side of the web.' },
  { name: 'JavaScript', desc: 'Adding behaviour and interaction to the interfaces I design.' },
  { name: 'Git', desc: 'Tracking changes so experiments never cost me the working version.' },
  { name: 'GitHub', desc: 'Hosting code and learning to collaborate in the open.' },
  { name: 'AI Tools', desc: 'Exploring AI-assisted workflows for building and learning faster.' },
  { name: 'Prompt Engineering', desc: 'Learning to direct language models with clear, structured instructions.' },
  { name: 'Problem Solving', desc: 'Breaking messy problems into smaller steps and working through them.' },
];

export type PreviewKind = 'study' | 'voice' | 'college';

export interface Project {
  no: string;
  title: string;
  desc: string;
  tech: string[];
  status: string;
  preview: PreviewKind;
  github: string; // placeholder until a repo is public
  demo: string; // placeholder until something is genuinely deployed
}

// Tech tags describe platform / domain from the project descriptions.
// Replace with the real stack once it is settled.
export const PROJECTS: Project[] = [
  {
    no: '01',
    title: 'AI STUDY ASSISTANT',
    desc: 'An AI-powered study companion designed to help students understand concepts, organize learning, and improve productivity across Android and Windows.',
    tech: ['Android', 'Windows', 'AI'],
    status: 'IN DEVELOPMENT',
    preview: 'study',
    github: '',
    demo: '',
  },
  {
    no: '02',
    title: 'AI VOICE ASSISTANT',
    desc: 'An experimental AI assistant exploring conversational interfaces, voice interactions, and intelligent digital assistance.',
    tech: ['AI', 'Voice interface', 'Conversational UI'],
    status: 'EXPERIMENTAL',
    preview: 'voice',
    github: '',
    demo: '',
  },
  {
    no: '03',
    title: 'COLLEGE MANAGEMENT PLATFORM',
    desc: 'A student-focused management platform concept designed around accessibility, organized information, and security-conscious architecture.',
    tech: ['Concept', 'Accessibility', 'Security-conscious design'],
    status: 'CONCEPT',
    preview: 'college',
    github: '',
    demo: '',
  },
];

export const EDUCATION = {
  institution: 'Ajeenkya D Y Patil University',
  degree: 'Bachelor of Technology — Artificial Intelligence & Data Science',
  status: 'UNDERGRADUATE STUDENT',
};

// Only verified entries belong here. Empty `items` renders an honest placeholder.
export const RECORDS: { title: string; items: string[] }[] = [
  { title: 'HACKATHONS', items: [] },
  { title: 'TECHNICAL LEARNING', items: [] },
  { title: 'CERTIFICATIONS', items: [] },
  { title: 'WORKSHOPS', items: [] },
  { title: 'ACHIEVEMENTS', items: [] },
];

export const CONTACT = {
  headline: ["LET'S BUILD", 'SOMETHING', 'THAT MATTERS.'],
  text: 'Always open to meaningful collaborations, ambitious ideas, learning opportunities, and conversations about technology.',
};

export const FOOTER = {
  left: 'DAKSH MASULKAR © 2026',
  right: "DESIGNED WITH INTENTION. BUILT FOR WHAT'S NEXT.",
};
