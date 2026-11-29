// =============================================
// BOOKNEST — ADVANCED ACHIEVEMENT SYSTEM
// =============================================

(() => {

    "use strict";


    // =============================================
    // STORAGE KEY
    // =============================================

    const ACHIEVEMENT_KEY =
        "booknest_achievements";


    // =============================================
    // ACHIEVEMENT DEFINITIONS
    // =============================================

    const achievements = [

        // READING STREAK ACHIEVEMENTS

        {
            id: "first_day",
            title: "First Steps",
            description: "Complete your first reading day.",
            icon: "🌱",
            requirement: 1,
            type: "totalDays",
            reward: 10
        },

        {
            id: "three_day",
            title: "Getting Consistent",
            description: "Read for 3 consecutive days.",
            icon: "📖",
            requirement: 3,
            type: "streak",
            reward: 20
        },

        {
            id: "seven_day",
            title: "Bookworm",
            description: "Reach a 7-day reading streak.",
            icon: "🐛",
            requirement: 7,
            type: "streak",
            reward: 40
        },

        {
            id: "fourteen_day",
            title: "Reading Champion",
            description: "Reach a 14-day reading streak.",
            icon: "🥇",
            requirement: 14,
            type: "streak",
            reward: 70
        },

        {
            id: "thirty_day",
            title: "Unstoppable Reader",
            description: "Reach a 30-day reading streak.",
            icon: "👑",
            requirement: 30,
            type: "streak",
            reward: 150
        },

        {
            id: "hundred_days",
            title: "Literary Legend",
            description: "Read on 100 different days.",
            icon: "🏆",
            requirement: 100,
            type: "totalDays",
            reward: 200
        },


        // ADDITIONAL READING DAY ACHIEVEMENTS

        {
            id: "fifty_days",
            title: "Dedicated Reader",
            description: "Read on 50 different days.",
            icon: "📚",
            requirement: 50,
            type: "totalDays",
            reward: 100
        },

        {
            id: "two_hundred_days",
            title: "Reading Royalty",
            description: "Read on 200 different days.",
            icon: "💎",
            requirement: 200,
            type: "totalDays",
            reward: 350
        },


        // TOTAL PAGES ACHIEVEMENTS

        {
            id: "pages_100",
            title: "Page Turner",
            description: "Read 100 pages in total.",
            icon: "📄",
            requirement: 100,
            type: "pages",
            reward: 20
        },

        {
            id: "pages_500",
            title: "Page Explorer",
            description: "Read 500 pages in total.",
            icon: "📘",
            requirement: 500,
            type: "pages",
            reward: 50
        },

        {
            id: "pages_1000",
            title: "Thousand Page Club",
            description: "Read 1,000 pages in total.",
            icon: "📙",
            requirement: 1000,
            type: "pages",
            reward: 100
        },

        {
            id: "pages_5000",
            title: "Knowledge Hunter",
            description: "Read 5,000 pages in total.",
            icon: "🧠",
            requirement: 5000,
            type: "pages",
            reward: 250
        },


        // DAILY CHALLENGE ACHIEVEMENTS

        {
            id: "challenge_first",
            title: "Challenge Accepted",
            description: "Complete your first daily challenge.",
            icon: "🎯",
            requirement: 1,
            type: "challenges",
            reward: 30
        },

        {
            id: "challenge_five",
            title: "Challenge Hunter",
            description: "Complete 5 daily challenges.",
            icon: "🔥",
            requirement: 5,
            type: "challenges",
            reward: 75
        },

        {
            id: "challenge_ten",
            title: "Challenge Master",
            description: "Complete 10 daily challenges.",
            icon: "🏅",
            requirement: 10,
            type: "challenges",
            reward: 150
        }

    ];


    // =============================================
    // GET UNLOCKED ACHIEVEMENTS
    // =============================================

    function getUnlockedAchievements() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(ACHIEVEMENT_KEY)
            );

            return Array.isArray(saved) ? saved : [];

        } catch (error) {

            console.error(
                "Error loading achievements:",
                error
            );

            return [];

        }

    }


    // =============================================
    // SAVE UNLOCKED ACHIEVEMENTS
    // =============================================

    function saveUnlockedAchievements(unlocked) {

        try {

            localStorage.setItem(
                ACHIEVEMENT_KEY,
                JSON.stringify(unlocked)
            );

            return true;

        } catch (error) {

            console.error(
                "Error saving achievements:",
                error
            );

            return false;

        }

    }


    // =============================================
    // GET TOTAL PAGES READ
    // =============================================

    function getTotalPagesRead() {

        if (typeof getBooksFromStorage !== "function") {
            return 0;
        }

        try {

            const books = getBooksFromStorage();

            if (!Array.isArray(books)) {
                return 0;
            }

            return books.reduce(
                (total, book) => {

                    return total +
                        Math.max(
                            0,
                            Number(book.pagesRead) || 0
                        );

                },
                0
            );

        } catch (error) {

            console.error(
                "Error calculating pages:",
                error
            );

            return 0;

        }

    }


    // =============================================
    // GET COMPLETED DAILY CHALLENGES
    // =============================================

    function getCompletedChallengeCount() {

        if (typeof window.getPointsData !== "function") {
            return 0;
        }

        try {

            const data = window.getPointsData();

            if (!data || !Array.isArray(data.transactions)) {
                return 0;
            }

            return data.transactions.filter(
                transaction =>
                    transaction.id &&
                    transaction.id.startsWith("daily-challenge-")
            ).length;

        } catch (error) {

            console.error(
                "Error calculating completed challenges:",
                error
            );

            return 0;

        }

    }


    // =============================================
    // GET ACHIEVEMENT PROGRESS
    // =============================================

    function getAchievementProgress(achievement) {

        let progress = 0;

        switch (achievement.type) {

            case "streak": {

                if (typeof getStreakData === "function") {

                    const data = getStreakData();

                    progress = Number(data.longestStreak) || 0;

                }

                break;
            }


            case "totalDays": {

                if (typeof getStreakData === "function") {

                    const data = getStreakData();

                    progress = Number(data.totalReadingDays) || 0;

                }

                break;
            }


            case "pages": {

                progress = getTotalPagesRead();

                break;
            }


            case "challenges": {

                progress = getCompletedChallengeCount();

                break;
            }

        }

        return Math.min(
            progress,
            achievement.requirement
        );

    }


    // =============================================
    // AWARD ACHIEVEMENT REWARD
    // =============================================

    function awardAchievementReward(achievement) {

        if (
            typeof window.awardBookNestPoints !== "function"
        ) {
            return false;
        }

        return window.awardBookNestPoints(

            achievement.reward,

            "Achievement: " + achievement.title,

            "achievement-" + achievement.id

        );

    }


    // =============================================
    // CHECK ACHIEVEMENTS
    // =============================================

    function checkAchievements() {

        const unlocked = getUnlockedAchievements();

        const newlyUnlocked = [];

        achievements.forEach(achievement => {

            if (unlocked.includes(achievement.id)) {
                return;
            }

            const progress = getAchievementProgress(
                achievement
            );

            if (
                progress >= achievement.requirement
            ) {

                unlocked.push(achievement.id);

                newlyUnlocked.push(achievement);

            }

        });


        if (newlyUnlocked.length === 0) {
            return [];
        }


        // SAVE BEFORE REWARDING

        const saved = saveUnlockedAchievements(unlocked);

        if (!saved) {
            return [];
        }


        // AWARD POINTS AND NOTIFY

        newlyUnlocked.forEach(achievement => {

            const awarded = awardAchievementReward(
                achievement
            );

            if (!awarded) {

                console.warn(
                    "Achievement reward pending:",
                    achievement.id
                );

            }

            const message =
                achievement.icon +
                " Achievement Unlocked: " +
                achievement.title;

            if (typeof showToast === "function") {

                showToast(message);

            } else {

                console.log(message);

            }

        });


        renderAchievements();

        return newlyUnlocked;

    }


    // =============================================
    // RENDER ACHIEVEMENTS
    // =============================================

    function renderAchievements() {

        const container = document.getElementById(
            "achievementContainer"
        );

        if (!container) {
            return;
        }


        const unlocked = getUnlockedAchievements();


        container.innerHTML = `

            <div class="achievement-summary">

                <strong>
                    🏆 ${unlocked.length} / ${achievements.length}
                </strong>

                <span>
                    Achievements Unlocked
                </span>

            </div>

            <div class="achievement-grid"></div>

        `;


        const grid = container.querySelector(
            ".achievement-grid"
        );


        achievements.forEach(achievement => {

            const isUnlocked = unlocked.includes(
                achievement.id
            );

            const progress = getAchievementProgress(
                achievement
            );

            const percentage = Math.round(
                (progress / achievement.requirement) * 100
            );


            const card = document.createElement("div");

            card.className = isUnlocked
                ? "achievement-card unlocked"
                : "achievement-card locked";


            const icon = document.createElement("div");

            icon.className = "achievement-icon";

            icon.textContent = isUnlocked
                ? achievement.icon
                : "🔒";


            const title = document.createElement("h3");

            title.textContent = achievement.title;


            const description = document.createElement("p");

            description.textContent = achievement.description;


            const status = document.createElement("span");

            status.className = "achievement-status";

            status.textContent = isUnlocked
                ? "Unlocked ✓"
                : "Locked";


            const progressText = document.createElement("div");

            progressText.className = "achievement-progress-text";

            progressText.textContent = isUnlocked
                ? "Completed"
                : `${progress} / ${achievement.requirement}`;


            const progressTrack = document.createElement("div");

            progressTrack.className = "achievement-progress-track";


            const progressFill = document.createElement("div");

            progressFill.className = "achievement-progress-fill";

            progressFill.style.width =
                `${isUnlocked ? 100 : percentage}%`;


            progressTrack.appendChild(progressFill);


            const reward = document.createElement("div");

            reward.className = "achievement-reward";

            reward.textContent =
                `⭐ ${achievement.reward} Points`;


            card.appendChild(icon);

            card.appendChild(title);

            card.appendChild(description);

            card.appendChild(status);

            card.appendChild(progressText);

            card.appendChild(progressTrack);

            card.appendChild(reward);


            grid.appendChild(card);

        });

    }


    // =============================================
    // GET ACHIEVEMENT STATISTICS
    // =============================================

    function getAchievementStatistics() {

        const unlocked = getUnlockedAchievements();

        const total = achievements.length;

        const completed = unlocked.length;

        return {

            total,

            completed,

            remaining: total - completed,

            percentage: Math.round(
                (completed / total) * 100
            )

        };

    }


    // =============================================
    // GLOBAL ACCESS
    // =============================================

    window.checkAchievements = checkAchievements;

    window.renderAchievements = renderAchievements;

    window.getUnlockedAchievements =
        getUnlockedAchievements;

    window.getAchievementProgress =
        getAchievementProgress;

    window.getTotalPagesRead =
        getTotalPagesRead;

    window.getCompletedChallengeCount =
        getCompletedChallengeCount;

    window.getAchievementStatistics =
        getAchievementStatistics;


    // =============================================
    // INITIALIZATION
    // =============================================

    console.log(
        "BOOKNEST Advanced Achievements initialized!"
    );


    document.addEventListener(
        "DOMContentLoaded",
        function () {

            renderAchievements();

        }
    );

})();