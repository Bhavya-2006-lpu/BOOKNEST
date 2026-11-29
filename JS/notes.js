// =============================================
// BOOKNEST — ADVANCED KNOWLEDGE VAULT
// =============================================

let notes = getNotesFromStorage();


// =============================================
// GENERATE UNIQUE NOTE ID
// =============================================

function generateNoteId() {

    return (
        "NOTE-" +
        Date.now() +
        "-" +
        Math.random().toString(36).substring(2, 7)
    );

}


// =============================================
// REFRESH NOTES FROM STORAGE
// =============================================

function refreshNotesFromStorage() {

    const storedNotes = getNotesFromStorage();

    notes = Array.isArray(storedNotes)
        ? storedNotes
        : [];

    return notes;

}


// =============================================
// VALIDATE NOTE DATA
// =============================================

function validateNote(noteData) {

    if (
        !noteData ||
        typeof noteData !== "object" ||
        Array.isArray(noteData)
    ) {
        return false;
    }


    if (
        typeof noteData.bookId !== "string" ||
        !noteData.bookId.trim()
    ) {
        return false;
    }


    if (
        typeof noteData.content !== "string" ||
        !noteData.content.trim()
    ) {
        return false;
    }


    const validTypes = [
        "Note",
        "Highlight",
        "Quote"
    ];


    if (!validTypes.includes(noteData.type)) {
        return false;
    }


    return true;

}


// =============================================
// GET LINKED BOOK DETAILS
// =============================================

function getNoteBookDetails(note) {

    if (!note) {
        return null;
    }


    if (typeof getBookById !== "function") {
        return null;
    }


    return getBookById(
        note.bookId || note.linkedBookId
    );

}


// =============================================
// ADD NOTE
// =============================================

function addNote(noteData) {

    refreshNotesFromStorage();


    if (!validateNote(noteData)) {

        return {
            success: false,
            message: "Please enter valid note details."
        };

    }


    const linkedBook = getBookById(
        noteData.bookId
    );


    if (!linkedBook) {

        return {
            success: false,
            message: "The selected book does not exist."
        };

    }


    const currentTime = new Date().toISOString();


    const newNote = {

        id: generateNoteId(),

        bookId: noteData.bookId,

        linkedBookId: noteData.bookId,

        type: noteData.type,

        title: noteData.title?.trim() || "Untitled Note",

        content: noteData.content.trim(),

        createdAt: currentTime,

        updatedAt: currentTime

    };


    const previousNotes = [...notes];

    notes.push(newNote);


    if (!saveNotesToStorage(notes)) {

        notes = previousNotes;

        return {
            success: false,
            message: "Unable to save note."
        };

    }


    return {

        success: true,

        message: "Note saved successfully!",

        note: newNote

    };

}


// =============================================
// GET ALL NOTES
// =============================================

function getAllNotes() {

    refreshNotesFromStorage();


    return [...notes].sort(
        (a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
    );

}


// =============================================
// GET NOTE BY ID
// =============================================

function getNoteById(id) {

    refreshNotesFromStorage();


    return notes.find(
        note => note.id === id
    ) || null;

}


// =============================================
// GET NOTES BY BOOK
// =============================================

function getNotesByBook(bookId) {

    refreshNotesFromStorage();


    return notes.filter(
        note =>
            note.bookId === bookId ||
            note.linkedBookId === bookId
    );

}


// =============================================
// GET NOTES WITH BOOK DETAILS
// =============================================

function getNotesWithBookDetails() {

    return getAllNotes().map(note => {

        const linkedBook = getNoteBookDetails(
            note
        );


        return {

            ...note,

            bookTitle: linkedBook
                ? linkedBook.title
                : "Book unavailable",

            bookAuthor: linkedBook
                ? linkedBook.author
                : "Unknown author"

        };

    });

}


// =============================================
// UPDATE NOTE
// =============================================

function updateNote(id, updatedData) {

    refreshNotesFromStorage();


    const noteIndex = notes.findIndex(
        note => note.id === id
    );


    if (noteIndex === -1) {

        return {
            success: false,
            message: "Note not found."
        };

    }


    const existingNote = notes[noteIndex];


    const updatedNote = {

        ...existingNote,

        ...updatedData

    };


    if (!validateNote(updatedNote)) {

        return {
            success: false,
            message: "Please enter valid note details."
        };

    }


    if (!getBookById(updatedNote.bookId)) {

        return {
            success: false,
            message: "The selected book does not exist."
        };

    }


    updatedNote.title =
        updatedNote.title?.trim() || "Untitled Note";


    updatedNote.content =
        updatedNote.content.trim();


    // Keep both book references synchronized

    updatedNote.linkedBookId =
        updatedNote.bookId;


    // Preserve original creation date

    updatedNote.createdAt =
        existingNote.createdAt;


    updatedNote.updatedAt =
        new Date().toISOString();


    const previousNotes = [...notes];

    notes[noteIndex] = updatedNote;


    if (!saveNotesToStorage(notes)) {

        notes = previousNotes;

        return {
            success: false,
            message: "Unable to update note."
        };

    }


    return {

        success: true,

        message: "Note updated successfully!",

        note: updatedNote

    };

}


// =============================================
// DELETE NOTE
// =============================================

function deleteNote(id) {

    refreshNotesFromStorage();


    const noteIndex = notes.findIndex(
        note => note.id === id
    );


    if (noteIndex === -1) {

        return {
            success: false,
            message: "Note not found."
        };

    }


    const previousNotes = [...notes];

    notes.splice(noteIndex, 1);


    if (!saveNotesToStorage(notes)) {

        notes = previousNotes;

        return {
            success: false,
            message: "Unable to delete note."
        };

    }


    return {

        success: true,

        message: "Note deleted successfully!"

    };

}


// =============================================
// DELETE ALL NOTES LINKED TO A BOOK
// =============================================

function removeNotesForDeletedBook(bookId) {

    refreshNotesFromStorage();


    const previousNotes = [...notes];


    const remainingNotes = notes.filter(note => {

        return !(
            note.bookId === bookId ||
            note.linkedBookId === bookId
        );

    });


    const deletedCount =
        notes.length - remainingNotes.length;


    if (deletedCount === 0) {

        return {
            success: true,
            deletedCount: 0
        };

    }


    notes = remainingNotes;


    if (!saveNotesToStorage(notes)) {

        notes = previousNotes;

        return {
            success: false,
            deletedCount: 0
        };

    }


    return {

        success: true,

        deletedCount

    };

}


// =============================================
// SEARCH NOTES
// =============================================

function searchNotes(searchTerm) {

    const term = String(searchTerm || "")
        .trim()
        .toLowerCase();


    if (!term) {
        return getAllNotes();
    }


    return getAllNotes().filter(note => {

        const linkedBook = getNoteBookDetails(
            note
        );


        return (

            (note.title || "")
                .toLowerCase()
                .includes(term) ||

            (note.content || "")
                .toLowerCase()
                .includes(term) ||

            (note.type || "")
                .toLowerCase()
                .includes(term) ||

            (linkedBook?.title || "")
                .toLowerCase()
                .includes(term) ||

            (linkedBook?.author || "")
                .toLowerCase()
                .includes(term)

        );

    });

}


// =============================================
// FILTER NOTES BY TYPE
// =============================================

function filterNotesByType(type) {

    if (!type || type === "All") {
        return getAllNotes();
    }


    return getAllNotes().filter(
        note => note.type === type
    );

}


// =============================================
// FILTER NOTES BY BOOK
// =============================================

function filterNotesByBook(bookId) {

    if (!bookId || bookId === "All") {
        return getAllNotes();
    }


    return getNotesByBook(bookId);

}


// =============================================
// NOTE STATISTICS
// =============================================

function getNoteStatistics() {

    refreshNotesFromStorage();


    return {

        totalNotes: notes.length,

        normalNotes: notes.filter(
            note => note.type === "Note"
        ).length,

        highlights: notes.filter(
            note => note.type === "Highlight"
        ).length,

        quotes: notes.filter(
            note => note.type === "Quote"
        ).length,

        linkedNotes: notes.filter(
            note => Boolean(
                note.bookId || note.linkedBookId
            )
        ).length

    };

}


// =============================================
// GLOBAL ACCESS
// =============================================

window.refreshNotesFromStorage =
    refreshNotesFromStorage;

window.getAllNotes =
    getAllNotes;

window.getNoteById =
    getNoteById;

window.getNotesByBook =
    getNotesByBook;

window.getNoteBookDetails =
    getNoteBookDetails;

window.getNotesWithBookDetails =
    getNotesWithBookDetails;

window.addNote =
    addNote;

window.updateNote =
    updateNote;

window.deleteNote =
    deleteNote;

window.removeNotesForDeletedBook =
    removeNotesForDeletedBook;

window.searchNotes =
    searchNotes;

window.filterNotesByType =
    filterNotesByType;

window.filterNotesByBook =
    filterNotesByBook;

window.getNoteStatistics =
    getNoteStatistics;


console.log(
    "BOOKNEST Advanced Knowledge Vault initialized!"
);