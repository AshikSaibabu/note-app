"use client";

import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import { useEffect, useState } from "react";

interface EditorProps {
    noteId: string;
}

export default function Editor({ noteId }: EditorProps) {
    const [initialContent, setInitialContent] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchContent = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`/api/notes/${noteId}`);
                const data = await res.json();
                // BlockNote handles empty/new notes best with undefined or a specific empty value
                // but since we want to wait for data, we'll set it to something other than null.
                setInitialContent(data && data.length > 0 ? data : "empty");
            } catch (error) {
                console.error("Failed to fetch note content:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchContent();
    }, [noteId]);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (!initialContent) return null;

    return (
        <BlockNoteEditor 
            noteId={noteId} 
            initialContent={initialContent === "empty" ? undefined : initialContent} 
        />
    );
}

interface BlockNoteEditorProps {
    noteId: string;
    initialContent?: any;
}

function BlockNoteEditor({ noteId, initialContent }: BlockNoteEditorProps) {
    const editor = useCreateBlockNote({
        initialContent: initialContent,
    });

    return (
        <div className="flex-1 h-screen overflow-y-auto">
            <div className="max-w-4xl mx-auto p-8">
                <BlockNoteView
                    editor={editor}
                    onChange={() => {
                        const save = async () => {
                            await fetch(`/api/notes/${noteId}`, {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(editor.document),
                            });
                        };
                        save();
                    }}
                />
            </div>
        </div>
    );
}
