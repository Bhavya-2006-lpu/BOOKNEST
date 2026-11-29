// =============================================
// BOOKNEST — ADVANCED BOOK MANAGEMENT SYSTEM
// =============================================

let books = getBooksFromStorage();


// =============================================
// GENERATE UNIQUE BOOK ID
// =============================================

function generateBookId() {

    return (
        "BOOK-" +
        Date.now() +
        "-" +
        Math.random().toString(36).substring(2, 7)
    );

}


// =============================================
// VALIDATE BOOK DATA
// =============================================

function validateBook(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return false;
    }


    if (
        typeof data.title !== "string" ||
        !data.title.trim()
    ) {
        return false;
    }


    if (
        typeof data.author !== "string" ||
        !data.author.trim()
    ) {
        return false;
    }


    const validStatuses = [
        "Reading",
        "Read",
        "Wishlist"
    ];


    if (!validStatuses.includes(data.status)) {
        return false;
    }


    const pages = Number(data.pages);

    if (
        !Number.isInteger(pages) ||
        pages < 0
    ) {
        return false;
    }


    const pagesRead = Number(
        data.pagesRead || 0
    );

    if (
        !Number.isInteger(pagesRead) ||
        pagesRead < 0 ||
        pagesRead > pages
    ) {
        return false;
    }


    const rating = Number(data.rating);

    if (
        !Number.isFinite(rating) ||
        rating < 0 ||
        rating > 5
    ) {
        return false;
    }


    return true;

}


// =============================================
// CHECK DUPLICATE BOOKS
// =============================================

function findDuplicateBook(
    data,
    excludedId = null
) {

    const normalizedTitle = data.title
        .trim()
        .toLowerCase();

    const normalizedAuthor = data.author
        .trim()
        .toLowerCase();


    return books.find(book => {

        if (book.id === excludedId) {
            return false;
        }


        return (

            book.title.trim().toLowerCase() ===
            normalizedTitle &&

            book.author.trim().toLowerCase() ===
            normalizedAuthor

        );

    });

}


// =============================================
// ADD BOOK
// =============================================

function addBook(data) {

    if (!validateBook(data)) {

        return {
            success: false,
            message: "Please enter valid book details."
        };

    }


    if (findDuplicateBook(data)) {

        return {
            success: false,
            message: "This book already exists in your library."
        };

    }


    const pages = Number(data.pages);

    const pagesRead = Number(
        data.pagesRead || 0
    );


    const newBook = {

        id: generateBookId(),

        title: data.title.trim(),

        author: data.author.trim(),

        isbn: data.isbn || "",

        pages,

        pagesRead,

        genre: data.genre?.trim() || "General",

        status: data.status,

        rating: Number(data.rating) || 0,

        description: data.description?.trim() || "",

        cover: data.cover || "",

        dateAdded: new Date().toISOString(),

        dateCompleted:
            data.status === "Read"
                ? new Date().toISOString()
                : null

    };


    const previousBooks = [...books];

    books.push(newBook);


    if (!saveBooksToStorage(books)) {

        books = previousBooks;

        return {
            success: false,
            message: "Unable to save book. Check browser storage."
        };

    }


    return {

        success: true,

        message: "Book added successfully!",

        book: newBook

    };

}


// =============================================
// GET ALL BOOKS
// =============================================

function getAllBooks() {

    return [...books];

}


// =============================================
// GET BOOK BY ID
// =============================================

function getBookById(id) {

    return books.find(
        book => book.id === id
    ) || null;

}


// =============================================
// UPDATE BOOK
// =============================================

function updateBook(id, updatedData) {

    const bookIndex = books.findIndex(
        book => book.id === id
    );


    if (bookIndex === -1) {

        return {
            success: false,
            message: "Book not found."
        };

    }


    const existingBook = books[bookIndex];


    const mergedBook = {

        ...existingBook,

        ...updatedData

    };


    if (!validateBook(mergedBook)) {

        return {
            success: false,
            message: "Please enter valid book details."
        };

    }


    if (findDuplicateBook(mergedBook, id)) {

        return {
            success: false,
            message: "Another book with the same title and author exists."
        };

    }


    mergedBook.title = mergedBook.title.trim();

    mergedBook.author = mergedBook.author.trim();

    mergedBook.pages = Number(mergedBook.pages);

    mergedBook.pagesRead = Number(
        mergedBook.pagesRead || 0
    );

    mergedBook.rating = Number(
        mergedBook.rating
    );

    mergedBook.genre =
        mergedBook.genre?.trim() || "General";

    mergedBook.description =
        mergedBook.description?.trim() || "";


    // Keep reading progress within page limits

    if (mergedBook.pagesRead > mergedBook.pages) {

        mergedBook.pagesRead = mergedBook.pages;

    }


    // Handle completed book status

    if (mergedBook.status === "Read") {

        mergedBook.pagesRead = mergedBook.pages;

        mergedBook.dateCompleted =
            existingBook.dateCompleted ||
            new Date().toISOString();

    } else {

        mergedBook.dateCompleted = null;

    }


    const previousBooks = [...books];

    books[bookIndex] = mergedBook;


    if (!saveBooksToStorage(books)) {

        books = previousBooks;

        return {
            success: false,
            message: "Unable to update book."
        };

    }


    return {

        success: true,

        message: "Book updated successfully!",

        book: mergedBook

    };

}


// =============================================
// FIND NOTES LINKED TO A BOOK
// =============================================

function getNotesLinkedToBook(bookId) {

    if (typeof getNotesFromStorage !== "function") {
        return [];
    }


    const allNotes = getNotesFromStorage();


    if (!Array.isArray(allNotes)) {
        return [];
    }


    return allNotes.filter(note => {

        return (

            note.bookId === bookId ||

            note.linkedBookId === bookId

        );

    });

}


// =============================================
// DELETE NOTES LINKED TO A BOOK
// =============================================

function deleteNotesLinkedToBook(bookId) {

    if (
        typeof getNotesFromStorage !== "function" ||
        typeof saveNotesToStorage !== "function"
    ) {
        return {
            success: true,
            deletedCount: 0
        };
    }


    const allNotes = getNotesFromStorage();

    if (!Array.isArray(allNotes)) {

        return {
            success: false,
            deletedCount: 0
        };

    }


    const remainingNotes = allNotes.filter(note => {

        return !(
            note.bookId === bookId ||
            note.linkedBookId === bookId
        );

    });


    const deletedCount =
        allNotes.length - remainingNotes.length;


    if (deletedCount === 0) {

        return {
            success: true,
            deletedCount: 0
        };

    }


    const saved = saveNotesToStorage(
        remainingNotes
    );


    if (!saved) {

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
// DELETE BOOK
// =============================================

function deleteBook(id) {

    const bookIndex = books.findIndex(
        book => book.id === id
    );


    if (bookIndex === -1) {

        return {
            success: false,
            message: "Book not found."
        };

    }


    const previousBooks = [...books];

    const linkedNotes = getNotesLinkedToBook(id);

    const previousNotes = (
        typeof getNotesFromStorage === "function"
    )
        ? getNotesFromStorage()
        : [];


    // Delete linked notes first

    const noteResult = deleteNotesLinkedToBook(id);


    if (!noteResult.success) {

        return {
            success: false,
            message: "Unable to delete linked notes. Book was not deleted."
        };

    }


    // Delete book

    books.splice(bookIndex, 1);


    if (!saveBooksToStorage(books)) {

        books = previousBooks;


        // Restore notes if book deletion fails

        if (
            linkedNotes.length > 0 &&
            typeof saveNotesToStorage === "function"
        ) {

            saveNotesToStorage(previousNotes);

        }


        return {
            success: false,
            message: "Unable to delete book."
        };

    }


    return {

        success: true,

        message: noteResult.deletedCount > 0
            ? `Book deleted along with ${noteResult.deletedCount} linked note(s).`
            : "Book deleted successfully!",

        deletedNotes: noteResult.deletedCount

    };

}


// =============================================
// SEARCH BOOKS
// =============================================

function searchBooks(searchTerm) {

    const term = String(searchTerm || "")
        .trim()
        .toLowerCase();


    if (!term) {
        return getAllBooks();
    }


    return books.filter(book => {

        return (

            (book.title || "").toLowerCase().includes(term) ||

            (book.author || "").toLowerCase().includes(term) ||

            (book.genre || "").toLowerCase().includes(term) ||

            (book.isbn || "").toLowerCase().includes(term)

        );

    });

}


// =============================================
// FILTER BOOKS BY STATUS
// =============================================

function filterBooksByStatus(status) {

    if (!status || status === "All") {
        return getAllBooks();
    }


    return books.filter(
        book => book.status === status
    );

}


// =============================================
// FILTER BOOKS BY GENRE
// =============================================

function filterBooksByGenre(genre) {

    if (!genre || genre === "All") {
        return getAllBooks();
    }


    return books.filter(
        book => book.genre === genre
    );

}


// =============================================
// SORT BOOKS
// =============================================

function sortBooks(bookList, sortType) {

    const sortedBooks = [...bookList];


    switch (sortType) {

        case "title":

            return sortedBooks.sort(
                (a, b) =>
                    a.title.localeCompare(b.title)
            );


        case "oldest":

            return sortedBooks.sort(
                (a, b) =>
                    new Date(a.dateAdded) -
                    new Date(b.dateAdded)
            );


        case "rating":

            return sortedBooks.sort(
                (a, b) => b.rating - a.rating
            );


        case "newest":

        default:

            return sortedBooks.sort(
                (a, b) =>
                    new Date(b.dateAdded) -
                    new Date(a.dateAdded)
            );

    }

}


// =============================================
// BOOK STATISTICS
// =============================================

function getBookStatistics() {

    return {

        totalBooks: books.length,

        readingBooks: books.filter(
            book => book.status === "Reading"
        ).length,

        completedBooks: books.filter(
            book => book.status === "Read"
        ).length,

        wishlistBooks: books.filter(
            book => book.status === "Wishlist"
        ).length

    };

}


// =============================================
// READING PROGRESS
// =============================================

function calculateReadingPercentage(book) {

    if (!book || !Number(book.pages)) {
        return 0;
    }


    const percentage = (

        Number(book.pagesRead || 0) /

        Number(book.pages)

    ) * 100;


    return Math.min(

        100,

        Math.max(
            0,
            Math.round(percentage)
        )

    );

}


// =============================================
// UPDATE READING PROGRESS
// =============================================

function updateReadingProgress(id, pagesRead) {

    const book = getBookById(id);


    if (!book) {

        return {
            success: false,
            message: "Book not found."
        };

    }


    const pages = Number(pagesRead);


    if (
        !Number.isInteger(pages) ||
        pages < 0 ||
        pages > book.pages
    ) {

        return {

            success: false,

            message:
                `Enter a whole number between 0 and ${book.pages}.`

        };

    }


    const newStatus =

        pages === book.pages

            ? "Read"

            : pages > 0

                ? "Reading"

                : book.status === "Read"

                    ? "Reading"

                    : book.status;


    return updateBook(id, {

        pagesRead: pages,

        status: newStatus

    });

}


// =============================================
// GET AVAILABLE GENRES
// =============================================

function getAvailableGenres() {

    const genres = books

        .map(book => book.genre)

        .filter(
            genre =>
                typeof genre === "string" &&
                genre.trim()
        );


    return [...new Set(genres)].sort(
        (a, b) => a.localeCompare(b)
    );

}


// =============================================
// GLOBAL ACCESS
// =============================================

window.getNotesLinkedToBook =
    getNotesLinkedToBook;

window.deleteNotesLinkedToBook =
    deleteNotesLinkedToBook;


console.log(
    "BOOKNEST Advanced Book Management initialized!"
);