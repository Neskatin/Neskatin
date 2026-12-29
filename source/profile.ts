import type { Profile } from './types.ts';

/**
 * Everything shown on the GitHub profile. Edit this file, then run `make`.
 *
 * Colors: red, amber, blue, purple, green
 * Icons:  fork, shield, pulse, mail, code, box, clock, bolt, list, layers, window, equals
 */
export const profile: Profile = {
  githubUser: 'Neskatin',
  website: 'https://alex.wissmann.dev/',

  hero: {
    caption: 'Meanwhile, somewhere in Zürich…',
    name: 'Alexander Wissmann',
    role: 'Head of Engineering @ Maison du Software',
    slogan: 'Building the future, one line at a time',
  },

  buttons: [
    { label: 'Read the full issue', url: 'https://alex.wissmann.dev/', color: 'red' },
    { label: 'Maison du Software', url: 'https://maisondu.software/', color: 'amber' },
  ],

  intro: {
    heading: 'The origin story',
    text: [
      "Hi, I'm Alex, Head of Engineering at [Maison du Software](https://maisondu.software/) in Zürich.",
      "I build stuff as a hobby, simply because I like building stuff. Right now you'll mostly find .NET here. My Angular libraries are still on their way over.",
    ],
  },

  // Add, remove or reorder projects here. The issue numbers follow the order.
  projects: {
    heading: 'Featured issues',
    items: [
      {
        repo: 'ErrorOr',
        highlight: 'Or',
        description: 'Return errors as values, not as exceptions.',
        tags: ['C#', 'Roslyn Analyzers'],
        icon: 'fork',
        color: 'red',
      },
      {
        repo: 'Validation',
        description: 'Attributes in, validation code out. At compile time.',
        tags: ['C#', 'Source Generator'],
        icon: 'shield',
        color: 'blue',
      },
      {
        repo: 'Diagnostics',
        description: 'Traces and metrics without the boilerplate.',
        tags: ['C#', 'OpenTelemetry'],
        icon: 'pulse',
        color: 'amber',
      },
      {
        repo: 'Outlook-for-Linux',
        title: 'Outlook for Linux',
        description: 'Outlook on the web as a Fedora desktop app.',
        tags: ['Rust', 'Tauri'],
        icon: 'mail',
        color: 'purple',
      },
    ],
  },

  tools: {
    heading: 'The arsenal',
    groups: [
      { title: 'Build', color: 'red', items: ['C# / .NET', 'Angular', 'TypeScript', 'Rust'] },
      { title: 'Ship', color: 'amber', items: ['Azure', 'Docker', 'GitHub Actions', 'OpenTelemetry'] },
      { title: 'Store', color: 'blue', items: ['PostgreSQL', 'SQL Server', 'Redis', 'DragonflyDB'] },
      { title: 'Craft', color: 'purple', items: ['Fedora', 'Rider', 'WebStorm', 'Zed'] },
    ],
  },

  outro: {
    heading: 'To be continued…',
    text: [
      'More at [alex.wissmann.dev](https://alex.wissmann.dev/), or browse [all my repositories](https://github.com/Neskatin?tab=repositories).',
    ],
  },
};
