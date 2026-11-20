import { ChildProfile, Theme } from './models';

export const MOCK_CHILD: ChildProfile = {
  firstName: 'Adam',
  avatar: '🧒',
  totalPoints: 250,
  gamesPlayed: 12,
  correctAnswers: 85
};

export const MOCK_THEMES: Theme[] = [
  { id: 'animals', name: 'Animals', description: 'Discover amazing animals!', icon: '🐾', color: '#e8f7ef' },
  { id: 'colors', name: 'Colors', description: 'Explore the world of colors!', icon: '🎨', color: '#fff0d8' },
  { id: 'numbers', name: 'Numbers', description: 'Learn to count!', icon: '🔢', color: '#e3f4ff' },
  { id: 'fruits', name: 'Fruits & Vegetables', description: 'Discover delicious fruits!', icon: '🍎', color: '#ffe6e6' },
  { id: 'body', name: 'Body Parts', description: 'Learn about your body!', icon: '👀', color: '#f0e9ff' },
  { id: 'family', name: 'Family', description: 'Discover family members!', icon: '👨‍👩‍👧', color: '#e4f8e9' },
  { id: 'transport', name: 'Transportation', description: 'Explore different vehicles!', icon: '🚗', color: '#e3f4ff' },
  { id: 'nature', name: 'Nature & Weather', description: 'Discover nature!', icon: '☀️', color: '#fff0d8' },
  { id: 'school', name: 'School Objects', description: 'Discover things at school!', icon: '🎒', color: '#e9e3ff' },
  { id: 'clothes', name: 'Clothes', description: 'Learn about clothes!', icon: '👕', color: '#ffe9f3' }
];
