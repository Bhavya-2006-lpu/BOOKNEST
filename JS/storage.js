// =============================================
// BOOKNEST — COMPLETE LOCAL STORAGE MANAGEMENT
// =============================================


// =============================================
// STORAGE KEYS
// =============================================

const STORAGE_KEY = "booknest_books";

const THEME_KEY = "booknest_theme";

const NOTES_KEY = "booknest_notes";

const GOALS_KEY = "booknest_goals";

const STREAK_KEY = "booknest_streaks";

const ACHIEVEMENT_KEY = "booknest_achievements";

const CHALLENGE_KEY = "booknest_daily_challenge";

const POINTS_KEY = "booknest_lifetime_points";


// =============================================
// GENERIC STORAGE FUNCTIONS
// =============================================

function getStorageData(key, defaultValue = []) {

    try {

        const storedData = localStorage.getItem(key);

        if (storedData === null) {
            return defaultValue;
        }

        return JSON.parse(storedData);

    } catch (error) {

        console.error(
            `Error reading ${key}:`,
            error
        );

        return defaultValue;
    }
}


function saveStorageData(key, data) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(data)
        );

        return true;

    } catch (error) {

        console.error(
            `Error saving ${key}:`,
            error
        );

        return false;
    }
}


// =============================================
// BOOK STORAGE
// =============================================

function getBooksFromStorage() {

    const books = getStorageData(
        STORAGE_KEY,
        []
    );

    return Array.isArray(books)
        ? books
        : [];
}


function saveBooksToStorage(books) {

    if (!Array.isArray(books)) {
        return false;
    }

    return saveStorageData(
        STORAGE_KEY,
        books
    );
}


// =============================================
// THEME STORAGE
// =============================================

function saveTheme(theme) {

    if (
        theme !== "light" &&
        theme !== "dark"
    ) {
        return false;
    }

    try {

        localStorage.setItem(
            THEME_KEY,
            theme
        );

        return true;

    } catch (error) {

        console.error(
            "Error saving theme:",
            error
        );

        return false;
    }
}


function getSavedTheme() {

    try {

        return localStorage.getItem(
            THEME_KEY
        ) || "light";

    } catch (error) {

        console.error(
            "Error loading theme:",
            error
        );

        return "light";
    }
}


// =============================================
// NOTES STORAGE
// =============================================

function getNotesFromStorage() {

    const notes = getStorageData(
        NOTES_KEY,
        []
    );

    return Array.isArray(notes)
        ? notes
        : [];
}


function saveNotesToStorage(notes) {

    if (!Array.isArray(notes)) {
        return false;
    }

    return saveStorageData(
        NOTES_KEY,
        notes
    );
}


// =============================================
// READING GOALS STORAGE
// =============================================

function getGoalsFromStorage() {

    const goals = getStorageData(
        GOALS_KEY,
        {}
    );

    if (
        !goals ||
        typeof goals !== "object" ||
        Array.isArray(goals)
    ) {
        return {};
    }

    return goals;
}


function saveGoalsToStorage(goals) {

    if (
        !goals ||
        typeof goals !== "object" ||
        Array.isArray(goals)
    ) {
        return false;
    }

    return saveStorageData(
        GOALS_KEY,
        goals
    );
}


// =============================================
// STREAK STORAGE
// =============================================

function getStreakStorageData() {

    return getStorageData(
        STREAK_KEY,
        {
            currentStreak: 0,
            longestStreak: 0,
            totalReadingDays: 0,
            lastReadingDate: null,
            activityDates: []
        }
    );
}


function saveStreakStorageData(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return false;
    }

    return saveStorageData(
        STREAK_KEY,
        data
    );
}


// =============================================
// ACHIEVEMENT STORAGE
// =============================================

function getAchievementStorageData() {

    const achievements = getStorageData(
        ACHIEVEMENT_KEY,
        []
    );

    return Array.isArray(achievements)
        ? achievements
        : [];
}


function saveAchievementStorageData(data) {

    if (!Array.isArray(data)) {
        return false;
    }

    return saveStorageData(
        ACHIEVEMENT_KEY,
        data
    );
}


// =============================================
// DAILY CHALLENGE STORAGE
// =============================================

function getChallengeStorageData() {

    return getStorageData(
        CHALLENGE_KEY,
        null
    );
}


function saveChallengeStorageData(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return false;
    }

    return saveStorageData(
        CHALLENGE_KEY,
        data
    );
}


// =============================================
// LIFETIME POINTS STORAGE
// =============================================

function getPointsStorageData() {

    return getStorageData(
        POINTS_KEY,
        {
            totalPoints: 0,
            transactions: [],
            unlockedRewards: []
        }
    );
}


function savePointsStorageData(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        !Array.isArray(data.transactions)
    ) {
        return false;
    }

    return saveStorageData(
        POINTS_KEY,
        data
    );
}


// =============================================
// GET ALL BOOKNEST DATA
// =============================================

function getAllBookNestData() {

    return {

        application: "BOOKNEST",

        version: "3.0",

        exportedAt: new Date().toISOString(),

        books: getBooksFromStorage(),

        notes: getNotesFromStorage(),

        goals: getGoalsFromStorage(),

        theme: getSavedTheme(),

        streaks: getStreakStorageData(),

        achievements: getAchievementStorageData(),

        dailyChallenge: getChallengeStorageData(),

        lifetimePoints: getPointsStorageData()

    };

}


// =============================================
// VALIDATE BACKUP DATA
// =============================================

function validateBookNestBackup(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return false;
    }


    if (
        data.application &&
        data.application !== "BOOKNEST"
    ) {
        return false;
    }


    if (
        !Array.isArray(data.books) ||
        !Array.isArray(data.notes)
    ) {
        return false;
    }


    if (
        data.goals !== undefined &&
        (
            !data.goals ||
            typeof data.goals !== "object" ||
            Array.isArray(data.goals)
        )
    ) {
        return false;
    }


    if (
        data.theme !== undefined &&
        data.theme !== "light" &&
        data.theme !== "dark"
    ) {
        return false;
    }


    if (
        data.achievements !== undefined &&
        !Array.isArray(data.achievements)
    ) {
        return false;
    }


    if (
        data.streaks !== undefined &&
        (
            !data.streaks ||
            typeof data.streaks !== "object" ||
            Array.isArray(data.streaks)
        )
    ) {
        return false;
    }


    if (
        data.dailyChallenge !== undefined &&
        data.dailyChallenge !== null &&
        (
            typeof data.dailyChallenge !== "object" ||
            Array.isArray(data.dailyChallenge)
        )
    ) {
        return false;
    }


    if (
        data.lifetimePoints !== undefined &&
        (
            !data.lifetimePoints ||
            typeof data.lifetimePoints !== "object" ||
            Array.isArray(data.lifetimePoints) ||
            !Array.isArray(
                data.lifetimePoints.transactions
            )
        )
    ) {
        return false;
    }


    return true;

}


// =============================================
// RESTORE BOOKNEST DATA
// =============================================

function restoreBookNestData(data) {

    try {

        if (!validateBookNestBackup(data)) {

            console.error(
                "Invalid BOOKNEST backup file."
            );

            return false;
        }


        // Save previous data for rollback

        const previousData = {

            books: localStorage.getItem(STORAGE_KEY),

            notes: localStorage.getItem(NOTES_KEY),

            goals: localStorage.getItem(GOALS_KEY),

            theme: localStorage.getItem(THEME_KEY),

            streaks: localStorage.getItem(STREAK_KEY),

            achievements: localStorage.getItem(
                ACHIEVEMENT_KEY
            ),

            dailyChallenge: localStorage.getItem(
                CHALLENGE_KEY
            ),

            lifetimePoints: localStorage.getItem(
                POINTS_KEY
            )

        };


        // Keep existing values for older backups
        // that do not contain newer feature data.

        const restoreOperations = [

            [
                STORAGE_KEY,
                data.books
            ],

            [
                NOTES_KEY,
                data.notes
            ],

            [
                GOALS_KEY,
                data.goals !== undefined
                    ? data.goals
                    : getGoalsFromStorage()
            ],

            [
                THEME_KEY,
                data.theme !== undefined
                    ? data.theme
                    : getSavedTheme()
            ],

            [
                STREAK_KEY,
                data.streaks !== undefined
                    ? data.streaks
                    : getStreakStorageData()
            ],

            [
                ACHIEVEMENT_KEY,
                data.achievements !== undefined
                    ? data.achievements
                    : getAchievementStorageData()
            ],

            [
                CHALLENGE_KEY,
                data.dailyChallenge !== undefined
                    ? data.dailyChallenge
                    : getChallengeStorageData()
            ],

            [
                POINTS_KEY,
                data.lifetimePoints !== undefined
                    ? data.lifetimePoints
                    : getPointsStorageData()
            ]

        ];


        // Restore all data

        let success = true;


        for (const [key, value] of restoreOperations) {

            try {

                if (key === THEME_KEY) {

                    if (
                        value !== "light" &&
                        value !== "dark"
                    ) {
                        success = false;
                        break;
                    }

                    localStorage.setItem(
                        key,
                        value
                    );

                } else if (
                    key === CHALLENGE_KEY &&
                    value === null
                ) {

                    localStorage.removeItem(key);

                } else {

                    localStorage.setItem(
                        key,
                        JSON.stringify(value)
                    );

                }

            } catch (error) {

                console.error(
                    `Restore failed for ${key}:`,
                    error
                );

                success = false;

                break;
            }

        }


        // Roll back if any operation fails

        if (!success) {

            Object.entries(previousData).forEach(
                ([key, value]) => {

                    try {

                        if (value === null) {

                            localStorage.removeItem(key);

                        } else {

                            localStorage.setItem(
                                key,
                                value
                            );

                        }

                    } catch (rollbackError) {

                        console.error(
                            `Rollback failed for ${key}:`,
                            rollbackError
                        );

                    }

                }
            );

            return false;

        }


        return true;

    } catch (error) {

        console.error(
            "Backup restoration failed:",
            error
        );

        return false;

    }

}


// =============================================
// GLOBAL ACCESS
// =============================================

window.getAllBookNestData =
    getAllBookNestData;

window.restoreBookNestData =
    restoreBookNestData;

window.validateBookNestBackup =
    validateBookNestBackup;

window.getStorageData =
    getStorageData;

window.saveStorageData =
    saveStorageData;


console.log(
    "BOOKNEST Complete Storage System initialized!"
);