import { Linkedin, Twitter, Instagram, FileText } from 'lucide-react';

export const PLATFORMS = [
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, charLimit: 3000 },
  { id: 'blog', label: 'Blog', icon: FileText, charLimit: null },
  { id: 'twitter', label: 'X / Twitter', icon: Twitter, charLimit: 280 },
  { id: 'instagram', label: 'Instagram', icon: Instagram, charLimit: 2200 },
];

export const getPlatform = (id) => PLATFORMS.find((p) => p.id === id) || PLATFORMS[0];
