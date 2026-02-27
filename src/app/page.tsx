"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@/components/Editor"), { ssr: false });

export default function Home() {
    const [selectedNoteId, setSelectedNoteId] = useState<string>("");

    return (
        <div className="flex h-screen bg-white">
            <Sidebar
                onSelectNote={setSelectedNoteId}
                selectedId={selectedNoteId}
            />
            {selectedNoteId ? (
                <Editor noteId={selectedNoteId} key={selectedNoteId} />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                    <h2 className="text-2xl font-semibold mb-2 text-gray-600">Welcome to Personal Notebook</h2>
                    <p>Select a note from the sidebar or create a new one to get started.</p>
                </div>
            )}
        </div>
    );
}
