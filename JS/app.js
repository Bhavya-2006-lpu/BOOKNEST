// =============================================
// BOOKNEST — MAIN APPLICATION CONTROLLER
// =============================================

let editingBookId = null;
let editingNoteId = null;


// =============================================
// APPLICATION INITIALIZATION
// =============================================

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);


function initializeApp() {

    console.log("BOOKNEST initialized successfully.");

    applyTheme();

    initializeNavigation();

    initializeBookEvents();

    initializeNoteEvents();

    initializeSearchAndFilters();

    initializeGoalEvents();

    initializeBackupEvents();

    initializeThemeEvents();

    initializeMobileNavigation();

    initializeAPIEvents();

    refreshApplication();

    initializeInitialView();

    renderProfileReadingSummary();

}


// =============================================
// HELPER FUNCTIONS
// =============================================

function getInputValue(id) {

    const element = document.getElementById(id);

    return element ? element.value.trim() : "";

}


function setInputValue(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.value = value ?? "";
    }

}


function showModal(id) {

    const modal = document.getElementById(id);

    if (!modal) return;

    modal.classList.remove("hidden");

    modal.setAttribute("aria-hidden", "false");

}


function hideModal(id) {

    const modal = document.getElementById(id);

    if (!modal) return;

    modal.classList.add("hidden");

    modal.setAttribute("aria-hidden", "true");

}


function getElement(...ids) {

    for (const id of ids) {

        const element = document.getElementById(id);

        if (element) return element;

    }

    return null;

}


// =============================================
// INITIAL VIEW
// =============================================

function initializeInitialView() {

    const dashboardLink = document.querySelector(
        '.nav-link[data-view="dashboard"]'
    );

    if (dashboardLink) {
        dashboardLink.classList.add("active");
    }

    showView("dashboard");

}


// =============================================
// SIDEBAR NAVIGATION
// =============================================

function initializeNavigation() {

    document.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", () => {

            const view = link.dataset.view;

            if (!view) return;

            document.querySelectorAll(".nav-link").forEach(nav => {
                nav.classList.remove("active");
            });

            link.classList.add("active");

            if (view === "all") {

                showView("all");

                applyLibraryControls();

            } else if (view === "vault") {

                showView("vault");

                refreshKnowledgeVault();

            } else if (view === "insights") {

                showView("insights");

                updateInsights();

            } else if (view === "dashboard") {

                showView("dashboard");

                refreshDashboard();

                renderProfileReadingSummary();

            } else {

                showView("all");

                const statusFilter =
                    document.getElementById("statusFilter");

                if (statusFilter) {
                    statusFilter.value = view;
                }

                applyLibraryControls();

            }

            updatePageTitle(view);

            closeMobileSidebar();

        });

    });


    // Dashboard shortcuts

    document.querySelectorAll('[data-goto="all"]').forEach(button => {

        button.addEventListener("click", () => {

            showView("all");

            document.querySelectorAll(".nav-link").forEach(link => {

                link.classList.toggle(
                    "active",
                    link.dataset.view === "all"
                );

            });

            applyLibraryControls();

            updatePageTitle("all");

        });

    });


    const sidebarExportButton =
        document.getElementById("exportSidebarBtn");

    if (sidebarExportButton) {

        sidebarExportButton.addEventListener(
            "click",
            exportBookNestData
        );

    }

}


// =============================================
// SHOW APPLICATION VIEW
// =============================================

function showView(viewName) {

    const sections = document.querySelectorAll(".view-section");

    sections.forEach(section => {

        const sectionName =
            section.dataset.page ||
            section.dataset.view ||
            section.id
                .replace("View", "")
                .replace("Section", "")
                .replace("Page", "")
                .toLowerCase();

        const shouldShow =
            viewName === "all"
                ? sectionName === "library"
                : sectionName === viewName;

        section.classList.toggle(
            "hidden",
            !shouldShow
        );

    });

}


// =============================================
// UPDATE PAGE TITLE
// =============================================

function updatePageTitle(view) {

    const titleElement =
        document.getElementById("pageTitle");

    if (!titleElement) return;

    const titles = {

        dashboard: "Your Reading Dashboard",

        all: "My Library",

        Reading: "Currently Reading",

        Wishlist: "Your Wishlist",

        Read: "Completed Books",

        vault: "Knowledge Vault",

        insights: "Reading Insights"

    };

    titleElement.textContent =
        titles[view] || "BOOKNEST";

}


// =============================================
// BOOK MODAL
// =============================================

function initializeBookEvents() {

    const addBookButton =
        document.getElementById("addBookBtn");

    const welcomeAddButton =
        document.getElementById("welcomeAddBtn");

    const closeButton =
        document.getElementById("closeModalBtn");

    const cancelButton =
        document.getElementById("cancelModalBtn");

    const bookForm =
        document.getElementById("bookForm");


    if (addBookButton) {

        addBookButton.addEventListener(
            "click",
            openBookModal
        );

    }

    if (welcomeAddButton) {

        welcomeAddButton.addEventListener(
            "click",
            openBookModal
        );

    }

    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closeBookModal
        );

    }

    if (cancelButton) {

        cancelButton.addEventListener(
            "click",
            closeBookModal
        );

    }

    if (bookForm) {

        bookForm.addEventListener(
            "submit",
            handleBookSubmit
        );

    }


    const modal = document.getElementById("bookModal");

    if (modal) {

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                closeBookModal();
            }

        });

    }


    const bookContainer =
        document.getElementById("bookContainer");

    if (bookContainer) {

        bookContainer.addEventListener(
            "click",
            handleBookActions
        );

    }

}


// =============================================
// OPEN BOOK MODAL
// =============================================

function openBookModal() {

    editingBookId = null;

    const form = document.getElementById("bookForm");

    if (form) {
        form.reset();
    }

    const title = document.getElementById("modalTitle");

    if (title) {
        title.textContent = "Add a New Book";
    }

    const submitButton =
        document.getElementById("submitBookBtn");

    if (submitButton) {
        submitButton.textContent = "Add Book";
    }

    showModal("bookModal");

}


// =============================================
// CLOSE BOOK MODAL
// =============================================

function closeBookModal() {

    hideModal("bookModal");

    editingBookId = null;

}


// =============================================
// GET BOOK FORM DATA
// =============================================

function getBookFormData() {

    return {

        title: getInputValue("bookTitle"),

        author: getInputValue("bookAuthor"),

        isbn: getInputValue("bookISBN"),

        pages: Number(getInputValue("bookPages")),

        genre: getInputValue("bookGenre"),

        status: getInputValue("bookStatus"),

        rating: Number(getInputValue("bookRating")),

        description: getInputValue("bookDescription"),

        cover: getInputValue("bookCover")

    };

}


// =============================================
// HANDLE BOOK FORM SUBMISSION
// =============================================

function handleBookSubmit(event) {

    event.preventDefault();

    const bookData = getBookFormData();

    if (editingBookId) {

        const result = updateBook(
            editingBookId,
            bookData
        );

        if (!result.success) {

            showToast(result.message);

            return;

        }

        showToast(result.message);

    } else {

        const result = addBook(bookData);

        if (!result.success) {

            showToast(result.message);

            return;

        }

        showToast(result.message);

    }

    closeBookModal();

    refreshApplication();

}


// =============================================
// EDIT BOOK
// =============================================

function openEditBookModal(id) {

    const book = getBookById(id);

    if (!book) {

        showToast("Book not found.");

        return;

    }

    editingBookId = id;

    setInputValue("bookTitle", book.title);

    setInputValue("bookAuthor", book.author);

    setInputValue("bookISBN", book.isbn);

    setInputValue("bookPages", book.pages);

    setInputValue("bookGenre", book.genre);

    setInputValue("bookStatus", book.status);

    setInputValue("bookRating", book.rating);

    setInputValue("bookDescription", book.description);

    setInputValue("bookCover", book.cover);

    const title = document.getElementById("modalTitle");

    if (title) {
        title.textContent = "Edit Book Details";
    }

    const submitButton =
        document.getElementById("submitBookBtn");

    if (submitButton) {
        submitButton.textContent = "Save Changes";
    }

    showModal("bookModal");

}


// =============================================
// BOOK ACTIONS
// =============================================

function handleBookActions(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    if (!id) return;


    if (action === "edit") {

        openEditBookModal(id);

    }

    else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this book? Its linked notes may also be deleted."
        );

        if (!confirmed) return;

        const result = deleteBook(id);

        showToast(result.message);

        refreshApplication();

    }

    else if (action === "progress") {

        handleProgressUpdate(id);

    }

}


// =============================================
// UPDATE READING PROGRESS
// =============================================

function handleProgressUpdate(id) {

    const book = getBookById(id);

    if (!book) return;

    const previousPages = Number(book.pagesRead) || 0;

    const totalPages = Number(book.pages);

    const pagesRead = prompt(
        `Enter pages read for "${book.title}".\nTotal pages: ${book.pages}`,
        previousPages
    );

    if (pagesRead === null) return;

    if (pagesRead.trim() === "") {

        showToast("Please enter the pages read.");

        return;

    }

    const currentPages = Number(pagesRead);

    if (
        !Number.isInteger(currentPages) ||
        currentPages < 0 ||
        currentPages > totalPages
    ) {

        showToast("Please enter a valid page number.");

        return;

    }

    const result = updateReadingProgress(
        id,
        currentPages
    );

    if (result.success) {

        const newlyReadPages =
            currentPages - previousPages;

        if (newlyReadPages > 0) {

            recordReadingActivity();

            if (typeof updateDailyChallenge === "function") {
                updateDailyChallenge(newlyReadPages);
            }

            if (typeof checkAchievements === "function") {
                checkAchievements();
            }

            if (typeof renderAchievements === "function") {
                renderAchievements();
            }

            if (typeof renderStreakWidget === "function") {
                renderStreakWidget();
            }

            if (typeof renderDailyChallenge === "function") {
                renderDailyChallenge();
            }

        }

        refreshApplication();

    }

    showToast(result.message);

}


// =============================================
// SEARCH AND FILTER EVENTS
// =============================================

function initializeSearchAndFilters() {

    const searchInput =
        document.getElementById("searchInput");

    const statusFilter =
        document.getElementById("statusFilter");

    const genreFilter =
        document.getElementById("genreFilter");

    const sortSelect =
        document.getElementById("sortBooks");


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            applyLibraryControls
        );

    }

    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            applyLibraryControls
        );

    }

    if (genreFilter) {

        genreFilter.addEventListener(
            "change",
            applyLibraryControls
        );

    }

    if (sortSelect) {

        sortSelect.addEventListener(
            "change",
            applyLibraryControls
        );

    }


    // Knowledge Vault search
    // Supports both old and current HTML IDs.

    const noteSearch =
        getElement("noteSearch", "noteSearchInput");

    const noteTypeFilter =
        document.getElementById("noteTypeFilter");


    if (noteSearch) {

        noteSearch.addEventListener(
            "input",
            applyNoteControls
        );

    }

    if (noteTypeFilter) {

        noteTypeFilter.addEventListener(
            "change",
            applyNoteControls
        );

    }

}


// =============================================
// APPLY LIBRARY CONTROLS
// =============================================

function applyLibraryControls() {

    const search =
        getInputValue("searchInput");

    const status =
        getInputValue("statusFilter") || "All";

    const genre =
        getInputValue("genreFilter") || "All";

    const sort =
        getInputValue("sortBooks") || "newest";


    let filteredBooks = searchBooks(search);


    if (status !== "All") {

        filteredBooks = filteredBooks.filter(
            book => book.status === status
        );

    }


    if (genre !== "All" && genre !== "All Genres") {

        filteredBooks = filteredBooks.filter(
            book => book.genre === genre
        );

    }


    filteredBooks = sortBooks(
        filteredBooks,
        sort
    );


    renderBooks(filteredBooks);

}


// =============================================
// NOTE EVENTS
// =============================================

function initializeNoteEvents() {

    const addNoteButton =
        document.getElementById("addNoteBtn");

    const closeNoteButton =
        document.getElementById("closeNoteModalBtn");

    const cancelNoteButton =
        document.getElementById("cancelNoteBtn");

    const noteForm =
        document.getElementById("noteForm");

    const notesContainer =
        getElement("noteContainer", "notesContainer");


    if (addNoteButton) {

        addNoteButton.addEventListener(
            "click",
            openNoteModal
        );

    }

    if (closeNoteButton) {

        closeNoteButton.addEventListener(
            "click",
            closeNoteModal
        );

    }

    if (cancelNoteButton) {

        cancelNoteButton.addEventListener(
            "click",
            closeNoteModal
        );

    }

    if (noteForm) {

        noteForm.addEventListener(
            "submit",
            handleNoteSubmit
        );

    }

    if (notesContainer) {

        notesContainer.addEventListener(
            "click",
            handleNoteActions
        );

    }

}


// =============================================
// OPEN NOTE MODAL
// =============================================

function openNoteModal() {

    editingNoteId = null;

    const form = document.getElementById("noteForm");

    if (form) {
        form.reset();
    }

    populateNoteBookOptions();

    const title = document.getElementById("noteModalTitle");

    if (title) {
        title.textContent = "Add to Knowledge Vault";
    }

    showModal("noteModal");

}


// =============================================
// CLOSE NOTE MODAL
// =============================================

function closeNoteModal() {

    hideModal("noteModal");

    editingNoteId = null;

}


// =============================================
// POPULATE NOTE BOOK OPTIONS
// =============================================

function populateNoteBookOptions() {

    const select =
        document.getElementById("noteBook");

    if (!select) return;

    select.replaceChildren();

    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent = "Select a book";

    select.appendChild(defaultOption);


    getAllBooks().forEach(book => {

        const option =
            document.createElement("option");

        option.value = book.id;

        option.textContent = book.title;

        select.appendChild(option);

    });

}


// =============================================
// HANDLE NOTE SUBMISSION
// =============================================

function handleNoteSubmit(event) {

    event.preventDefault();

    const noteData = {

        bookId: getInputValue("noteBook"),

        type: getInputValue("noteType"),

        title: getInputValue("noteTitle"),

        content: getInputValue("noteContent")

    };


    let result;

    if (editingNoteId) {

        result = updateNote(
            editingNoteId,
            noteData
        );

    } else {

        result = addNote(noteData);

    }


    if (!result.success) {

        showToast(result.message);

        return;

    }

    showToast(result.message);

    closeNoteModal();

    refreshApplication();

}


// =============================================
// EDIT NOTE
// =============================================

function openEditNoteModal(id) {

    const note = getNoteById(id);

    if (!note) {

        showToast("Note not found.");

        return;

    }

    editingNoteId = id;

    populateNoteBookOptions();

    setInputValue(
        "noteBook",
        note.bookId || note.linkedBookId
    );

    setInputValue("noteType", note.type);

    setInputValue("noteTitle", note.title);

    setInputValue("noteContent", note.content);

    const title =
        document.getElementById("noteModalTitle");

    if (title) {
        title.textContent = "Edit Knowledge Vault Entry";
    }

    showModal("noteModal");

}


// =============================================
// NOTE ACTIONS
// =============================================

function handleNoteActions(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit-note") {

        openEditNoteModal(id);

    }

    else if (button.dataset.action === "delete-note") {

        const confirmed = confirm(
            "Delete this Knowledge Vault entry?"
        );

        if (!confirmed) return;

        const result = deleteNote(id);

        showToast(result.message);

        refreshApplication();

    }

}


// =============================================
// APPLY NOTE SEARCH AND FILTERS
// =============================================

function applyNoteControls() {

    const searchInput =
        getElement("noteSearch", "noteSearchInput");

    const search = searchInput
        ? searchInput.value.trim()
        : "";

    const type =
        getInputValue("noteTypeFilter") || "All";

    let filteredNotes = searchNotes(search);

    if (type !== "All") {

        filteredNotes = filteredNotes.filter(
            note => note.type === type
        );

    }

    renderNotes(filteredNotes);

}


// =============================================
// READING GOAL EVENTS
// =============================================

function initializeGoalEvents() {

    const goalButton =
        document.getElementById("editGoalBtn");

    if (!goalButton) return;

    goalButton.addEventListener("click", () => {

        const currentGoal = getReadingGoal();

        const newGoal = prompt(
            "Set your yearly reading goal:",
            currentGoal
        );

        if (newGoal === null) return;

        const result = setReadingGoal(newGoal);

        showToast(result.message);

        if (result.success) {
            refreshDashboard();
            renderProfileReadingSummary();
        }

    });

}


// =============================================
// THEME EVENTS
// =============================================

function initializeThemeEvents() {

    const themeButton =
        document.getElementById("themeToggle");

    if (!themeButton) return;

    themeButton.addEventListener(
        "click",
        toggleTheme
    );

}


// =============================================
// APPLY THEME
// =============================================

function applyTheme() {

    const theme = getSavedTheme();

    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );

    const button =
        document.getElementById("themeToggle");

    if (button) {

        button.textContent =
            theme === "dark" ? "☀️" : "🌙";

    }

}


// =============================================
// TOGGLE THEME
// =============================================

function toggleTheme() {

    const currentTheme = getSavedTheme();

    const newTheme =
        currentTheme === "dark"
            ? "light"
            : "dark";

    if (!saveTheme(newTheme)) {

        showToast("Unable to save theme preference.");

        return;

    }

    applyTheme();

    showToast(
        newTheme === "dark"
            ? "Dark mode enabled."
            : "Light mode enabled."
    );

}


// =============================================
// ISBN API EVENTS
// =============================================

function initializeAPIEvents() {

    const lookupButton =
        document.getElementById("isbnLookupBtn");

    if (!lookupButton) return;

    lookupButton.addEventListener(
        "click",
        handleISBNLookup
    );

}


// =============================================
// LOOK UP BOOK BY ISBN
// =============================================

async function handleISBNLookup() {

    const isbn = getInputValue("bookISBN");

    if (!isbn) {

        showToast("Enter an ISBN first.");

        return;

    }

    const button =
        document.getElementById("isbnLookupBtn");

    const originalText = button.textContent;

    button.disabled = true;

    button.textContent = "Searching...";

    try {

        const bookData = await fetchBookByISBN(isbn);

        setInputValue("bookTitle", bookData.title);

        setInputValue("bookAuthor", bookData.author);

        setInputValue("bookPages", bookData.pages);

        setInputValue("bookGenre", bookData.genre);

        setInputValue("bookDescription", bookData.description);

        setInputValue("bookCover", bookData.cover);

        showToast("Book details fetched successfully!");

    } catch (error) {

        console.error(error);

        showToast(
            error.message || "Unable to find this book."
        );

    } finally {

        button.disabled = false;

        button.textContent = originalText;

    }

}


// =============================================
// BACKUP EVENTS
// =============================================

function initializeBackupEvents() {

    const exportButton =
        document.getElementById("exportBtn");

    const importInput =
        document.getElementById("importInput");


    if (exportButton) {

        exportButton.addEventListener(
            "click",
            exportBookNestData
        );

    }

    if (importInput) {

        importInput.addEventListener(
            "change",
            importBookNestData
        );

    }

}


// =============================================
// EXPORT APPLICATION DATA
// =============================================

function exportBookNestData() {

    try {

        const backupData = getAllBookNestData();

        const blob = new Blob(
            [JSON.stringify(backupData, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `BOOKNEST_Backup_${new Date().toISOString().slice(0, 10)}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        showToast("Backup exported successfully!");

    } catch (error) {

        console.error(error);

        showToast("Unable to export backup.");

    }

}


// =============================================
// IMPORT APPLICATION DATA
// =============================================

async function importBookNestData(event) {

    const file = event.target.files[0];

    if (!file) return;

    try {

        const text = await file.text();

        const data = JSON.parse(text);


        if (
            typeof validateBookNestBackup === "function" &&
            !validateBookNestBackup(data)
        ) {

            throw new Error("Invalid BOOKNEST backup file.");

        }


        if (
            !data ||
            !Array.isArray(data.books) ||
            !Array.isArray(data.notes) ||
            !data.books.every(book => validateBook(book)) ||
            !data.notes.every(note => validateNote(note))
        ) {

            throw new Error("Invalid BOOKNEST backup file.");

        }


        const confirmed = confirm(
            "Importing this backup will replace your current books, notes and goals. Continue?"
        );

        if (!confirmed) return;


        const result = restoreBookNestData(data);

        if (!result) {

            throw new Error("Unable to restore backup.");

        }


        // Reload in-memory application data

        if (typeof refreshNotesFromStorage === "function") {
            refreshNotesFromStorage();
        }

        if (typeof refreshBooksFromStorage === "function") {
            refreshBooksFromStorage();
        } else if (typeof books !== "undefined") {
            books = getBooksFromStorage();
        }

        applyTheme();

        refreshApplication();

        renderProfileReadingSummary();

        showToast("Backup imported successfully!");

    } catch (error) {

        console.error(error);

        showToast(
            error.message || "Invalid backup file."
        );

    } finally {

        event.target.value = "";

    }

}


// =============================================
// MOBILE NAVIGATION
// =============================================

function initializeMobileNavigation() {

    // Supports both HTML and previous JS IDs.

    const menuButton =
        getElement("mobileMenu", "mobileMenuBtn");

    const sidebar =
        document.querySelector(".sidebar");

    if (!menuButton || !sidebar) return;

    menuButton.addEventListener("click", () => {

        sidebar.classList.toggle("open");

    });

}


function closeMobileSidebar() {

    const sidebar =
        document.querySelector(".sidebar");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

}


// =============================================
// PROFILE — SAFE STORAGE READER
// =============================================

function getProfileStorageData(key, fallback = {}) {

    try {

        const raw = localStorage.getItem(key);

        if (!raw) return fallback;

        return JSON.parse(raw);

    } catch (error) {

        console.warn(
            "Unable to read profile data:",
            key,
            error
        );

        return fallback;

    }

}


// =============================================
// PROFILE — GET READING STATISTICS
// =============================================

function getProfileReadingStatistics() {

    const allBooks =
        typeof getAllBooks === "function"
            ? getAllBooks()
            : [];

    const allNotes =
        typeof getAllNotes === "function"
            ? getAllNotes()
            : [];


    const totalBooks = allBooks.length;

    const completedBooks = allBooks.filter(
        book => book.status === "Read"
    ).length;

    const readingBooks = allBooks.filter(
        book => book.status === "Reading"
    ).length;

    const wishlistBooks = allBooks.filter(
        book => book.status === "Wishlist"
    ).length;


    const totalPagesRead = allBooks.reduce(
        (total, book) => {

            const pagesRead =
                Number(book.pagesRead) || 0;

            return total + pagesRead;

        },
        0
    );


    const totalPagesInCollection = allBooks.reduce(
        (total, book) => {

            return total + (Number(book.pages) || 0);

        },
        0
    );


    let totalPoints = 0;

    if (typeof getTotalPoints === "function") {

        totalPoints = Number(getTotalPoints()) || 0;

    }


    let readingLevel = "Beginner Reader";

    if (typeof getReadingLevel === "function") {

        const level = getReadingLevel(totalPoints);

        if (typeof level === "string") {

            readingLevel = level;

        } else if (level && typeof level === "object") {

            readingLevel =
                level.name ||
                level.title ||
                level.label ||
                level.level ||
                "Reader";

        }

    }


    const achievementData =
        getProfileStorageData(
            "booknest_achievements",
            []
        );


    let achievementsEarned = 0;

    if (Array.isArray(achievementData)) {

        achievementsEarned = achievementData.length;

    } else if (achievementData && typeof achievementData === "object") {

        if (Array.isArray(achievementData.unlocked)) {

            achievementsEarned =
                achievementData.unlocked.length;

        } else if (Array.isArray(achievementData.unlockedAchievements)) {

            achievementsEarned =
                achievementData.unlockedAchievements.length;

        } else if (Array.isArray(achievementData.achievements)) {

            achievementsEarned =
                achievementData.achievements.length;

        } else {

            achievementsEarned = Object.values(
                achievementData
            ).filter(value => value === true).length;

        }

    }


    const streakData =
        getProfileStorageData(
            "booknest_streaks",
            {}
        );


    let currentStreak = 0;

    if (typeof getCurrentStreak === "function") {

        currentStreak =
            Number(getCurrentStreak()) || 0;

    } else if (streakData && typeof streakData === "object") {

        currentStreak =
            Number(
                streakData.currentStreak ??
                streakData.streak ??
                streakData.current ??
                0
            ) || 0;

    }


    return {

        totalBooks,

        completedBooks,

        readingBooks,

        wishlistBooks,

        totalPagesRead,

        totalPagesInCollection,

        totalNotes: allNotes.length,

        totalPoints,

        readingLevel,

        achievementsEarned,

        currentStreak

    };

}


// =============================================
// PROFILE — CREATE PROFILE SECTION
// =============================================

function createProfileReadingSection() {

    const dashboard =
        document.getElementById("dashboardView");

    if (!dashboard) return null;


    let section =
        document.getElementById("readingProfileSection");

    if (section) return section;


    section = document.createElement("section");

    section.id = "readingProfileSection";

    section.className = "section-block";


    section.innerHTML = `

        <div class="section-heading">

            <div>

                <span class="eyebrow">
                    YOUR READING JOURNEY
                </span>

                <h2>📚 Reading Profile</h2>

                <p class="muted">
                    A snapshot of your progress and milestones.
                </p>

            </div>

        </div>


        <div class="stats-grid" id="profileStatsGrid">

            <article class="stat-card">

                <span class="stat-icon lavender">▤</span>

                <div>
                    <p>Books Collected</p>
                    <strong id="profileTotalBooks">0</strong>
                </div>

            </article>


            <article class="stat-card">

                <span class="stat-icon sage">✓</span>

                <div>
                    <p>Books Completed</p>
                    <strong id="profileCompletedBooks">0</strong>
                </div>

            </article>


            <article class="stat-card">

                <span class="stat-icon peach">◷</span>

                <div>
                    <p>Pages Read</p>
                    <strong id="profilePagesRead">0</strong>
                </div>

            </article>


            <article class="stat-card">

                <span class="stat-icon blue">✎</span>

                <div>
                    <p>Knowledge Notes</p>
                    <strong id="profileTotalNotes">0</strong>
                </div>

            </article>

        </div>


        <div class="panel" id="profileProgressPanel">

            <div class="section-heading">

                <div>
                    <span class="eyebrow">YOUR READER STATUS</span>
                    <h3 id="profileReadingLevel">
                        Beginner Reader
                    </h3>
                </div>

                <span id="profilePoints">
                    ⭐ 0 points
                </span>

            </div>


            <div class="profile-extra-stats">

                <p>
                    🔥 Current streak:
                    <strong id="profileStreak">0 days</strong>
                </p>

                <p>
                    🏆 Achievements earned:
                    <strong id="profileAchievements">0</strong>
                </p>

                <p>
                    📖 Currently reading:
                    <strong id="profileReadingNow">0</strong>
                </p>

                <p>
                    ♡ Wishlist:
                    <strong id="profileWishlist">0</strong>
                </p>

            </div>

        </div>

    `;


    dashboard.appendChild(section);

    return section;

}


// =============================================
// PROFILE — RENDER READING SUMMARY
// =============================================

function renderProfileReadingSummary() {

    const section = createProfileReadingSection();

    if (!section) return;


    const stats = getProfileReadingStatistics();


    const updateText = (id, value) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    };


    updateText(
        "profileTotalBooks",
        stats.totalBooks.toLocaleString()
    );

    updateText(
        "profileCompletedBooks",
        stats.completedBooks.toLocaleString()
    );

    updateText(
        "profilePagesRead",
        stats.totalPagesRead.toLocaleString()
    );

    updateText(
        "profileTotalNotes",
        stats.totalNotes.toLocaleString()
    );

    updateText(
        "profileReadingLevel",
        stats.readingLevel
    );

    updateText(
        "profilePoints",
        `⭐ ${stats.totalPoints.toLocaleString()} points`
    );

    updateText(
        "profileStreak",
        `${stats.currentStreak} days`
    );

    updateText(
        "profileAchievements",
        stats.achievementsEarned.toLocaleString()
    );

    updateText(
        "profileReadingNow",
        stats.readingBooks.toLocaleString()
    );

    updateText(
        "profileWishlist",
        stats.wishlistBooks.toLocaleString()
    );

}


// =============================================
// REFRESH PROFILE AFTER DATA CHANGES
// =============================================

function refreshProfile() {

    renderProfileReadingSummary();

}


// =============================================
// GLOBAL ACCESS
// =============================================

window.renderProfileReadingSummary =
    renderProfileReadingSummary;

window.getProfileReadingStatistics =
    getProfileReadingStatistics;

window.refreshProfile =
    refreshProfile;


console.log(
    "BOOKNEST Main Application Controller loaded."
);