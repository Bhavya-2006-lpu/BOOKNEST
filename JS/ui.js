// =============================================
// BOOKNEST — USER INTERFACE MANAGEMENT
// =============================================


// =============================================
// HELPER: GET ELEMENT
// =============================================

function getElement(id) {
    return document.getElementById(id);
}


// =============================================
// HELPER: GET FIRST AVAILABLE ELEMENT
// =============================================

function getFirstElement(...ids) {

    for (const id of ids) {

        const element = getElement(id);

        if (element) return element;

    }

    return null;

}


// =============================================
// HELPER: CREATE ELEMENT
// =============================================

function createElement(tag, className = "", text = "") {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = text;
    }

    return element;

}


// =============================================
// HELPER: CLEAR CONTAINER
// =============================================

function clearContainer(container) {

    if (container) {
        container.replaceChildren();
    }

}


// =============================================
// RENDER BOOKS
// =============================================

function renderBooks(
    bookList = getAllBooks(),
    containerId = "bookContainer"
) {

    const container = getElement(containerId);

    if (!container) return;

    clearContainer(container);


    const countElement = getElement("bookCount");

    if (countElement && containerId === "bookContainer") {

        countElement.textContent =
            `${bookList.length} ${bookList.length === 1 ? "book" : "books"}`;

    }


    if (bookList.length === 0) {

        const emptyState = createElement(
            "div",
            "empty-state"
        );

        const heading = createElement(
            "h3",
            "",
            "Your bookshelf is waiting"
        );

        const message = createElement(
            "p",
            "",
            "Add your first book and start building your personal library."
        );

        emptyState.append(heading, message);

        container.appendChild(emptyState);

        return;

    }


    bookList.forEach(book => {

        container.appendChild(
            createBookCard(book)
        );

    });

}


// =============================================
// CREATE BOOK CARD
// =============================================

function createBookCard(book) {

    const card = createElement(
        "article",
        "book-card"
    );

    card.dataset.bookId = book.id;


    // Book Cover

    if (book.cover) {

        const cover = createElement(
            "img",
            "book-cover"
        );

        cover.src = book.cover;

        cover.alt = `Cover of ${book.title}`;

        cover.loading = "lazy";

        cover.addEventListener("error", () => {

            const placeholder =
                createCoverPlaceholder(book.title);

            cover.replaceWith(placeholder);

        });

        card.appendChild(cover);

    } else {

        card.appendChild(
            createCoverPlaceholder(book.title)
        );

    }


    // Book Title

    const title = createElement(
        "h3",
        "book-title",
        book.title
    );


    // Author

    const author = createElement(
        "p",
        "book-author",
        book.author
    );


    // Status

    const status = createElement(
        "span",
        `book-status status-${book.status}`,
        book.status
    );


    // Rating

    const rating = createElement(
        "div",
        "book-rating"
    );

    const numericRating = Math.min(
        5,
        Math.max(0, Number(book.rating) || 0)
    );

    rating.textContent =
        "★".repeat(numericRating) +
        "☆".repeat(5 - numericRating);

    rating.setAttribute(
        "aria-label",
        `Rating: ${numericRating} out of 5`
    );


    // Details

    const details = createElement(
        "p",
        "book-details",
        `${book.genre || "General"} · ${book.pages || 0} pages`
    );


    // Reading Progress

    const progress = calculateReadingPercentage(book);

    const progressInfo = createElement(
        "div",
        "progress-info"
    );

    const progressLabel = createElement(
        "span",
        "",
        "Reading progress"
    );

    const progressValue = createElement(
        "strong",
        "",
        `${progress}%`
    );

    progressInfo.append(
        progressLabel,
        progressValue
    );


    const progressTrack = createElement(
        "div",
        "progress-track"
    );

    const progressFill = createElement(
        "div",
        "progress-fill"
    );

    progressFill.style.width = `${progress}%`;

    progressTrack.appendChild(progressFill);


    // Actions

    const actions = createElement(
        "div",
        "book-actions"
    );


    const editButton = createElement(
        "button",
        "",
        "Edit"
    );

    editButton.type = "button";

    editButton.dataset.action = "edit";

    editButton.dataset.id = book.id;


    const progressButton = createElement(
        "button",
        "",
        "Progress"
    );

    progressButton.type = "button";

    progressButton.dataset.action = "progress";

    progressButton.dataset.id = book.id;


    const deleteButton = createElement(
        "button",
        "",
        "Delete"
    );

    deleteButton.type = "button";

    deleteButton.dataset.action = "delete";

    deleteButton.dataset.id = book.id;


    actions.append(
        editButton,
        progressButton,
        deleteButton
    );


    card.append(
        title,
        author,
        status,
        rating,
        details,
        progressInfo,
        progressTrack,
        actions
    );


    return card;

}


// =============================================
// CREATE COVER PLACEHOLDER
// =============================================

function createCoverPlaceholder(titleText) {

    const placeholder = createElement(
        "div",
        "cover-placeholder"
    );

    placeholder.textContent =
        titleText || "BOOKNEST";

    return placeholder;

}


// =============================================
// UPDATE DASHBOARD STATISTICS
// =============================================

function updateStatistics() {

    const stats = getBookStatistics();

    const elements = {

        totalBooks: stats.totalBooks,

        readingBooks: stats.readingBooks,

        completedBooks: stats.completedBooks,

        wishlistBooks: stats.wishlistBooks

    };


    Object.entries(elements).forEach(([id, value]) => {

        const element = getElement(id);

        if (element) {

            element.textContent = value;

        }

    });

}


// =============================================
// RENDER RECENT BOOKS
// =============================================

function renderRecentBooks() {

    const container = getFirstElement(
        "recentBooks",
        "recentBooksContainer"
    );

    if (!container) return;


    const recentBooks = sortBooks(
        getAllBooks(),
        "newest"
    ).slice(0, 4);


    renderBooks(
        recentBooks,
        container.id
    );

}


// =============================================
// RENDER KNOWLEDGE VAULT
// =============================================

function renderNotes(noteList = getAllNotes()) {

    const container = getFirstElement(
        "noteContainer",
        "notesContainer"
    );

    if (!container) return;


    clearContainer(container);


    if (noteList.length === 0) {

        const emptyState = createElement(
            "div",
            "empty-state"
        );

        emptyState.append(

            createElement(
                "h3",
                "",
                "Your Knowledge Vault is empty"
            ),

            createElement(
                "p",
                "",
                "Save your favourite quotes, highlights and reading notes here."
            )

        );

        container.appendChild(emptyState);

        return;

    }


    noteList.forEach(note => {

        const card = createElement(
            "article",
            "note-card"
        );

        card.dataset.noteId = note.id;


        const type = createElement(
            "span",
            "note-type",
            note.type
        );


        const title = createElement(
            "h3",
            "",
            note.title || "Untitled Note"
        );


        const content = createElement(
            "p",
            "",
            note.content
        );


        const linkedBook = getBookById(
            note.bookId || note.linkedBookId
        );


        const bookName = createElement(
            "div",
            "note-meta",
            linkedBook
                ? `From: ${linkedBook.title}`
                : "Book unavailable"
        );


        const date = createElement(
            "div",
            "note-meta",
            note.createdAt
                ? new Date(note.createdAt).toLocaleDateString()
                : "Date unavailable"
        );


        const actions = createElement(
            "div",
            "note-actions"
        );


        const editButton = createElement(
            "button",
            "",
            "Edit"
        );

        editButton.type = "button";

        editButton.dataset.action = "edit-note";

        editButton.dataset.id = note.id;


        const deleteButton = createElement(
            "button",
            "",
            "Delete"
        );

        deleteButton.type = "button";

        deleteButton.dataset.action = "delete-note";

        deleteButton.dataset.id = note.id;


        actions.append(
            editButton,
            deleteButton
        );


        card.append(
            type,
            title,
            content,
            bookName,
            date,
            actions
        );


        container.appendChild(card);

    });

}


// =============================================
// UPDATE READING GOAL DISPLAY
// =============================================

function updateReadingGoalDisplay() {

    const goalData = getReadingGoalProgress();


    const completedElement = getElement("goalCompleted");

    const targetElement = getElement("goalTarget");

    const percentageElement = getElement("goalPercentage");

    const progressElement = getElement("goalProgress");


    if (completedElement) {

        completedElement.textContent =
            goalData.completed;

    }


    if (targetElement) {

        targetElement.textContent =
            goalData.goal;

    }


    if (percentageElement) {

        percentageElement.textContent =
            `${goalData.percentage}%`;

    }


    if (progressElement) {

        progressElement.style.width =
            `${goalData.percentage}%`;

    }


    const remainingElement =
        getElement("goalRemaining");


    if (remainingElement) {

        remainingElement.textContent =
            goalData.achieved
                ? "Congratulations! Goal achieved."
                : `${goalData.remaining} books left to reach your goal.`;

    }

}


// =============================================
// RENDER LEGACY ACHIEVEMENT BADGES
// =============================================

function renderLegacyAchievements() {

    const container = getElement("badgeGrid");

    if (!container) return;


    clearContainer(container);


    if (typeof getReadingAchievements !== "function") {
        return;
    }


    const achievements = getReadingAchievements();


    achievements.forEach(achievement => {

        const card = createElement(
            "div",
            achievement.unlocked
                ? "badge-card"
                : "badge-card locked"
        );


        const icon = createElement(
            "div",
            "badge-icon",
            achievement.icon
        );


        const title = createElement(
            "h3",
            "",
            achievement.title
        );


        const description = createElement(
            "p",
            "",
            achievement.description
        );


        const status = createElement(
            "p",
            "",
            achievement.unlocked
                ? "Unlocked"
                : "Locked"
        );


        card.append(
            icon,
            title,
            description,
            status
        );


        container.appendChild(card);

    });

}


// =============================================
// RENDER ACHIEVEMENT BADGES
// =============================================

function renderLegacyAchievementBadges() {

    renderLegacyAchievements();

}


// =============================================
// UPDATE INSIGHTS
// =============================================

function updateInsights() {

    const allBooks = getAllBooks();


    const completedBooks = allBooks.filter(
        book => book.status === "Read"
    );


    const totalPages = allBooks.reduce(
        (total, book) =>
            total + Number(book.pages || 0),
        0
    );


    const notesStats = getNoteStatistics();


    const achievementsStats =
        typeof getAchievementStatistics === "function"
            ? getAchievementStatistics()
            : {
                unlocked: 0,
                percentage: 0
            };


    const insightValues = {

        insightTotalBooks: allBooks.length,

        insightCompletedBooks: completedBooks.length,

        insightTotalPages: totalPages,

        insightTotalNotes: notesStats.totalNotes,

        unlockedAchievements: achievementsStats.unlocked,

        achievementPercentage:
            `${achievementsStats.percentage}%`

    };


    Object.entries(insightValues).forEach(([id, value]) => {

        const element = getElement(id);

        if (element) {

            element.textContent = value;

        }

    });


    renderGenreInsights();

}


// =============================================
// RENDER GENRE INSIGHTS
// =============================================

function renderGenreInsights() {

    const container = getElement("genreInsights");

    if (!container) return;


    clearContainer(container);


    const allBooks = getAllBooks();


    if (allBooks.length === 0) {

        container.appendChild(
            createElement(
                "p",
                "muted",
                "Add books to see your reading preferences."
            )
        );

        return;

    }


    const genreCounts = {};


    allBooks.forEach(book => {

        const genre = book.genre || "General";

        genreCounts[genre] =
            (genreCounts[genre] || 0) + 1;

    });


    const sortedGenres = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1]);


    sortedGenres.forEach(([genre, count]) => {

        const percentage = Math.round(
            (count / allBooks.length) * 100
        );


        const row = createElement(
            "div",
            "genre-row"
        );


        const name = createElement(
            "span",
            "",
            genre
        );


        const track = createElement(
            "div",
            "progress-track"
        );


        const fill = createElement(
            "div",
            "progress-fill"
        );

        fill.style.width = `${percentage}%`;

        track.appendChild(fill);


        const value = createElement(
            "strong",
            "",
            `${count}`
        );


        row.append(
            name,
            track,
            value
        );


        container.appendChild(row);

    });

}


// =============================================
// POPULATE GENRE FILTER
// =============================================

function populateGenreFilter() {

    const select = getElement("genreFilter");

    if (!select) return;


    const selectedValue = select.value;


    clearContainer(select);


    const allOption = createElement(
        "option",
        "",
        "All Genres"
    );

    allOption.value = "All";

    select.appendChild(allOption);


    getAvailableGenres().forEach(genre => {

        const option = createElement(
            "option",
            "",
            genre
        );

        option.value = genre;

        select.appendChild(option);

    });


    if (
        [...select.options].some(
            option => option.value === selectedValue
        )
    ) {

        select.value = selectedValue;

    }

}


// =============================================
// SHOW TOAST MESSAGE
// =============================================

let toastTimeout = null;


function showToast(message) {

    const toast = getElement("toast");

    if (!toast) return;


    toast.textContent = message;

    toast.classList.add("show");


    clearTimeout(toastTimeout);


    toastTimeout = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// =============================================
// REFRESH DASHBOARD
// =============================================

function refreshDashboard() {

    renderBooks();

    renderRecentBooks();

    updateStatistics();

    updateReadingGoalDisplay();

    renderLegacyAchievements();

    updateInsights();

    populateGenreFilter();


    // Refresh advanced achievements

    if (typeof checkAchievements === "function") {
        checkAchievements();
    }

    if (typeof renderAchievements === "function") {
        renderAchievements();
    }


    // Refresh streak widget

    if (typeof renderStreakWidget === "function") {
        renderStreakWidget();
    }


    // Refresh daily challenge

    if (typeof renderDailyChallenge === "function") {
        renderDailyChallenge();
    }


    // Refresh reading calendar

    if (typeof renderReadingCalendar === "function") {
        renderReadingCalendar();
    }


    // Refresh lifetime points

    if (typeof renderPointsWidget === "function") {
        renderPointsWidget();
    }


    // Refresh profile

    if (typeof renderProfileReadingSummary === "function") {
        renderProfileReadingSummary();
    }

}


// =============================================
// REFRESH KNOWLEDGE VAULT
// =============================================

function refreshKnowledgeVault() {

    if (typeof refreshNotesFromStorage === "function") {
        refreshNotesFromStorage();
    }

    renderNotes();

}


// =============================================
// REFRESH COMPLETE APPLICATION
// =============================================

function refreshApplication() {

    refreshDashboard();

    refreshKnowledgeVault();

}


// =============================================
// GLOBAL ACCESS
// =============================================

window.renderBooks = renderBooks;

window.renderNotes = renderNotes;

window.refreshDashboard = refreshDashboard;

window.refreshKnowledgeVault = refreshKnowledgeVault;

window.refreshApplication = refreshApplication;

window.updateInsights = updateInsights;

window.showToast = showToast;


console.log(
    "BOOKNEST User Interface Management initialized!"
);