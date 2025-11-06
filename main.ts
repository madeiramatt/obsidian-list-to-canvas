import { Plugin, Editor, MarkdownView, Notice } from 'obsidian';

interface CanvasData {
	nodes: CanvasNode[];
	edges: CanvasEdge[];
}

interface CanvasNode {
	id: string;
	type: string;
	x: number;
	y: number;
	width: number;
	height: number;
	text?: string;
	file?: string;
}

interface CanvasEdge {
	id: string;
	fromNode: string;
	toNode: string;
	fromSide: string;
	toSide: string;
}

interface ListItem {
	text: string;
	level: number;
	children: ListItem[];
	id?: string;
	x?: number;
	y?: number;
}

export default class ListToCanvasPlugin extends Plugin {
	async onload() {
		this.addCommand({
			id: 'create-canvas-from-list',
			name: 'Create canvas from heading and list',
			editorCallback: (editor: Editor, view: MarkdownView) => {
				this.createCanvasFromSelection(editor, view);
			}
		});
	}

	async createCanvasFromSelection(editor: Editor, view: MarkdownView) {
		const selection = editor.getSelection();
		
		if (!selection) {
			new Notice('Please select a heading and list');
			return;
		}

		// Parse the selection
		const lines = selection.split('\n');
		
		if (lines.length < 2) {
			new Notice('Selection must contain at least a heading and one list item');
			return;
		}

		// Extract heading (first line, remove # symbols)
		const heading = lines[0].replace(/^#+\s*/, '').trim();
		
		if (!heading) {
			new Notice('First line must be a heading');
			return;
		}

		// Parse nested list structure
		const listItems = this.parseNestedList(lines.slice(1));

		if (listItems.length === 0) {
			new Notice('No valid list items found');
			return;
		}

		// Create canvas
		await this.generateCanvas(heading, listItems);
	}

	parseNestedList(lines: string[]): ListItem[] {
		const items: ListItem[] = [];
		const stack: { item: ListItem; level: number }[] = [];

		for (const line of lines) {
			if (!line.trim()) continue;

			// Calculate indentation level (spaces or tabs)
			const indent = line.match(/^(\s*)/)?.[1] || '';
			const level = indent.length;

			// Match numbered or bulleted lists
			const match = line.match(/^\s*(?:\d+\.|[-*+])\s+(.+)/);
			if (!match) continue;

			const text = match[1].trim();
			const item: ListItem = { text, level, children: [] };

			// Find parent based on indentation
			while (stack.length > 0 && stack[stack.length - 1].level >= level) {
				stack.pop();
			}

			if (stack.length === 0) {
				// Top-level item
				items.push(item);
			} else {
				// Child item
				stack[stack.length - 1].item.children.push(item);
			}

			stack.push({ item, level });
		}

		return items;
	}

	async generateCanvas(heading: string, items: ListItem[]) {
		const canvasData: CanvasData = {
			nodes: [],
			edges: []
		};

		// Create central node
		const centralNodeId = this.generateId();
		canvasData.nodes.push({
			id: centralNodeId,
			type: 'text',
			x: 0,
			y: 0,
			width: 250,
			height: 100,
			text: `# ${heading}`
		});

		// Layout and create nodes hierarchically
		this.layoutHierarchy(items, centralNodeId, 0, 0, 400, canvasData);

		// Save canvas file
		const fileName = `${heading}.canvas`;
		const filePath = fileName;
		
		try {
			// Check if file already exists
			const existingFile = this.app.vault.getAbstractFileByPath(filePath);
			if (existingFile) {
				new Notice(`Canvas "${fileName}" already exists`);
				return;
			}

			// Create the canvas file
			await this.app.vault.create(filePath, JSON.stringify(canvasData, null, 2));
			new Notice(`Canvas "${fileName}" created successfully`);

			// Open the canvas file
			const file = this.app.vault.getAbstractFileByPath(filePath);
			if (file) {
				await this.app.workspace.getLeaf(false).openFile(file as any);
			}
		} catch (error) {
			new Notice(`Error creating canvas: ${error.message}`);
			console.error(error);
		}
	}

	layoutHierarchy(
		items: ListItem[],
		parentId: string,
		startAngle: number,
		endAngle: number,
		radius: number,
		canvasData: CanvasData
	): void {
		if (items.length === 0) return;

		// Calculate angle range for siblings
		const angleRange = endAngle - startAngle || (2 * Math.PI);
		const angleStep = angleRange / items.length;

		items.forEach((item, index) => {
			// Calculate position for this item
			const angle = startAngle + angleStep * (index + 0.5) - Math.PI / 2;
			const x = Math.cos(angle) * radius;
			const y = Math.sin(angle) * radius;

			// Create node
			const nodeId = this.generateId();
			item.id = nodeId;
			item.x = Math.round(x);
			item.y = Math.round(y);

			canvasData.nodes.push({
				id: nodeId,
				type: 'text',
				x: item.x,
				y: item.y,
				width: 250,
				height: 100,
				text: item.text
			});

			// Create edge from parent to this item
			canvasData.edges.push({
				id: this.generateId(),
				fromNode: parentId,
				toNode: nodeId,
				fromSide: 'right',
				toSide: 'left'
			});

			// Layout children if they exist
			if (item.children.length > 0) {
				const childStartAngle = angle - angleStep / 2;
				const childEndAngle = angle + angleStep / 2;
				const childRadius = radius + 300;

				this.layoutHierarchy(
					item.children,
					nodeId,
					childStartAngle,
					childEndAngle,
					childRadius,
					canvasData
				);
			}
		});
	}

	generateId(): string {
		return Math.random().toString(36).substring(2, 18);
	}
}
