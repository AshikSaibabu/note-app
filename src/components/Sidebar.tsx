"use client";

import { File, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

interface Note {
    id: string;
    title: string;
}

interface SidebarProps {
    onSelectNote: (id: string) => void;
    selectedId?: string;
}

export default function Sidebar({ onSelectNote, selectedId }: SidebarProps) {
    const [notes, setNotes] = useState<Note[]>([]);

    const fetchNotes = async () => {
        const res = await fetch("/api/notes");
        const data = await res.json();
        setNotes(data);
    };

    useEffect(() => {
        fetchNotes();
    }, []);

    const createNote = async () => {
        const title = prompt("Enter note title:");
        if (!title) return;

        const res = await fetch("/api/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
        });
        const newNote = await res.json();
        setNotes([newNote, ...notes]);
        onSelectNote(newNote.id);
    };

    const deleteNote = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this note?")) return;

        await fetch("/api/notes/" + id, { method: "DELETE" });
        setNotes(notes.filter((n) => n.id !== id));
        if (selectedId === id) onSelectNote("");
    };

    return (
        <div className="w-64 border-r h-screen bg-gray-50 flex flex-col">
            <div className="p-4 border-b flex justify-between items-center bg-white">
                <h1 className="font-bold text-lg">My Notes</h1>
                <button
                    onClick={createNote}
                    className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
                {notes.length === 0 ? (
                    <p className="text-gray-400 text-center mt-10">No notes yet</p>
                ) : (
                    notes.map((note) => (
                        <div
                            key={note.id}
                            onClick={() => onSelectNote(note.id)}
                            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors mb-1 ${selectedId === note.id
                                    ? "bg-blue-100 text-blue-700"
                                    : "hover:bg-gray-200"
                                }`}
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                <File size={16} className="shrink-0" />
                                <span className="truncate text-sm">{note.title}</span>
                            </div>
                            <button
                                onClick={(e) => deleteNote(note.id, e)}
                                className="p-1 hover:text-red-500 rounded transition-colors"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
