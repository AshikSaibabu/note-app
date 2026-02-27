import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const NOTES_DIR = path.join(process.cwd(), 'notes');

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const filePath = path.join(NOTES_DIR, `${id}.json`);

    try {
        const content = await fs.readFile(filePath, 'utf8');
        return NextResponse.json(JSON.parse(content));
    } catch (error) {
        console.error('Error reading note:', error);
        return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const filePath = path.join(NOTES_DIR, `${id}.json`);
    const content = await request.json();

    try {
        await fs.writeFile(filePath, JSON.stringify(content, null, 2));
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error saving note:', error);
        return NextResponse.json({ error: 'Failed to save note' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const filePath = path.join(NOTES_DIR, `${id}.json`);

    try {
        await fs.unlink(filePath);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting note:', error);
        return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
    }
}
