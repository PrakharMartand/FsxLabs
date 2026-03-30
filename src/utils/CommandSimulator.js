import commands from '../data/commands.json'

const AVAILABLE_COMMANDS = Object.keys(commands)

export function simulateCommand(input) {
  const trimmed = input.trim()

  if (!trimmed) {
    return { output: null, explanation: null, error: null, category: null }
  }

  if (trimmed === 'clear') {
    return { clear: true }
  }

  if (trimmed === 'help') {
    const helpText = [
      'Available commands:',
      '',
      ...AVAILABLE_COMMANDS.map(cmd => `  ${cmd}`),
      '',
      'Special commands:',
      '  help     — show this message',
      '  clear    — clear terminal',
    ].join('\n')

    return {
      output: helpText,
      explanation: 'The **help** command lists all available simulated commands in FSxLab.\n\nThese commands are simulated — they produce realistic output without executing on a real system.',
      error: null,
      category: null,
    }
  }

  const match = commands[trimmed]

  if (match) {
    return {
      output: match.output,
      explanation: match.explanation,
      error: null,
      category: match.category,
    }
  }

  const suggestions = AVAILABLE_COMMANDS.filter(cmd =>
    cmd.includes(trimmed.split(' ')[0])
  )

  const errorMsg = [
    `bash: ${trimmed.split(' ')[0]}: command not found`,
    suggestions.length > 0
      ? `\nDid you mean: ${suggestions.join(', ')}?`
      : '\nType "help" to see available commands.',
  ].join('')

  return {
    output: null,
    explanation: null,
    error: errorMsg,
    category: null,
  }
}

export function getAvailableCommands() {
  return AVAILABLE_COMMANDS
}

export function getCommandCategories() {
  const categories = {}
  for (const [cmd, data] of Object.entries(commands)) {
    const cat = data.category || 'other'
    if (!categories[cat]) categories[cat] = []
    categories[cat].push(cmd)
  }
  return categories
}
