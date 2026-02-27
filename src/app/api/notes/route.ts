import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const NOTES_DIR = path.join(process.cwd(), 'notes');

export async function GET() {
  try {
    const files = await fs.readdir(NOTES_DIR);
    const notes = await Promise.all(
      files
        .filter((file) => file.endsWith('.json'))
        .map(async (file) => {
          const stats = await fs.stat(path.join(NOTES_DIR, file));
          return {
            id: file.replace('.json', ''),
            title: file.replace('.json', ''),
            updatedAt: stats.mtime,
          };
        })
    );
    return NextResponse.json(notes.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()));
  } catch (error) {
    console.error('Error reading notes:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { title } = await request.json();
    const id = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const filePath = path.join(NOTES_DIR, `${id}.json`);
    
    // Check if file exists to avoid overwriting or handle naming
    let finalId = id;
    let finalPath = filePath;
    let counter = 1;
    while (true) {
      try {
        await fs.access(finalPath);
        finalId = `${id}-${counter}`;
        finalPath = path.join(NOTES_DIR, `${finalId}.json`);
        counter++;
      } catch {
        break;
      }
    }

    await fs.writeFile(finalPath, JSON.stringify([], null, 2));
    return NextResponse.json({ id: finalId, title });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
