export interface EditorialAuthor {
  id: string;
  name: string;
  role: string;
  credentials: string;
  avatar: string;
  bio: string;
  categories: string[];
  fieldSpecialties: string[];
}

export const FOUNDER_AUTHOR: EditorialAuthor = {
  id: 'roger_sikes',
  name: 'Roger Sikes',
  role: 'Founder & Lead Editor',
  credentials: 'Suburban Off-Grid Researcher & Independent Systems Builder',
  avatar: '/avatars/roger-sikes.svg',
  bio: 'Roger Sikes founded The Suburban Outpost to document practical, code-aware backup power, rainwater catchment, and emergency heating systems designed specifically for suburban lots and HOA neighborhoods.',
  categories: [
    'Urban & Fringe',
    'Solar & Power',
    'Water Systems',
    'Heating & Stoves',
    'Sanitation',
    'Legal & Codes'
  ],
  fieldSpecialties: [
    'LiFePO4 Backup Storage',
    'NEC 702 Transfer Switches',
    'Suburban Rainwater Catchment',
    'Clean-Burn Emergency Heating',
    'HOA & Municipal Code Research'
  ]
};

export const EDITORIAL_TEAM: Record<string, EditorialAuthor> = {
  roger_sikes: FOUNDER_AUTHOR
};

export const EDITORIAL_TEAM_LIST: EditorialAuthor[] = [FOUNDER_AUTHOR];

export function getAuthorForCategory(_category: string): EditorialAuthor {
  return FOUNDER_AUTHOR;
}

export function getAuthorByName(_name: string): EditorialAuthor {
  return FOUNDER_AUTHOR;
}
