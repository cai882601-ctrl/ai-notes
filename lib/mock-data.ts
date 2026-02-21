// Mock data for development without backend

export interface Note {
  id: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
}

export interface User {
  id: string
  name: string
  email: string
  avatar: string
}

// Mock user
export const mockUser: User = {
  id: 'user-1',
  name: 'Demo User',
  email: 'demo@example.com',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
}

// Mock notes
export const mockNotes: Note[] = [
  {
    id: 'note-1',
    title: 'Getting Started with AI Notes',
    content: `# Welcome to AI Notes

This is your first note! AI Notes helps you organize your thoughts and leverage AI to understand your content better.

## Features

- **Markdown Support**: Write in Markdown with real-time preview
- **AI Q&A**: Ask questions about your notes
- **Dark Mode**: Easy on the eyes

## Getting Started

1. Create a new note
2. Write in Markdown
3. Use the AI assistant to ask questions

\`\`\`javascript
// Example code block
const greeting = "Hello, AI Notes!";
console.log(greeting);
\`\`\`

> "The best way to predict the future is to create it." - Peter Drucker
`,
    createdAt: new Date('2026-01-28T10:00:00'),
    updatedAt: new Date('2026-01-29T14:30:00'),
  },
  {
    id: 'note-2',
    title: 'Meeting Notes - Project Planning',
    content: `# Project Planning Meeting

**Date:** January 29, 2026
**Attendees:** Team Alpha

## Agenda

1. Review Q1 goals
2. Discuss technical architecture
3. Assign responsibilities

## Key Decisions

- Adopt Next.js for the frontend
- Use Supabase for backend services
- Launch MVP by end of February

## Action Items

- [ ] Set up development environment
- [ ] Create wireframes
- [ ] Write technical spec

## Notes

The team agreed on a 6-week sprint cycle. Weekly sync every Monday at 10 AM.
`,
    createdAt: new Date('2026-01-29T09:00:00'),
    updatedAt: new Date('2026-01-29T11:00:00'),
  },
  {
    id: 'note-3',
    title: 'Learning TypeScript',
    content: `# TypeScript Fundamentals

## Why TypeScript?

TypeScript adds static typing to JavaScript, helping catch errors early and improving code quality.

## Basic Types

\`\`\`typescript
// Primitive types
let name: string = "John";
let age: number = 30;
let isActive: boolean = true;

// Arrays
let numbers: number[] = [1, 2, 3];
let names: Array<string> = ["Alice", "Bob"];

// Objects
interface User {
  id: number;
  name: string;
  email?: string; // optional
}

const user: User = {
  id: 1,
  name: "John"
};
\`\`\`

## Generics

Generics allow you to write reusable code:

\`\`\`typescript
function identity<T>(arg: T): T {
  return arg;
}

const result = identity<string>("hello");
\`\`\`

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
`,
    createdAt: new Date('2026-01-27T15:00:00'),
    updatedAt: new Date('2026-01-28T10:00:00'),
  },
  {
    id: 'note-4',
    title: 'Recipe: Pasta Carbonara',
    content: `# Pasta Carbonara

A classic Italian pasta dish from Rome.

## Ingredients

- 400g spaghetti
- 200g guanciale (or pancetta)
- 4 egg yolks
- 100g Pecorino Romano
- Black pepper
- Salt

## Instructions

1. **Cook pasta** in salted boiling water until al dente
2. **Crisp the guanciale** in a cold pan, then heat until golden
3. **Mix eggs** with grated Pecorino and pepper
4. **Combine** hot pasta with guanciale (off heat!)
5. **Add egg mixture** and toss quickly
6. **Serve** immediately with extra cheese and pepper

## Tips

- Never add cream - that's not authentic!
- The heat from the pasta cooks the eggs
- Reserve some pasta water to adjust consistency

**Buon appetito!**
`,
    createdAt: new Date('2026-01-25T18:00:00'),
    updatedAt: new Date('2026-01-25T18:30:00'),
  },
  {
    id: 'note-5',
    title: 'Book Notes: Atomic Habits',
    content: `# Atomic Habits by James Clear

## Key Concepts

### The 1% Rule
Small improvements compound over time. Getting 1% better every day leads to remarkable results.

### The Four Laws of Behavior Change

1. **Make it Obvious** - Design your environment
2. **Make it Attractive** - Bundle temptations
3. **Make it Easy** - Reduce friction
4. **Make it Satisfying** - Immediate rewards

### Identity-Based Habits

Focus on who you want to become, not what you want to achieve.

> "Every action is a vote for the type of person you wish to become."

### Habit Stacking

Link new habits to existing ones:
- After I [CURRENT HABIT], I will [NEW HABIT]

## My Action Items

- [ ] Set up environment for reading (make it obvious)
- [ ] Remove phone from bedroom (make bad habits hard)
- [ ] Track habits daily (make it satisfying)

## Rating: 5/5

Highly recommend for anyone looking to build better habits.
`,
    createdAt: new Date('2026-01-20T20:00:00'),
    updatedAt: new Date('2026-01-26T09:00:00'),
  },
]

// Mock AI responses
export const mockAIResponses: Record<string, string[]> = {
  default: [
    "Based on your note, ",
    "I can see that ",
    "the main points are:\n\n",
    "1. ",
    "This note discusses important concepts\n",
    "2. ",
    "There are actionable items mentioned\n",
    "3. ",
    "The content is well-structured\n\n",
    "Is there anything specific you'd like me to elaborate on?",
  ],
  summary: [
    "Here's a summary of your note:\n\n",
    "**Main Topic:** ",
    "This note covers ",
    "key information ",
    "that you've documented.\n\n",
    "**Key Points:**\n",
    "- Important concept 1\n",
    "- Important concept 2\n",
    "- Important concept 3\n\n",
    "Would you like me to go deeper into any section?",
  ],
}

// Helper function to simulate streaming response
export function simulateStreamingResponse(
  chunks: string[],
  onChunk: (chunk: string) => void,
  onComplete: () => void,
  delay: number = 50
): () => void {
  let index = 0
  let cancelled = false

  const stream = () => {
    if (cancelled || index >= chunks.length) {
      if (!cancelled) onComplete()
      return
    }

    onChunk(chunks[index])
    index++
    setTimeout(stream, delay + Math.random() * 50)
  }

  setTimeout(stream, 500) // Initial delay

  // Return cancel function
  return () => {
    cancelled = true
  }
}

// Helper function to get note by ID
export function getNoteById(id: string): Note | undefined {
  return mockNotes.find(note => note.id === id)
}

// Re-export formatRelativeTime from utils for backwards compatibility
export { formatRelativeTime } from './utils'
