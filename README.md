# List to Canvas Plugin for Obsidian

Create canvas files from headings and lists with a central node and connected items.

## Features

- Select a heading and list in your note
- Run the command "Create canvas from heading and list"
- A new canvas file is created with:
  - File name matching the heading
  - Central node with the heading text
  - Child nodes for each list item arranged in a circle
  - Edges connecting the central node to all items

## Usage

1. In a markdown note, write a heading and list:

```markdown
# Project Tasks
1. Research competitors
2. Design mockups
3. Build prototype
4. User testing
```

2. Select the heading and list
3. Open command palette (Ctrl/Cmd + P)
4. Run "List to Canvas: Create canvas from heading and list"
5. A new canvas file "Project Tasks.canvas" will be created and opened

## Supported List Formats

- Numbered lists: `1. Item`
- Bullet lists: `- Item` or `* Item` or `+ Item`

## Installation

### Manual Installation

1. Download the latest release
2. Extract files to `<vault>/.obsidian/plugins/list-to-canvas/`
3. Reload Obsidian
4. Enable the plugin in Settings → Community Plugins

### Development

1. Clone this repo to `<vault>/.obsidian/plugins/list-to-canvas/`
2. Run `npm install`
3. Run `npm run dev`
4. Reload Obsidian
5. Enable the plugin

## Building

- `npm run dev` - Start compilation in watch mode
- `npm run build` - Build for production

## Support

Report issues on GitHub: [your-repo-url]

## License

MIT
