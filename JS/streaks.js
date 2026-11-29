// =============================================
// BOOKNEST — ADVANCED READING STREAK SYSTEM
// =============================================

const STREAK_STORAGE_KEY = "booknest_streaks";


// =============================================
// DATE HELPERS
// =============================================

function getTodayDate() {

    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

}


function getYesterdayDate() {

    const yesterday = new Date();

    yesterday.setDate(yesterday.getDate() - 1);

    return [
        yesterday.getFullYear(),
        String(yesterday.getMonth() + 1).padStart(2, "0"),
        String(yesterday.getDate()).padStart(2, "0")
    ].join("-");

}


// =============================================
// DEFAULT STREAK DATA
// =============================================

function getDefaultStreakData() {

    return {

        currentStreak: 0,

        longestStreak: 0,

        totalReadingDays: 0,

        lastReadingDate: null,

        activityDates: []

    };

}


// =============================================
// GET STREAK DATA
// =============================================

function getStreakData() {

    try {

        const savedData = localStorage.getItem(
            STREAK_STORAGE_KEY
        );

        if (!savedData) {

            return getDefaultStreakData();

        }

        const data = JSON.parse(savedData);

        if (!data || typeof data !== "object") {

            return getDefaultStreakData();

        }

        return {

            ...getDefaultStreakData(),

            ...data,

            activityDates: Array.isArray(data.activityDates)
                ? [...new Set(data.activityDates)]
                : []

        };

    }

    catch (error) {

        console.error("Streak loading error:", error);

        return getDefaultStreakData();

    }

}


// =============================================
// SAVE STREAK DATA
// =============================================

function saveStreakData(data) {

    try {

        localStorage.setItem(
            STREAK_STORAGE_KEY,
            JSON.stringify(data)
        );

        return true;

    }

    catch (error) {

        console.error("Streak saving error:", error);

        return false;

    }

}


// =============================================
// RECORD READING ACTIVITY
// =============================================

function recordReadingActivity() {

    const data = getStreakData();

    const today = getTodayDate();

    const yesterday = getYesterdayDate();


    // Prevent duplicate activity on the same day

    if (data.lastReadingDate === today) {

        return data;

    }


    // Continue existing streak

    if (data.lastReadingDate === yesterday) {

        data.currentStreak++;

    }

    else {

        data.currentStreak = 1;

    }


    // Update longest streak

    data.longestStreak = Math.max(

        data.longestStreak,

        data.currentStreak

    );


    // Update total reading days

    data.totalReadingDays++;


    // Update last reading date

    data.lastReadingDate = today;


    // Save activity date

    if (!data.activityDates.includes(today)) {

        data.activityDates.push(today);

    }


    const saved = saveStreakData(data);

    if (!saved) {

        return getStreakData();

    }


    // Refresh dashboard widgets

    renderStreakWidget();

    renderReadingCalendar();


    console.log(

        "Reading streak updated:",

        data.currentStreak

    );


    return data;

}


// =============================================
// GET CURRENT STREAK
// =============================================

function getCurrentStreak() {

    const data = getStreakData();

    const today = getTodayDate();

    const yesterday = getYesterdayDate();


    if (

        data.lastReadingDate !== today &&

        data.lastReadingDate !== yesterday

    ) {

        return 0;

    }


    return data.currentStreak;

}


// =============================================
// GET LONGEST STREAK
// =============================================

function getLongestStreak() {

    return getStreakData().longestStreak;

}


// =============================================
// GET TOTAL READING DAYS
// =============================================

function getTotalReadingDays() {

    return getStreakData().totalReadingDays;

}


// =============================================
// STREAK DASHBOARD WIDGET
// =============================================

function renderStreakWidget() {

    const dashboard = document.getElementById(
        "dashboardView"
    );

    if (!dashboard) return;


    let widget = document.getElementById(
        "streakWidget"
    );


    // Create widget only once

    if (!widget) {

        widget = document.createElement("div");

        widget.id = "streakWidget";

        widget.style.cssText = `

            background: var(--card-bg, #ffffff);

            border: 1px solid var(--border-color, #e8e2ee);

            border-radius: 18px;

            padding: 22px;

            margin: 20px 0;

            display: flex;

            justify-content: space-between;

            align-items: center;

            flex-wrap: wrap;

            gap: 18px;

        `;

        dashboard.prepend(widget);

    }


    // Always fetch fresh data

    widget.innerHTML = `

        <div>

            <div style="font-size:13px; opacity:0.7;">

                YOUR READING JOURNEY

            </div>

            <h2 style="margin:8px 0; font-size:24px;">

                🔥 ${getCurrentStreak()} Day Streak

            </h2>

            <p style="font-size:13px; opacity:0.7;">

                Keep reading every day!

            </p>

        </div>


        <div style="display:flex; gap:25px;">

            <div>

                <strong style="font-size:22px;">

                    ${getLongestStreak()}

                </strong>

                <p style="font-size:12px; opacity:0.7;">

                    Best Streak

                </p>

            </div>


            <div>

                <strong style="font-size:22px;">

                    ${getTotalReadingDays()}

                </strong>

                <p style="font-size:12px; opacity:0.7;">

                    Reading Days

                </p>

            </div>

        </div>

    `;

}


// =============================================
// READING ACTIVITY CALENDAR
// =============================================

function renderReadingCalendar() {

    const container = document.getElementById(
        "readingCalendar"
    );

    if (!container) return;


    let currentMonth = new Date().getMonth();

    let currentYear = new Date().getFullYear();


    function drawCalendar() {

        // Get latest activity data every time

        const data = getStreakData();

        const activityDates = data.activityDates;


        const firstDay = new Date(

            currentYear,

            currentMonth,

            1

        ).getDay();


        const daysInMonth = new Date(

            currentYear,

            currentMonth + 1,

            0

        ).getDate();


        const monthName = new Date(

            currentYear,

            currentMonth

        ).toLocaleString("en-US", {

            month: "long"

        });


        const today = getTodayDate();


        let html = `

            <div class="calendar-header">

                <button id="prevMonth" aria-label="Previous month">

                    ❮

                </button>


                <h3>

                    ${monthName} ${currentYear}

                </h3>


                <button id="nextMonth" aria-label="Next month">

                    ❯

                </button>

            </div>


            <div class="calendar-grid">

        `;


        // Weekday headings

        [

            "Sun",

            "Mon",

            "Tue",

            "Wed",

            "Thu",

            "Fri",

            "Sat"

        ].forEach(day => {

            html += `

                <div class="calendar-day-name">

                    ${day}

                </div>

            `;

        });


        // Empty spaces before first date

        for (let i = 0; i < firstDay; i++) {

            html += `<div class="calendar-empty"></div>`;

        }


        // Calendar dates

        for (let day = 1; day <= daysInMonth; day++) {

            const date = [

                currentYear,

                String(currentMonth + 1).padStart(2, "0"),

                String(day).padStart(2, "0")

            ].join("-");


            const active = activityDates.includes(date);

            const isToday = date === today;


            html += `

                <div

                    class="calendar-date

                    ${active ? "active-reading" : ""}

                    ${isToday ? "calendar-today" : ""}"

                    title="${active ? "Reading completed" : "No reading activity"}"

                >

                    ${day}

                </div>

            `;

        }


        html += `

            </div>


            <div class="calendar-legend">

                <span>

                    <span class="legend-dot active-reading"></span>

                    Reading Day

                </span>


                <span>

                    <span class="legend-dot"></span>

                    No Activity

                </span>

            </div>


            <div class="calendar-summary">

                📚 Total Reading Days:

                <strong>${data.totalReadingDays}</strong>

            </div>

        `;


        container.innerHTML = html;


        // Previous month

        document.getElementById(
            "prevMonth"
        ).onclick = () => {

            currentMonth--;

            if (currentMonth < 0) {

                currentMonth = 11;

                currentYear--;

            }

            drawCalendar();

        };


        // Next month

        document.getElementById(
            "nextMonth"
        ).onclick = () => {

            const nextDate = new Date(

                currentYear,

                currentMonth + 1,

                1

            );


            const currentDate = new Date(

                new Date().getFullYear(),

                new Date().getMonth(),

                1

            );


            if (nextDate > currentDate) {

                return;

            }


            currentMonth++;

            if (currentMonth > 11) {

                currentMonth = 0;

                currentYear++;

            }

            drawCalendar();

        };

    }


    drawCalendar();

}


// =============================================
// GLOBAL ACCESS
// =============================================

window.getStreakData = getStreakData;

window.recordReadingActivity = recordReadingActivity;

window.getCurrentStreak = getCurrentStreak;

window.getLongestStreak = getLongestStreak;

window.getTotalReadingDays = getTotalReadingDays;

window.renderStreakWidget = renderStreakWidget;

window.renderReadingCalendar = renderReadingCalendar;


// =============================================
// INITIALIZE DASHBOARD WIDGETS
// =============================================

document.addEventListener("DOMContentLoaded", () => {

    renderStreakWidget();

    renderReadingCalendar();

});


console.log("BOOKNEST Advanced Streak System initialized!");