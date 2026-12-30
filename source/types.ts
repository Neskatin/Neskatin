/** Shape of the content in profile.ts. */

export type Color = 'red' | 'amber' | 'blue' | 'purple' | 'green';

export type Icon =
  | 'fork'
  | 'shield'
  | 'pulse'
  | 'mail'
  | 'code'
  | 'box'
  | 'clock'
  | 'bolt'
  | 'list'
  | 'layers'
  | 'window'
  | 'equals';

export interface Button {
  label: string;
  url: string;
  color: Color;
}

export interface Project {
  /** Repository name on GitHub, used for the link. */
  repo: string;
  /** Title on the cover. Defaults to the repository name. */
  title?: string;
  /** End of the title to show in a second colour, e.g. "Or" in "ErrorOr". */
  highlight?: string;
  /** Short text, wrapped automatically. Has to fit on two lines. */
  description: string;
  /** Small line at the bottom of the cover. */
  tags: string[];
  icon: Icon;
  color: Color;
}

export interface ToolGroup {
  title: string;
  color: Color;
  items: string[];
}

export interface Profile {
  githubUser: string;
  website: string;
  hero: { caption: string; name: string; role: string; slogan: string };
  buttons: Button[];
  /** Paragraphs. Links are written as [text](url). */
  intro: { heading: string; text: string[] };
  projects: { heading: string; items: Project[] };
  tools: { heading: string; groups: ToolGroup[] };
  outro: { heading: string; text: string[] };
}
