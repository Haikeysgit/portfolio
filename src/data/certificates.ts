export interface Certificate {
  year: string;
  issuer: string;
  title: string;
  href: string;
  /** Thumbnail of the certificate in /public. Without one, a plain issuer tile is shown. */
  preview?: string;
}

export const certificates: Certificate[] = [
  { year: '2026', issuer: 'Mercor', title: 'Introduction to Agents: AI Agent Evaluation', href: 'https://work.mercor.com/learn/verify/MRC-2026-RR2Q3D72', preview: '/images/certificates/mercor-agents.webp' },
  { year: '2026', issuer: 'Udemy', title: 'Machine Learning & AI', href: 'https://www.udemy.com/certificate/UC-9c4b65e4-9fc9-4f7f-b470-316ce5055d1e/', preview: '/images/certificates/udemy-ml-ai.webp' },
  { year: '2026', issuer: 'Udemy', title: 'Web Development Masterclass', href: 'https://www.udemy.com/certificate/UC-e5f3f897-5f28-45c3-a6c6-2ffced6a6853/', preview: '/images/certificates/udemy-web-dev.webp' },
  { year: '2025', issuer: 'Cyfrin Updraft', title: 'Solidity 101', href: 'https://profiles.cyfrin.io/u/haikeys/achievements/solidity', preview: '/images/certificates/cyfrin-solidity.webp' },
  { year: '2025', issuer: 'Cyfrin Updraft', title: 'Blockchain Basics', href: 'https://profiles.cyfrin.io/u/haikeys/achievements/blockchain-basics' },
  { year: '2021', issuer: 'Udemy', title: 'Python Crash Course', href: 'https://www.udemy.com/certificate/UC-df895ef9-128c-4a0d-9c15-842dfbf0a9c3/', preview: '/images/certificates/udemy-python.webp' },
];
