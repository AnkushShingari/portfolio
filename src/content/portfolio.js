// All copy and data for the portfolio lives here. Edit this file to change what the site says.
export const profile = {
  name: "Ankush Kumar",
  firstName: "Ankush",
  portraitAlt: "Portrait of Ankush Kumar",
  role: "Software Developer",
  focus: "Frontend Development",
  // Shown as one line at the top of the opening section.
  specialisms: ["Frontend", "JavaScript", "PHP", "Automation"],
  email: "ankush.kumar1026@gmail.com",
  availability: "Available for new projects",
  intro:
    "Thoughtful interfaces. Purpose-built functionality. I develop React.js experiences, WordPress websites and custom PHP plugins — with clarity at the core.",
  statement:
    "I'm Ankush — a software developer with an eye for the *front* *end.* React.js is where I craft interactive interfaces. WordPress and PHP are where I create custom websites and *plugins.* Workflow automation and API integrations round out my toolkit.",
  socials: [
    { label: "GitHub", href: "https://github.com/ankushshingari" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ankushshingari" },
  ],
};
export const sections = [
  { id: "top", label: "Index" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];
export const themeOptions = [
  { id: "light", label: "Light" },
  { id: "dim", label: "Dim" },
  { id: "dark", label: "Dark" },
];
export const themeControlLabel = "Colour theme";
export const principles = [
  {
    title: "Approach",
    body: "I start from content and structure, not components. Once the hierarchy is right in plain markup, layout, colour and motion have something true to stand on.",
  },
  {
    title: "Philosophy",
    body: "Restraint is a feature. Every animation should explain something, every dependency should earn its place, and the fastest code is the code that never ships.",
  },
  {
    title: "Practice",
    body: "My toolkit spans React.js interface development, WordPress customisation and PHP plugin development. With workflow automation and API integrations, I connect tools and simplify repetitive work.",
  },
];
// Years of experience is the owner's own figure; the rest are working standards, not claimed results.
export const standards = [
  { from: 0, to: 3, suffix: "yrs", label: "Building software professionally" },
  { from: 0, to: 11, suffix: "", label: "Technologies in daily rotation" },
  { from: 0, to: 60, suffix: "fps", label: "The floor for every animation" },
  { from: 9, to: 0, suffix: "", label: "Templates. Everything starts from a blank file" },
];
export const skills = [
  {
    id: "html",
    name: "HTML",
    group: "Interface",
    note: "Semantic structure first. If the markup reads well without styles, everything built on top of it holds.",
    links: ["css", "js", "wordpress"],
  },
  {
    id: "css",
    name: "CSS",
    group: "Interface",
    note: "Layout, type and motion written by hand — grid, custom properties and transitions that respect reduced motion.",
    links: ["html", "tailwind"],
  },
  {
    id: "js",
    name: "JavaScript",
    group: "Interface",
    note: "The language under everything: interaction logic, DOM work and the glue between interface and data.",
    links: ["react", "api", "html"],
  },
  {
    id: "react",
    name: "React.js",
    group: "Interface",
    note: "Component systems with clear boundaries, predictable state and interfaces that stay fast as they grow.",
    links: ["js", "tailwind", "api"],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    group: "Interface",
    note: "Design tokens turned into a consistent, maintainable visual language — without fighting a stylesheet.",
    links: ["css", "react"],
  },
  {
    id: "wordpress",
    name: "WordPress",
    group: "Platform",
    note: "Sites built as real software: structured content, clean templates and an editor people enjoy using.",
    links: ["php", "plugins", "custom", "html"],
  },
  {
    id: "php",
    name: "PHP",
    group: "Platform",
    note: "Server-side logic for WordPress and beyond — hooks, data handling and endpoints written to be read later.",
    links: ["wordpress", "plugins", "api"],
  },
  {
    id: "plugins",
    name: "Plugin Development",
    group: "Platform",
    note: "Self-contained plugins that add exactly one capability, follow WordPress conventions and survive updates.",
    links: ["wordpress", "php", "custom"],
  },
  {
    id: "custom",
    name: "Custom Development",
    group: "Platform",
    note: "When off-the-shelf stops fitting: bespoke features designed around how a team actually works.",
    links: ["wordpress", "plugins", "automation"],
  },
  {
    id: "automation",
    name: "Workflow Automation",
    group: "Systems",
    note: "Repetitive steps turned into dependable pipelines — forms, notifications and data moving on their own.",
    links: ["api", "custom"],
  },
  {
    id: "api",
    name: "API Integrations",
    group: "Systems",
    note: "Connecting products to the services around them: REST endpoints, webhooks, auth and graceful failure.",
    links: ["automation", "js", "php", "react"],
  },
];
// Sample case studies. Replace with real projects and real links.
export const projects = [
  {
    id: "slotwise",
    title: "Slotwise",
    type: "Booking plugin for WordPress",
    description:
      "A self-contained WordPress scheduling plugin with availability rules, an admin calendar and custom PHP functionality.",
    tags: ["WordPress", "PHP", "Plugin Development"],
    layout: "wide",
    preview: "calendar",
    links: [{ label: "Request a walkthrough", href: "#contact" }],
  },
  {
    id: "meridian",
    title: "Meridian",
    type: "Editorial marketing site",
    description:
      "A content-led React.js site with reusable interface components, fluid typography and page transitions tuned to stay inside a strict performance budget.",
    tags: ["React.js", "Tailwind CSS", "Custom Development"],
    layout: "split",
    preview: "editorial",
    links: [{ label: "Request a walkthrough", href: "#contact" }],
  },
  {
    id: "relay",
    title: "Relay",
    type: "Workflow automation hub",
    description:
      "Form submissions, record updates and notifications stitched into one observable pipeline — with retries for when a service blinks.",
    tags: ["Workflow Automation", "API Integrations", "PHP", "JavaScript"],
    layout: "reverse",
    preview: "flow",
    links: [{ label: "Request a walkthrough", href: "#contact" }],
  },
  {
    id: "gridline",
    title: "Gridline",
    type: "Interface component kit",
    description:
      "An accessible set of primitives — buttons, fields, toggles — documented with live states and built entirely on design tokens.",
    tags: ["React.js", "Tailwind CSS", "HTML", "CSS"],
    layout: "inset",
    preview: "specimen",
    links: [{ label: "Request a walkthrough", href: "#contact" }],
  },
];
// Employer and tenure are the owner's own; role title and duties describe the stated specialisms.
export const employment = {
  company: "Tech Arch Softwares Pvt. Ltd.",
  role: "Software Developer",
  tenure: "3 years",
};
export const experience = [
  {
    area: "Frontend Development",
    summary: "Interfaces from first sketch to production.",
    duties: [
      "Translating designs into semantic, responsive HTML, CSS and React",
      "Building reusable component systems with Tailwind CSS",
      "Motion and interaction work that stays smooth on real devices",
    ],
  },
  {
    area: "WordPress & PHP Engineering",
    summary: "Custom themes, plugins and features.",
    duties: [
      "Developing plugins that follow WordPress conventions",
      "Extending sites with bespoke PHP features and admin tooling",
      "Keeping content editing simple for the people who do it daily",
    ],
  },
  {
    area: "Automation & Integrations",
    summary: "Making systems talk to each other.",
    duties: [
      "Connecting sites to third-party services through their APIs",
      "Automating repetitive workflows end to end",
      "Handling failure states so nothing is silently lost",
    ],
  },
];
export const topics = ["Website", "WordPress / plugin", "Automation", "Something else"];
