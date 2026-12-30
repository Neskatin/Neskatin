import type { Profile } from './types.ts';

/**
 * Everything shown on the GitHub profile. Edit this file, then run `make build`.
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
      "Welcome to my playground. By day, I'm Head of Engineering at Maison du Software. In here, I build .NET and Angular stuff, for the best reason there is: it's fun. No deadlines, no roadmap, just an idea and an editor.",
      'Every hero needs a nemesis, and mine is boilerplate. If I have to write the same code over and over, I would rather build something that does it for me. That is how most of the issues below got started: errors that are plain values, validation that is written at compile time, and traces that need next to no setup.',
      "Lately, a new character has entered the story: Rust. We've only just met, but I have a feeling it's sticking around. Our first adventure together brings Outlook to the Fedora desktop, because sometimes the app you want is the one you have to build yourself.",
      'Every hero also needs a secret base. Mine is a homelab: Fedora servers and a NAS, with Docker running on all of it. Reverse proxy, DNS, backups: I set it all up myself and keep it as code, like any other project. And the base is still growing: Kubernetes and Grafana monitoring are in the works, with many more to come. Is it more infrastructure than one home needs? Absolutely.',
      "And what's a secret base without gadgets? Home Assistant runs my home automation, and it's a project I keep coming back to. There is always one more thing to automate and one more routine to fine-tune. It will probably never be finished, and that's exactly the fun of it.",
      'So take a look around, open an issue or borrow an idea. The story is still being written, one line at a time.',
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
      // What I write
      { title: 'Build', color: 'red', items: ['C# / .NET', 'Angular', 'TypeScript', 'Rust'] },
      // Where I write it
      { title: 'Craft', color: 'purple', items: ['Rider', 'WebStorm', 'RustRover', 'DataGrip', 'Zed'] },
      // How it gets out and how I watch it
      {
        title: 'Ship',
        color: 'amber',
        items: ['Azure DevOps', 'GitHub Actions', 'Docker', 'OpenTelemetry', 'App Insights'],
      },
      // Where it runs
      {
        title: 'Host',
        color: 'green',
        items: ['Functions', 'App Service', 'AKS', 'Fedora Server', 'Synology NAS'],
      },
      // Where the data lives
      { title: 'Store', color: 'blue', items: ['SQL Server', 'PostgreSQL', 'SQLite', 'Redis', 'DragonflyDB'] },
    ],
  },

  outro: {
    heading: 'To be continued…',
    text: [
      "Are you a good developer looking for your next adventure? [Hit us up](https://maisondu.software/karriere) at Maison du Software. Coffee's on us! ☕",
      'Want to see more from me first? Visit [alex.wissmann.dev](https://alex.wissmann.dev/) or browse [all my repositories](https://github.com/Neskatin?tab=repositories).',
    ],
  },
};
