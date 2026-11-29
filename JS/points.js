// =============================================
// BOOKNEST — LIFETIME POINTS & REWARDS SYSTEM
// =============================================

const POINTS_STORAGE_KEY = "booknest_lifetime_points";


// =============================================
// DEFAULT POINTS DATA
// =============================================

function getDefaultPointsData() {

    return {
        totalPoints: 0,
        transactions: [],
        unlockedRewards: []
    };
}


// =============================================
// GET POINTS DATA
// =============================================

function getPointsData() {

    try {

        const savedData = localStorage.getItem(
            POINTS_STORAGE_KEY
        );

        if (!savedData) {
            return getDefaultPointsData();
        }

        const parsedData = JSON.parse(savedData);

        return {
            totalPoints: Number(parsedData.totalPoints) || 0,
            transactions: Array.isArray(parsedData.transactions)
                ? parsedData.transactions
                : [],
            unlockedRewards: Array.isArray(parsedData.unlockedRewards)
                ? parsedData.unlockedRewards
                : []
        };

    } catch (error) {

        console.error(
            "Error loading points data:",
            error
        );

        return getDefaultPointsData();
    }
}


// =============================================
// SAVE POINTS DATA
// =============================================

function savePointsData(data) {

    try {

        localStorage.setItem(
            POINTS_STORAGE_KEY,
            JSON.stringify(data)
        );

        return true;

    } catch (error) {

        console.error(
            "Error saving points:",
            error
        );

        return false;
    }
}


// =============================================
// READING LEVELS
// =============================================

function getReadingLevel(points) {

    const levels = [
        {
            name: "Beginner Reader",
            minPoints: 0,
            icon: "🌱"
        },
        {
            name: "Curious Reader",
            minPoints: 100,
            icon: "📖"
        },
        {
            name: "Book Explorer",
            minPoints: 300,
            icon: "🔍"
        },
        {
            name: "Knowledge Seeker",
            minPoints: 600,
            icon: "🎓"
        },
        {
            name: "Book Enthusiast",
            minPoints: 1000,
            icon: "⭐"
        },
        {
            name: "Reading Master",
            minPoints: 2000,
            icon: "🏆"
        },
        {
            name: "Legendary Reader",
            minPoints: 5000,
            icon: "👑"
        }
    ];

    let currentLevel = levels[0];
    let nextLevel = null;

    for (let i = 0; i < levels.length; i++) {

        if (points >= levels[i].minPoints) {

            currentLevel = levels[i];

        } else {

            nextLevel = levels[i];
            break;
        }
    }

    return {
        currentLevel,
        nextLevel
    };
}


// =============================================
// AWARD POINTS
// =============================================

function awardBookNestPoints(
    amount,
    reason = "Reading activity",
    transactionId = null
) {

    const points = Number(amount);

    if (
        !Number.isInteger(points) ||
        points <= 0
    ) {
        return false;
    }

    const data = getPointsData();

    // Prevent duplicate rewards

    if (
        transactionId &&
        data.transactions.some(
            transaction =>
                transaction.id === transactionId
        )
    ) {

        return false;
    }

    const previousLevel = getReadingLevel(
        data.totalPoints
    ).currentLevel.name;

    const transaction = {

        id: transactionId || (
            "POINT_" + Date.now() + "_" +
            Math.random().toString(36).slice(2, 8)
        ),

        amount: points,

        reason,

        date: new Date().toISOString()
    };

    data.totalPoints += points;

    data.transactions.push(transaction);

    if (!savePointsData(data)) {
        return false;
    }

    const newLevel = getReadingLevel(
        data.totalPoints
    ).currentLevel.name;

    if (previousLevel !== newLevel) {

        showToast(
            "🎉 Level Up! You are now " + newLevel
        );

    } else {

        showToast(
            "⭐ +" + points + " points earned!"
        );
    }

    renderPointsWidget();

    return true;
}


// =============================================
// GET TOTAL POINTS
// =============================================

function getTotalPoints() {

    return getPointsData().totalPoints;
}


// =============================================
// GET POINTS HISTORY
// =============================================

function getPointsHistory() {

    const data = getPointsData();

    return [...data.transactions].reverse();
}


// =============================================
// GET NEXT LEVEL PROGRESS
// =============================================

function getLevelProgress() {

    const points = getTotalPoints();

    const levelData = getReadingLevel(points);

    const current = levelData.currentLevel;
    const next = levelData.nextLevel;

    if (!next) {

        return {
            percentage: 100,
            remainingPoints: 0,
            currentLevel: current,
            nextLevel: null
        };
    }

    const progressPoints =
        points - current.minPoints;

    const requiredPoints =
        next.minPoints - current.minPoints;

    const percentage = Math.min(
        100,
        Math.round(
            (progressPoints / requiredPoints) * 100
        )
    );

    return {

        percentage,

        remainingPoints:
            next.minPoints - points,

        currentLevel: current,

        nextLevel: next
    };
}


// =============================================
// RENDER POINTS WIDGET
// =============================================

function renderPointsWidget() {

    const dashboard = document.getElementById(
        "dashboardView"
    );

    if (!dashboard) {
        return;
    }

    let widget = document.getElementById(
        "pointsWidget"
    );

    if (!widget) {

        widget = document.createElement("section");

        widget.id = "pointsWidget";

        widget.className = "points-widget";

        dashboard.appendChild(widget);
    }

    const points = getTotalPoints();

    const progress = getLevelProgress();

    const level = progress.currentLevel;

    const nextLevelText = progress.nextLevel
        ? progress.nextLevel.icon + " " +
          progress.nextLevel.name
        : "Maximum Level Reached";

    widget.innerHTML = `

        <div class="points-widget-header">

            <div>

                <span class="points-label">
                    YOUR READING REWARDS
                </span>

                <h2>
                    ${level.icon}
                    ${level.name}
                </h2>

            </div>

            <div class="points-total">

                <span>⭐</span>

                <strong>
                    ${points.toLocaleString("en-IN")}
                </strong>

                <small>POINTS</small>

            </div>

        </div>


        <div class="points-progress-info">

            <span>
                Level Progress
            </span>

            <span>
                ${progress.percentage}%
            </span>

        </div>


        <div class="points-progress-track">

            <div
                class="points-progress-fill"
                style="width: ${progress.percentage}%"
            ></div>

        </div>


        <div class="points-next-level">

            <span>
                Current: ${level.name}
            </span>

            <span>
                ${progress.nextLevel
                    ? progress.remainingPoints +
                      " points to next level"
                    : "You reached the highest level!"}
            </span>

        </div>


        <div class="points-next-level-name">

            Next Level:
            <strong>${nextLevelText}</strong>

        </div>

    `;
}


// =============================================
// RENDER POINTS HISTORY
// =============================================

function renderPointsHistory(containerId) {

    const container = document.getElementById(
        containerId
    );

    if (!container) {
        return;
    }

    const history = getPointsHistory();

    if (history.length === 0) {

        container.innerHTML = `
            <p class="points-empty">
                No rewards earned yet.
                Start reading to collect points!
            </p>
        `;

        return;
    }

    container.innerHTML = history.map(item => {

        const date = new Date(item.date);

        return `

            <div class="points-history-item">

                <div>

                    <strong>
                        ${escapePointsText(item.reason)}
                    </strong>

                    <small>
                        ${date.toLocaleDateString()}
                    </small>

                </div>

                <span>
                    +${item.amount} ⭐
                </span>

            </div>

        `;

    }).join("");
}


// =============================================
// SAFE TEXT HANDLING
// =============================================

function escapePointsText(value) {

    const element = document.createElement("span");

    element.textContent = String(value);

    return element.innerHTML;
}


// =============================================
// INITIALIZE POINTS SYSTEM
// =============================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        renderPointsWidget();

    }
);


// =============================================
// GLOBAL FUNCTIONS
// =============================================

window.getPointsData = getPointsData;

window.getTotalPoints = getTotalPoints;

window.getPointsHistory = getPointsHistory;

window.getReadingLevel = getReadingLevel;

window.getLevelProgress = getLevelProgress;

window.awardBookNestPoints = awardBookNestPoints;

window.renderPointsWidget = renderPointsWidget;

window.renderPointsHistory = renderPointsHistory;