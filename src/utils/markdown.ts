/**
 * Markdown rendering utilities for terminal output
 * 
 * Renders AI responses with proper formatting, code blocks, and syntax highlighting
 */

import { marked } from 'marked';
import chalk from 'chalk';

/**
 * Custom terminal renderer for marked
 */
class TerminalRenderer {
  code(code: string, lang?: string): string {
    // Simple syntax highlighting for common languages
    const highlighted = this.highlightCode(code, lang);
    
    const lines = highlighted.split('\n');
    const maxWidth = Math.max(...lines.map(l => l.length));
    const border = '─'.repeat(maxWidth + 2);
    
    const langLabel = lang ? chalk.dim(` ${lang} `) : '';
    
    return [
      chalk.cyan('┌' + border + '┐'),
      langLabel ? chalk.cyan('│') + langLabel.padEnd(maxWidth + 1) + chalk.cyan('│') : '',
      chalk.cyan('│') + ' '.repeat(maxWidth + 2) + chalk.cyan('│'),
      ...lines.map(line => 
        chalk.cyan('│ ') + line.padEnd(maxWidth) + chalk.cyan(' │')
      ),
      chalk.cyan('└' + border + '┘'),
    ].filter(Boolean).join('\n');
  }

  blockquote(quote: string): string {
    const lines = quote.split('\n');
    return lines.map(line => chalk.gray('│ ') + chalk.dim(line)).join('\n');
  }

  heading(text: string, level: number): string {
    const styles = [
      chalk.bold.underline, // h1
      chalk.bold,           // h2
      chalk.bold,           // h3
    ];
    const style = styles[Math.min(level - 1, 2)] || chalk.bold;
    return '\n' + style(text) + '\n';
  }

  hr(): string {
    return chalk.gray('─'.repeat(50));
  }

  list(body: string, _ordered: boolean): string {
    return body;
  }

  listitem(text: string): string {
    return chalk.cyan('• ') + text;
  }

  paragraph(text: string): string {
    return text + '\n';
  }

  strong(text: string): string {
    return chalk.bold(text);
  }

  em(text: string): string {
    return chalk.italic(text);
  }

  codespan(code: string): string {
    return chalk.bgHex('#2a2a3e')(chalk.hex('#ffaa00')(code));
  }

  link(href: string, _title: string | null, text: string): string {
    const linkText = chalk.underline.cyan(text);
    const url = chalk.dim(` (${href})`);
    return linkText + url;
  }

  image(_href: string, _title: string | null, text: string): string {
    return chalk.dim(`[Image: ${text}]`);
  }

  text(text: string): string {
    return text;
  }

  private highlightCode(code: string, lang?: string): string {
    // Simple keyword highlighting for common languages
    if (!lang) {
      return chalk.gray(code);
    }

    const langLower = lang.toLowerCase();

    // JavaScript/TypeScript
    if (langLower === 'javascript' || langLower === 'typescript' || langLower === 'js' || langLower === 'ts') {
      return this.highlightJS(code);
    }

    // Python
    if (langLower === 'python' || langLower === 'py') {
      return this.highlightPython(code);
    }

    // JSON
    if (langLower === 'json') {
      return this.highlightJSON(code);
    }

    // Shell/Bash
    if (langLower === 'bash' || langLower === 'sh' || langLower === 'shell') {
      return this.highlightShell(code);
    }

    // Default: gray
    return chalk.gray(code);
  }

  private highlightJS(code: string): string {
    const keywords = /\b(const|let|var|function|return|if|else|for|while|class|import|export|async|await|try|catch|finally|throw|new|this|super|extends|implements|interface|type|enum|namespace|declare|public|private|protected|static|readonly|abstract)\b/g;
    const strings = /(['"`])(?:(?=(\\?))\2.)*?\1/g;
    const numbers = /\b\d+(\.\d+)?\b/g;
    const comments = /\/\/.*|\/\*[\s\S]*?\*\//g;

    return code
      .replace(comments, (match) => chalk.green(match))
      .replace(strings, (match) => chalk.yellow(match))
      .replace(keywords, (match) => chalk.cyan(match))
      .replace(numbers, (match) => chalk.magenta(match));
  }

  private highlightPython(code: string): string {
    const keywords = /\b(def|class|if|else|elif|for|while|try|except|finally|with|import|from|as|return|yield|lambda|and|or|not|in|is|None|True|False|pass|break|continue|raise|assert|async|await)\b/g;
    const strings = /(['"])(?:(?=(\\?))\2.)*?\1/g;
    const numbers = /\b\d+(\.\d+)?\b/g;
    const comments = /#.*/g;

    return code
      .replace(comments, (match) => chalk.green(match))
      .replace(strings, (match) => chalk.yellow(match))
      .replace(keywords, (match) => chalk.cyan(match))
      .replace(numbers, (match) => chalk.magenta(match));
  }

  private highlightJSON(code: string): string {
    const keys = /"([^"]+)":/g;
    const strings = /"([^"]+)"/g;
    const numbers = /\b\d+(\.\d+)?\b/g;
    const booleans = /\b(true|false|null)\b/g;

    return code
      .replace(keys, (_match, key) => chalk.yellow(`"${key}"`) + ':')
      .replace(strings, (match) => {
        // Don't re-color keys
        if (match.includes(':')) return match;
        return chalk.green(match);
      })
      .replace(numbers, (match) => chalk.magenta(match))
      .replace(booleans, (match) => chalk.cyan(match));
  }

  private highlightShell(code: string): string {
    const keywords = /\b(if|then|else|fi|for|while|do|done|case|esac|function|export|local|readonly)\b/g;
    const commands = /^\s*\w+/gm;
    const strings = /(['"])(?:(?=(\\?))\2.)*?\1/g;
    const comments = /#.*/g;
    const variables = /\$\w+|\$\{[^}]+\}/g;

    return code
      .replace(comments, (match) => chalk.green(match))
      .replace(strings, (match) => chalk.yellow(match))
      .replace(keywords, (match) => chalk.cyan(match))
      .replace(variables, (match) => chalk.magenta(match))
      .replace(commands, (match) => {
        const trimmed = match.trim();
        return chalk.bold(trimmed) + match.slice(trimmed.length);
      });
  }
}

// Configure marked with our custom renderer
const terminalRenderer = new TerminalRenderer();
marked.setOptions({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  renderer: terminalRenderer as any,
  gfm: true, // GitHub Flavored Markdown
  breaks: true,
});

/**
 * Render markdown content to terminal-friendly text
 */
export function renderMarkdown(content: string): string {
  try {
    return marked(content) as string;
  } catch (error) {
    console.error('Markdown rendering error:', error);
    return content; // Fallback to plain text
  }
}

/**
 * Render a code block with syntax highlighting
 */
export function renderCodeBlock(code: string, language?: string): string {
  const renderer = new TerminalRenderer();
  return renderer.code(code, language);
}

/**
 * Strip markdown from text (for plain text display)
 */
export function stripMarkdown(content: string): string {
  return content
    .replace(/#{1,6}\s+/g, '') // Headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1') // Italic
    .replace(/`([^`]+)`/g, '$1') // Inline code
    .replace(/```[\s\S]*?```/g, '') // Code blocks
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Links
    .trim();
}
