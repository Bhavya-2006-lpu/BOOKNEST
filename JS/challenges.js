// =============================================
// BOOKNEST — DAILY READING CHALLENGES
// =============================================

(() => {

    "use strict";


    // =============================================
    // STORAGE KEY
    // =============================================

    const CHALLENGE_KEY = "booknest_daily_challenge";


    // =============================================
    // GET TODAY'S DATE
    // =============================================

    function getChallengeDate() {

        const today = new Date();

        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");

    }


    // =============================================
    // DAILY CHALLENGE DEFINITIONS
    // =============================================

    const dailyChallenges = [

        {
            title: "Daily Reader",
            description: "Read at least 10 pages today.",
            target: 10,
            reward: 20
        },

        {
            title: "Reading Explorer",
            description: "Read at least 20 pages today.",
            target: 20,
            reward: 40
        },

        {
            title: "Book Enthusiast",
            description: "Read at least 30 pages today.",
            target: 30,
            reward: 60
        }

    ];


    // =============================================
    // DEFAULT CHALLENGE DATA
    // =============================================

    function getDefaultChallengeData() {

        return {

            date: getChallengeDate(),

            pagesRead: 0,

            completed: false,

            points: 0,

            pointsAwarded: false,

            challengeIndex: Math.floor(
                Math.random() * dailyChallenges.length
            )

        };

    }


    // =============================================
    // SAVE CHALLENGE DATA
    // =============================================

    function saveChallengeData(data) {

        try {

            localStorage.setItem(
                CHALLENGE_KEY,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                "Error saving daily challenge:",
                error
            );

            return false;

        }

    }


    // =============================================
    // GET CHALLENGE DATA
    // =============================================

    function getChallengeData() {

        let data = null;

        try {

            data = JSON.parse(
                localStorage.getItem(CHALLENGE_KEY)
            );

        } catch (error) {

            console.error(
                "Error loading challenge data:",
                error
            );

        }


        // Create a fresh challenge for a new day

        if (
            !data ||
            data.date !== getChallengeDate()
        ) {

            data = getDefaultChallengeData();

            saveChallengeData(data);

        }


        // Validate saved challenge index

        if (
            !Number.isInteger(data.challengeIndex) ||
            data.challengeIndex < 0 ||
            data.challengeIndex >= dailyChallenges.length
        ) {

            data.challengeIndex = 0;

        }


        // Validate saved values

        data.pagesRead = Math.max(
            0,
            Number(data.pagesRead) || 0
        );

        data.points = Math.max(
            0,
            Number(data.points) || 0
        );

        data.completed = Boolean(data.completed);

        data.pointsAwarded = Boolean(
            data.pointsAwarded
        );

        return data;

    }


    // =============================================
    // AWARD LIFETIME POINTS
    // =============================================

    function awardDailyChallengeReward(data) {

        if (
            !data ||
            !data.completed ||
            data.pointsAwarded
        ) {

            return false;

        }


        // Wait until points.js is available

        if (
            typeof window.awardBookNestPoints !== "function"
        ) {

            return false;

        }


        const transactionId =
            "daily-challenge-" + data.date;


        // Check whether reward was already recorded

        if (
            typeof window.getPointsData === "function"
        ) {

            const pointsData = window.getPointsData();

            const transactions =
                Array.isArray(pointsData?.transactions)
                    ? pointsData.transactions
                    : [];

            const alreadyAwarded =
                transactions.some(
                    transaction =>
                        transaction.id === transactionId
                );


            if (alreadyAwarded) {

                data.pointsAwarded = true;

                saveChallengeData(data);

                return true;

            }

        }


        const awarded = window.awardBookNestPoints(

            data.points,

            "Daily Challenge Completed",

            transactionId

        );


        if (awarded) {

            data.pointsAwarded = true;

            saveChallengeData(data);

            return true;

        }


        return false;

    }


    // =============================================
    // UPDATE DAILY READING PROGRESS
    // =============================================

    function updateDailyChallenge(pages) {

        const data = getChallengeData();

        if (data.completed) {

            return data;

        }


        const amount = Number(pages);

        if (
            !Number.isFinite(amount) ||
            amount <= 0
        ) {

            return data;

        }


        data.pagesRead += amount;


        const challenge =
            dailyChallenges[data.challengeIndex];


        // Check challenge completion

        if (
            data.pagesRead >= challenge.target
        ) {

            data.completed = true;

            data.points = challenge.reward;

        }


        // Save progress before awarding points

        if (!saveChallengeData(data)) {

            return data;

        }


        // Award lifetime points after completion

        if (data.completed) {

            awardDailyChallengeReward(data);

        }


        renderDailyChallenge();

        return data;

    }


    // =============================================
    // RENDER DAILY CHALLENGE
    // =============================================

    function renderDailyChallenge() {

        const container = document.getElementById(
            "dailyChallengeContainer"
        );

        if (!container) {

            return;

        }


        const data = getChallengeData();

        const challenge =
            dailyChallenges[data.challengeIndex];


        // Retry reward if points.js loads later

        if (
            data.completed &&
            !data.pointsAwarded
        ) {

            awardDailyChallengeReward(data);

        }


        const percentage = Math.min(

            100,

            Math.round(
                (data.pagesRead / challenge.target) * 100
            )

        );


        container.innerHTML = `

            <div class="daily-challenge-card">

                <div class="challenge-label">
                    TODAY'S CHALLENGE
                </div>


                <h3>
                    🎯 ${challenge.title}
                </h3>


                <p>
                    ${challenge.description}
                </p>


                <div class="challenge-progress">

                    <div
                        class="challenge-progress-fill"
                        style="width:${percentage}%"
                    ></div>

                </div>


                <div class="challenge-stats">

                    <span>
                        ${data.pagesRead}/${challenge.target} pages
                    </span>

                    <span>
                        ⭐ ${challenge.reward} points
                    </span>

                </div>


                <div class="challenge-status">

                    ${
                        data.completed
                        ? "🏆 Challenge Completed!"
                        : `${percentage}% completed`
                    }

                </div>


                ${
                    data.completed
                    ? `
                        <div class="challenge-reward-message">
                            🎉 You earned ${challenge.reward} lifetime points!
                        </div>
                      `
                    : ""
                }

            </div>

        `;

    }


    // =============================================
    // GET TODAY'S CHALLENGE POINTS
    // =============================================

    function getChallengePoints() {

        return getChallengeData().points;

    }


    // =============================================
    // GET CHALLENGE COMPLETION STATUS
    // =============================================

    function isDailyChallengeCompleted() {

        return getChallengeData().completed;

    }


    // =============================================
    // GET CHALLENGE PROGRESS
    // =============================================

    function getDailyChallengeProgress() {

        const data = getChallengeData();

        const challenge =
            dailyChallenges[data.challengeIndex];


        return {

            pagesRead: data.pagesRead,

            target: challenge.target,

            percentage: Math.min(

                100,

                Math.round(
                    (data.pagesRead / challenge.target) * 100
                )

            ),

            completed: data.completed,

            reward: challenge.reward

        };

    }


    // =============================================
    // GLOBAL ACCESS
    // =============================================

    window.getChallengeData = getChallengeData;

    window.updateDailyChallenge = updateDailyChallenge;

    window.renderDailyChallenge = renderDailyChallenge;

    window.getChallengePoints = getChallengePoints;

    window.isDailyChallengeCompleted =
        isDailyChallengeCompleted;

    window.getDailyChallengeProgress =
        getDailyChallengeProgress;


    // =============================================
    // INITIALIZATION
    // =============================================

    console.log(
        "BOOKNEST Daily Challenges initialized!"
    );


    document.addEventListener(
        "DOMContentLoaded",
        function () {

            renderDailyChallenge();

        }
    );


})();