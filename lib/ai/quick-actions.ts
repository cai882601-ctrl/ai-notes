// AI Quick Actions - Prompt templates for one-click AI operations

export type QuickActionCategory = 'writing' | 'analysis' | 'transform' | 'creative'

export interface QuickAction {
  id: string
  label: string
  icon: string
  category: QuickActionCategory
  prompt: string
  description: string
}

export const QUICK_ACTIONS: QuickAction[] = [
  // Writing Category
  {
    id: 'improve-writing',
    label: 'Improve Writing',
    icon: 'sparkles',
    category: 'writing',
    description: 'Polish and enhance the text',
    prompt: `Improve the following text. Make it clearer, more engaging, and better structured while preserving the original meaning and intent. Fix any awkward phrasing and improve flow.

Text to improve:
{content}

Please provide the improved version directly without explanations.`,
  },
  {
    id: 'fix-grammar',
    label: 'Fix Grammar',
    icon: 'spell-check',
    category: 'writing',
    description: 'Correct spelling and grammar',
    prompt: `Fix all spelling and grammar errors in the following text. Keep the original meaning and style intact.

Text to fix:
{content}

Please provide the corrected version directly without explanations.`,
  },
  {
    id: 'make-shorter',
    label: 'Make Shorter',
    icon: 'minimize',
    category: 'writing',
    description: 'Condense the content',
    prompt: `Make the following text shorter and more concise. Remove redundancy while keeping all essential information.

Text to shorten:
{content}

Please provide the shortened version directly without explanations.`,
  },
  {
    id: 'make-longer',
    label: 'Make Longer',
    icon: 'maximize',
    category: 'writing',
    description: 'Expand with more details',
    prompt: `Expand the following text with more details, examples, and explanations. Make it more comprehensive while maintaining the same style.

Text to expand:
{content}

Please provide the expanded version directly without explanations.`,
  },
  {
    id: 'simplify',
    label: 'Simplify',
    icon: 'lightbulb',
    category: 'writing',
    description: 'Use simpler language',
    prompt: `Simplify the following text. Use clearer, simpler language that's easy to understand. Avoid jargon and complex sentences.

Text to simplify:
{content}

Please provide the simplified version directly without explanations.`,
  },
  {
    id: 'continue-writing',
    label: 'Continue Writing',
    icon: 'pencil',
    category: 'writing',
    description: 'Continue from where it ends',
    prompt: `Continue writing the following text in the same style, tone, and direction. Add 2-3 more paragraphs.

Text to continue:
{content}

Please continue directly without explanations.`,
  },

  // Analysis Category
  {
    id: 'summarize',
    label: 'Summarize',
    icon: 'file-text',
    category: 'analysis',
    description: 'Create a brief summary',
    prompt: `Summarize the following text in a clear and concise way. Capture the main points and key takeaways.

Text to summarize:
{content}

Please provide a summary in 3-5 bullet points.`,
  },
  {
    id: 'extract-key-points',
    label: 'Key Points',
    icon: 'target',
    category: 'analysis',
    description: 'Extract main points',
    prompt: `Extract the key points from the following text. List the most important ideas and information.

Text to analyze:
{content}

Please list the key points as bullet points.`,
  },
  {
    id: 'create-outline',
    label: 'Create Outline',
    icon: 'list',
    category: 'analysis',
    description: 'Generate document outline',
    prompt: `Create a structured outline for the following text. Organize it into logical sections and subsections.

Text to outline:
{content}

Please provide a hierarchical outline with main sections and sub-points.`,
  },
  {
    id: 'find-action-items',
    label: 'Action Items',
    icon: 'check-square',
    category: 'analysis',
    description: 'Extract to-do items',
    prompt: `Extract all action items, tasks, and to-dos from the following text. List them clearly.

Text to analyze:
{content}

Please list each action item as a checkbox item (- [ ] item).`,
  },
  {
    id: 'explain',
    label: 'Explain',
    icon: 'message-circle',
    category: 'analysis',
    description: 'Explain in simple terms',
    prompt: `Explain the following text in simple, easy-to-understand terms. Break down complex concepts and provide clarity.

Text to explain:
{content}

Please provide a clear explanation.`,
  },
  {
    id: 'analyze-tone',
    label: 'Analyze Tone',
    icon: 'theater',
    category: 'analysis',
    description: 'Analyze writing tone',
    prompt: `Analyze the tone and style of the following text. Describe the writing style, emotional tone, and target audience.

Text to analyze:
{content}

Please provide a brief analysis of the tone, style, and intended audience.`,
  },

  // Transform Category
  {
    id: 'tone-professional',
    label: 'Professional',
    icon: 'briefcase',
    category: 'transform',
    description: 'Make it professional',
    prompt: `Rewrite the following text in a professional, formal tone suitable for business communication. Maintain professionalism while keeping the core message.

Text to transform:
{content}

Please provide the professional version directly.`,
  },
  {
    id: 'tone-casual',
    label: 'Casual',
    icon: 'smile',
    category: 'transform',
    description: 'Make it casual',
    prompt: `Rewrite the following text in a casual, conversational tone. Make it friendly and relaxed while keeping the main message.

Text to transform:
{content}

Please provide the casual version directly.`,
  },
  {
    id: 'tone-friendly',
    label: 'Friendly',
    icon: 'heart-handshake',
    category: 'transform',
    description: 'Make it warm and friendly',
    prompt: `Rewrite the following text in a warm, friendly tone. Make it approachable and personable while keeping the core message.

Text to transform:
{content}

Please provide the friendly version directly.`,
  },
  {
    id: 'translate-english',
    label: 'To English',
    icon: 'languages',
    category: 'transform',
    description: 'Translate to English',
    prompt: `Translate the following text to English. Maintain the original meaning and tone as closely as possible.

Text to translate:
{content}

Please provide the English translation directly.`,
  },
  {
    id: 'translate-chinese',
    label: 'To Chinese',
    icon: 'languages',
    category: 'transform',
    description: 'Translate to Chinese',
    prompt: `Translate the following text to Chinese (Simplified). Maintain the original meaning and tone as closely as possible.

Text to translate:
{content}

Please provide the Chinese translation directly.`,
  },
  {
    id: 'convert-to-list',
    label: 'To List',
    icon: 'list-ordered',
    category: 'transform',
    description: 'Convert to bullet list',
    prompt: `Convert the following text into a well-organized bullet point list. Group related items together.

Text to convert:
{content}

Please provide the bullet point list directly.`,
  },
  {
    id: 'convert-to-table',
    label: 'To Table',
    icon: 'table',
    category: 'transform',
    description: 'Convert to markdown table',
    prompt: `Convert the following text into a markdown table format. Identify appropriate columns and organize the information.

Text to convert:
{content}

Please provide the markdown table directly.`,
  },

  // Creative Category
  {
    id: 'generate-ideas',
    label: 'Generate Ideas',
    icon: 'lightbulb',
    category: 'creative',
    description: 'Brainstorm related ideas',
    prompt: `Based on the following text, generate creative ideas and suggestions for expanding or building upon the content. Think outside the box.

Context:
{content}

Please provide 5-7 creative ideas or suggestions.`,
  },
  {
    id: 'write-conclusion',
    label: 'Write Conclusion',
    icon: 'flag',
    category: 'creative',
    description: 'Write a conclusion',
    prompt: `Write a compelling conclusion for the following text. Summarize key points and provide a strong closing statement.

Text:
{content}

Please provide a conclusion paragraph directly.`,
  },
]

// Group actions by category
export const ACTIONS_BY_CATEGORY = QUICK_ACTIONS.reduce(
  (acc, action) => {
    if (!acc[action.category]) {
      acc[action.category] = []
    }
    acc[action.category].push(action)
    return acc
  },
  {} as Record<QuickActionCategory, QuickAction[]>
)

// Category display names
export const CATEGORY_LABELS: Record<QuickActionCategory, string> = {
  writing: 'Writing',
  analysis: 'Analysis',
  transform: 'Transform',
  creative: 'Creative',
}

// Get prompt with content filled in
export function getPromptWithContent(action: QuickAction, content: string): string {
  return action.prompt.replace('{content}', content)
}
