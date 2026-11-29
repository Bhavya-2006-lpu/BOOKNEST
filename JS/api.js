// =============================================
// BOOKNEST — OPEN LIBRARY API
// =============================================

const OPEN_LIBRARY_URL = "https://openlibrary.org";

const OPEN_LIBRARY_COVERS =
    "https://covers.openlibrary.org/b";


// =============================================
// FETCH JSON DATA
// =============================================

async function fetchJSON(url) {

    try {

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error(
                `API request failed: ${response.status}`
            );

        }

        return await response.json();

    } catch (error) {

        console.error("API Error:", error);

        throw error;

    }
}


// =============================================
// FORMAT AUTHOR INFORMATION
// =============================================

async function getAuthorName(authors = []) {

    if (!Array.isArray(authors) || authors.length === 0) {
        return "Unknown Author";
    }

    const authorNames = await Promise.all(

        authors.map(async author => {

            if (typeof author === "string") {
                return author;
            }

            if (author.name) {
                return author.name;
            }

            if (author.author?.key) {

                try {

                    const authorData = await fetchJSON(
                        `${OPEN_LIBRARY_URL}${author.author.key}.json`
                    );

                    return authorData.name || "Unknown Author";

                } catch {

                    return "Unknown Author";

                }

            }

            if (author.key) {

                try {

                    const authorData = await fetchJSON(
                        `${OPEN_LIBRARY_URL}${author.key}.json`
                    );

                    return authorData.name || "Unknown Author";

                } catch {

                    return "Unknown Author";

                }

            }

            return "Unknown Author";

        })

    );

    return authorNames.join(", ");
}


// =============================================
// GET BOOK DESCRIPTION
// =============================================

async function getBookDescription(workKey, editionData = {}) {

    if (editionData.description) {

        return typeof editionData.description === "string"
            ? editionData.description
            : editionData.description.value || "";

    }

    if (!workKey) {
        return "";
    }

    try {

        const workData = await fetchJSON(
            `${OPEN_LIBRARY_URL}${workKey}.json`
        );

        if (workData.description) {

            return typeof workData.description === "string"
                ? workData.description
                : workData.description.value || "";

        }

        if (Array.isArray(workData.first_sentence)) {

            return workData.first_sentence
                .map(sentence =>
                    typeof sentence === "string"
                        ? sentence
                        : sentence.value
                )
                .join(" ");

        }

        if (typeof workData.first_sentence === "string") {
            return workData.first_sentence;
        }

        return "";

    } catch (error) {

        console.warn("Description unavailable:", error);

        return "";
    }
}


// =============================================
// NORMALIZE BOOK DATA
// =============================================

async function normalizeBookData(data, fallback = {}) {

    const authors = await getAuthorName(
        data.authors || data.author_name || []
    );

    let cover = "";

    if (data.cover_i) {

        cover =
            `${OPEN_LIBRARY_COVERS}/id/${data.cover_i}-L.jpg`;

    } else if (data.covers?.length) {

        cover =
            `${OPEN_LIBRARY_COVERS}/id/${data.covers[0]}-L.jpg`;

    } else if (data.isbn?.length) {

        cover =
            `${OPEN_LIBRARY_COVERS}/isbn/${data.isbn[0]}-L.jpg`;

    }

    const workKey =
        data.key ||
        data.works?.[0]?.key ||
        fallback.workKey ||
        "";

    const description = await getBookDescription(
        workKey,
        data
    );

    const isbn =
        data.isbn?.[0] ||
        fallback.isbn ||
        "";

    return {

        title: data.title || fallback.title || "",

        author:
            authors === "Unknown Author"
                ? fallback.author || authors
                : authors,

        isbn: isbn,

        pages:
            Number(data.number_of_pages) ||
            Number(data.edition?.number_of_pages) ||
            fallback.pages ||
            0,

        genre:
            data.subjects?.[0] ||
            data.subject?.[0] ||
            fallback.genre ||
            "General",

        description:
            description ||
            fallback.description ||
            "",

        cover:
            cover ||
            fallback.cover ||
            "",

        workKey: workKey

    };
}


// =============================================
// SEARCH BOOK USING ISBN
// =============================================

async function searchBookByISBN(isbn) {

    if (!isbn || !isbn.trim()) {
        throw new Error("Please enter an ISBN.");
    }

    const cleanISBN = isbn.replace(/[-\s]/g, "");

    const url =
        `${OPEN_LIBRARY_URL}/api/volumes/brief/isbn/${encodeURIComponent(cleanISBN)}.json`;

    const data = await fetchJSON(url);

    if (!data.records || Object.keys(data.records).length === 0) {
        throw new Error("No book found with this ISBN.");
    }

    const record = Object.values(data.records)[0];

    const bookData = record.data || {};

    return normalizeBookData(bookData, {
        isbn: cleanISBN
    });
}


// =============================================
// FETCH BOOK BY ISBN
// =============================================

async function fetchBookByISBN(isbn) {

    if (!isbn || !isbn.trim()) {
        throw new Error("Please enter an ISBN.");
    }

    const cleanISBN = isbn.replace(/[-\s]/g, "");

    const validISBN =
        /^(?:\d{10}|\d{13})$/.test(cleanISBN);

    if (!validISBN) {
        throw new Error("Enter a valid ISBN-10 or ISBN-13.");
    }

    try {

        const editionData = await fetchJSON(
            `${OPEN_LIBRARY_URL}/isbn/${encodeURIComponent(cleanISBN)}.json`
        );

        const workKey =
            editionData.works?.[0]?.key || "";

        const result = await normalizeBookData(
            editionData,
            {
                isbn: cleanISBN,
                workKey: workKey
            }
        );

        if (result.title && result.author !== "Unknown Author") {
            return result;
        }

        return await searchBookByISBN(cleanISBN);

    } catch (error) {

        console.warn(
            "Edition lookup failed. Trying ISBN search:",
            error
        );

        return await searchBookByISBN(cleanISBN);

    }
}


// =============================================
// SEARCH BOOKS BY TITLE OR AUTHOR
// =============================================

async function searchOpenLibrary(searchTerm) {

    if (!searchTerm || !searchTerm.trim()) {
        return [];
    }

    const url =
        `${OPEN_LIBRARY_URL}/search.json?q=${encodeURIComponent(searchTerm)}&limit=12`;

    const data = await fetchJSON(url);

    const results = data.docs || [];

    return results.map(book => {

        const cover = book.cover_i
            ? `${OPEN_LIBRARY_COVERS}/id/${book.cover_i}-L.jpg`
            : "";

        return {

            title: book.title || "Unknown Title",

            author:
                book.author_name?.join(", ") ||
                "Unknown Author",

            isbn: book.isbn?.[0] || "",

            pages: book.number_of_pages_median || 0,

            genre:
                book.subject?.[0] ||
                "General",

            cover: cover,

            workKey: book.key || ""

        };

    });

}


// =============================================
// CHECK API CONNECTION
// =============================================

async function checkOpenLibraryConnection() {

    try {

        await fetchJSON(
            `${OPEN_LIBRARY_URL}/search.json?q=javascript&limit=1`
        );

        return true;

    } catch (error) {

        return false;

    }
}