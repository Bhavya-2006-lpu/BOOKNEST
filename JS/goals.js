// =============================================
// BOOKNEST — READING GOALS SYSTEM
// =============================================


// =============================================
// DEFAULT GOAL SETTINGS
// =============================================

const DEFAULT_YEARLY_GOAL = 12;


// =============================================
// GET CURRENT YEAR
// =============================================

function getCurrentYear() {

    return new Date().getFullYear();
}


// =============================================
// GET SAVED GOAL
// =============================================

function getReadingGoal(year = getCurrentYear()) {

    const goals = getGoalsFromStorage();

    return Number(goals[year]) || DEFAULT_YEARLY_GOAL;
}


// =============================================
// SET READING GOAL
// =============================================

function setReadingGoal(goal, year = getCurrentYear()) {

    const numericGoal = Number(goal);

    if (
        !Number.isInteger(numericGoal) ||
        numericGoal < 1 ||
        numericGoal > 365
    ) {

        return {
            success: false,
            message: "Goal must be between 1 and 365 books."
        };
    }

    const goals = getGoalsFromStorage();

    goals[year] = numericGoal;

    if (!saveGoalsToStorage(goals)) {

        return {
            success: false,
            message: "Unable to save reading goal."
        };
    }

    return {
        success: true,
        message: "Reading goal updated successfully!"
    };
}


// =============================================
// GET COMPLETED BOOKS FOR A YEAR
// =============================================

function getCompletedBooksForYear(year = getCurrentYear()) {

    return getAllBooks().filter(book => {

        if (book.status !== "Read") {
            return false;
        }

        const completionDate = book.dateCompleted;

        if (!completionDate) {
            return false;
        }

        return new Date(completionDate).getFullYear() === Number(year);

    });
}


// =============================================
// GET READING GOAL PROGRESS
// =============================================

function getReadingGoalProgress(year = getCurrentYear()) {

    const goal = getReadingGoal(year);

    const completedBooks =
        getCompletedBooksForYear(year).length;

    const percentage = Math.min(
        100,
        Math.round((completedBooks / goal) * 100)
    );

    const remainingBooks = Math.max(
        0,
        goal - completedBooks
    );

    return {

        year: Number(year),

        goal: goal,

        completed: completedBooks,

        remaining: remainingBooks,

        percentage: percentage,

        achieved: completedBooks >= goal

    };
}


// =============================================
// GET READING ACHIEVEMENTS
// =============================================

function getReadingAchievements() {

    const allBooks = getAllBooks();

    const completedBooks = allBooks.filter(
        book => book.status === "Read"
    ).length;

    const totalBooks = allBooks.length;

    const totalNotes = getAllNotes().length;

    const achievements = [

        {
            id: "first-book",
            title: "First Chapter",
            description: "Add your first book.",
            icon: "📖",
            unlocked: totalBooks >= 1
        },

        {
            id: "book-collector",
            title: "Book Collector",
            description: "Add 5 books to your library.",
            icon: "📚",
            unlocked: totalBooks >= 5
        },

        {
            id: "library-lover",
            title: "Library Lover",
            description: "Add 10 books to your library.",
            icon: "🏛️",
            unlocked: totalBooks >= 10
        },

        {
            id: "first-finish",
            title: "The Finisher",
            description: "Complete your first book.",
            icon: "🏆",
            unlocked: completedBooks >= 1
        },

        {
            id: "five-finished",
            title: "Reading Explorer",
            description: "Complete 5 books.",
            icon: "🌟",
            unlocked: completedBooks >= 5
        },

        {
            id: "reading-master",
            title: "Reading Master",
            description: "Complete 10 books.",
            icon: "👑",
            unlocked: completedBooks >= 10
        },

        {
            id: "knowledge-seeker",
            title: "Knowledge Seeker",
            description: "Create your first Knowledge Vault entry.",
            icon: "💡",
            unlocked: totalNotes >= 1
        },

        {
            id: "note-master",
            title: "Note Master",
            description: "Create 10 Knowledge Vault entries.",
            icon: "✍️",
            unlocked: totalNotes >= 10
        }

    ];

    return achievements;
}


// =============================================
// GET ACHIEVEMENT STATISTICS
// =============================================

function getAchievementStatistics() {

    const achievements = getReadingAchievements();

    const unlocked = achievements.filter(
        achievement => achievement.unlocked
    ).length;

    return {

        total: achievements.length,

        unlocked: unlocked,

        locked: achievements.length - unlocked,

        percentage: Math.round(
            (unlocked / achievements.length) * 100
        )

    };
}