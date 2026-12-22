import { Linkedin, Twitter, Instagram, FileText } from 'lucide-react';

export const PLATFORMS = [
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, charLimit: 3000, hint: 'Professional post' },
  { id: 'blog', label: 'Blog', icon: FileText, charLimit: null, hint: 'Long-form article' },
  { id: 'twitter', label: 'X / Twitter', icon: Twitter, charLimit: 280, hint: 'Short post' },
  { id: 'instagram', label: 'Instagram', icon: Instagram, charLimit: 2200, hint: 'Caption and visual' },
];

export const getPlatform = (id) => PLATFORMS.find((p) => p.id === id) || PLATFORMS[0];
