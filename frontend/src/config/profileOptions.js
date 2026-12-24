// Rich Profile Expression Options & Aura Guide for Flayra

export const AURA_OPTIONS = [
  { id: 'Radiant Rose', color: '#FF2A5E', desc: 'Warm, romantic, expressive energy' },
  { id: 'Midnight Gold', color: '#D4AF37', desc: 'Confident, ambitious, classy vibe' },
  { id: 'Electric Violet', color: '#8B5CF6', desc: 'Creative, bold, curious mind' },
  { id: 'Classic Purple', color: '#A855F7', desc: 'Calm, loyal, thoughtful presence' },
  { id: 'Ocean Calm', color: '#0EA5E9', desc: 'Peaceful, deep thinker, good listener' },
  { id: 'Emerald Zen', color: '#10B981', desc: 'Grounded, kind, positive energy' },
];

export const INTENT_OPTIONS = [
  'Campus Soulmate',
  'Deep Conversations',
  'Late Night Vibes',
  'Casual Connections',
  'Study Partner',
  'New Friends',
  'Hangout Buddy',
  'Not Sure Yet',
];

export const MOOD_OPTIONS = [
  'Happy & Chill',
  'Looking to Talk',
  'Up for Coffee',
  'Focused / Studying',
  'Feeling Adventurous',
  'Music & Headphones',
  'Playful & Joking',
  'Cozy & Quiet',
];

export const STYLE_OPTIONS = [
  'Minimalist',
  'Streetwear',
  'Classic / Formal',
  'Casual Cozy',
  'Sporty / Athleisure',
  'Ethnic / Traditional',
  'Vintage / Retro',
  'Boho / Artistic',
  'Techwear',
];

export const THINKING_OPTIONS = [
  'Deep Thinker',
  'Creative & Visual',
  'Logical & Analytical',
  'Empathetic',
  'Big Dreamer',
  'Practical & Real',
  'Spontaneous',
  'Curious Learner',
  'Optimistic',
];

export const PERSONALITY_OPTIONS = [
  'Introvert',
  'Ambivert',
  'Extrovert',
  'Good Listener',
  'Natural Leader',
  'Funny / Meme Lover',
  'Always Helping',
  'Night Owl',
  'Early Bird',
  'Overthinker',
  'Go-Getter',
];

export const LIKES_OPTIONS = [
  'Long Walks',
  'Deep Talks',
  'Rainy Days',
  'Road Trips',
  'Live Music',
  'Honesty',
  'Kindness',
  'Dogs & Cats',
  'Stargazing',
  'Photography',
  'Board Games',
  'Handwritten Notes',
  'Sunsets',
  'Trying New Food',
];

export const DISLIKES_OPTIONS = [
  'Small Talk',
  'Fake Vibes',
  'Ghosting',
  'Rudeness',
  'Crowded Places',
  'Late Replies',
  'Dishonesty',
  'Loud Chewing',
  'Ego / Showing Off',
  'Drama / Gossip',
  'Waking Up Early',
];

export const PLACE_OPTIONS = [
  'Quiet Cafes',
  'Campus Lawn',
  'Library',
  'Beach',
  'Mountains',
  'Rooftops',
  'Parks',
  'Late-Night Drives',
  'City Markets',
  'Museums',
  'Bookstores',
  'Tea Stalls',
];

export const FOOD_OPTIONS = [
  'Biryani',
  'Pizza',
  'Street Food',
  'South Indian',
  'North Indian',
  'Gujarati Thali',
  'Chinese / Noodles',
  'Italian / Pasta',
  'Burgers & Fries',
  'Sushi',
  'Momos',
  'Desserts & Cake',
  'Chai / Coffee',
  'Home-cooked Food',
];

export const getSafePhotoUri = (photos) => {
  const first = Array.isArray(photos) ? photos[0] : null;
  if (!first || typeof first !== 'string') return null;
  // Ignore dead ephemeral web blob URLs from previous sessions
  if (first.startsWith('blob:')) return null;
  return first;
};
