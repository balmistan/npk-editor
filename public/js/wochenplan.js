"use strict";

const days = [
    { name: "Sonntag", id: "sonntag-id" },
    { name: "Montag", id: "montag-id" },
    { name: "Dienstag", id: "dienstag-id" },
    { name: "Mittwoch", id: "mittwoch-id" },
    { name: "Donnerstag", id: "donnerstag-id" },
    { name: "Freitag", id: "freitag-id" },
    { name: "Samstag", id: "samstag-id" },
];

const STORAGE_KEY = "wochenplanDatenV1";
const DAY_STORAGE_KEY = "selectedDay";
const MAX_JSON_SIZE = 2 * 1024 * 1024;

let montagtabelle = [];
let dienstagtabelle = [];
let mittwochtabelle = [];
let donnerstagtabelle = [];
let freitagtabelle = [];
let samstagtabelle = [];
let sonntagtabelle = [];
let zielbild = new Map();

const dayTables = [
    ["Montag", "montag-id", "montagtabelle"],
    ["Dienstag", "dienstag-id", "dienstagtabelle"],
    ["Mittwoch", "mittwoch-id", "mittwochtabelle"],
    ["Donnerstag", "donnerstag-id", "donnerstagtabelle"],
    ["Freitag", "freitag-id", "freitagtabelle"],
    ["Samstag", "samstag-id", "samstagtabelle"],
    ["Sonntag", "sonntag-id", "sonntagtabelle"],
];

function isPlainObject(value) {
    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value)
    );
}

function validateData(data) {
    if (!isPlainObject(data)) {
        throw new Error("Die oberste JSON-Ebene muss ein Objekt sein.");
    }

    if (!Array.isArray(data.montagtabelle)) {
        throw new Error(
            'Im JSON fehlt das erforderliche Array "montagtabelle".'
        );
    }

    if (data.zielbild !== undefined && !isPlainObject(data.zielbild)) {
        throw new Error('"zielbild" muss ein JSON-Objekt sein.');
    }

    for (const [, , property] of dayTables) {
        const tables = data[property] ?? [];

        if (!Array.isArray(tables)) {
            throw new Error(`"${property}" muss ein Array sein.`);
        }

        for (const table of tables) {
            if (!Array.isArray(table)) {
                throw new Error(
                    `Eine Tabelle in "${property}" ist kein Array.`
                );
            }

            for (const row of table) {
                if (!Array.isArray(row)) {
                    throw new Error(
                        `Eine Zeile in "${property}" ist kein Array.`
                    );
                }

                if (
                    row.length &&
                    typeof row[0] !== "string" &&
                    typeof row[0] !== "number"
                ) {
                    throw new Error(
                        `Eine Zelle in "${property}" hat ein ungültiges Format.`
                    );
                }
            }
        }
    }

    for (const [code, info] of Object.entries(data.zielbild ?? {})) {
        if (typeof info !== "string" && !isPlainObject(info)) {
            throw new Error(
                `Der Zielbild-Eintrag "${code}" muss eine Zeichenkette oder ein Objekt sein.`
            );
        }
    }

    return data;
}

function renderData(rawData) {
    const data = validateData(rawData);
    montagtabelle = data.montagtabelle;
    dienstagtabelle = data.dienstagtabelle ?? [];
    mittwochtabelle = data.mittwochtabelle ?? [];
    donnerstagtabelle = data.donnerstagtabelle ?? [];
    freitagtabelle = data.freitagtabelle ?? [];
    samstagtabelle = data.samstagtabelle ?? [];
    sonntagtabelle = data.sonntagtabelle ?? [];

    zielbild = new Map(Object.entries(data.zielbild ?? {}));
    for (const [, id] of dayTables) {
        document.getElementById(id).replaceChildren();
    }

    createTable(montagtabelle, "Montag", "montag-id");
    createTable(dienstagtabelle, "Dienstag", "dienstag-id");
    createTable(mittwochtabelle, "Mittwoch", "mittwoch-id");
    createTable(donnerstagtabelle, "Donnerstag", "donnerstag-id");
    createTable(freitagtabelle, "Freitag", "freitag-id");
    createTable(samstagtabelle, "Samstag", "samstag-id");
    createTable(sonntagtabelle, "Sonntag", "sonntag-id");

    document.getElementById("arbeit-ort").textContent = String(
        data["arbeit-ort"] ?? data.bahnhof_ort ?? ""
    );

    document.getElementById("version").textContent = String(
        data.version ?? ""
    );
}


function createTable(dataContent, weekday, weekdayId) {
    if (!Array.isArray(dataContent)) return;

    for (
        let tableIndex = 0;
        tableIndex < dataContent.length;
        tableIndex++
    ) {
        const tableData = dataContent[tableIndex];

        if (
            !Array.isArray(tableData) ||
            !Array.isArray(tableData[0]) ||
            typeof tableData[0][0] !== "string"
        ) {
            throw new Error(`Ungültige Tabelle in ${weekday}.`);
        }

        const shiftLabel = document.createElement("span");

        shiftLabel.textContent = tableData[0][0]
            .substring(tableData[0][0].indexOf(":") + 1)
            .trim();

        const wrapper = document.createElement("div");
        wrapper.className = "table-wrapper";
        wrapper.appendChild(shiftLabel);

        const table = document.createElement("table");
        table.className = "db-plan";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        const shortDay = weekday.slice(0, 2);

        const headers = [
            { text: "Auftrag", colspan: 2 },
            { text: "Zeitfenster" },
            { text: shortDay },
            { text: "Zielbild" },
        ];

        for (const header of headers) {
            const th = document.createElement("th");

            if (header.colspan) {
                th.colSpan = header.colspan;
            }

            const span = document.createElement("span");
            span.textContent = header.text;

            th.appendChild(span);
            headerRow.appendChild(th);
        }

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        table.appendChild(tbody);

        wrapper.appendChild(table);
        document.getElementById(weekdayId).appendChild(wrapper);

        let rowCountDown = 0;

        for (const row of tableData.slice(1)) {
            if (rowCountDown > 0) {
                rowCountDown--;
            }

            const tr = document.createElement("tr");
            let firstCellText = "";
            let combineFirstCell = false;

            row.forEach((cell, index) => {

                if (index === 0) {
                    const firstCell = String(cell ?? "");
                    const hasNoMarker = !firstCell.includes("*");
                    const hasMarkerOne = /\*1$/.test(firstCell);

                    combineFirstCell =
                        hasNoMarker || hasMarkerOne;
                    firstCellText = (
                        combineFirstCell
                            ? firstCell.replace(/\*1$/, "")
                            : firstCell.split("*")[0]
                    ).trim();
                    let normalizedCell = firstCell;

                    if (firstCell !== "" && hasNoMarker) {
                        normalizedCell += "*1";
                    }

                    const [
                        firstText,
                        rowSpanText = "1"
                    ] = normalizedCell.split("*");

                    const rowSpan = Number.parseInt(
                        rowSpanText,
                        10
                    );

                    if (
                        Number.isInteger(rowSpan) &&
                        rowSpan > 1 &&
                        rowSpan <= 100
                    ) {
                        const td0 = document.createElement("td");

                        td0.rowSpan = rowSpan;
                        td0.textContent = firstText.trim();

                        rowCountDown = rowSpan;
                        tr.appendChild(td0);

                    } else if (
                        rowSpanText !== "1" &&
                        rowSpanText !== "" &&
                        !Number.isInteger(rowSpan)
                    ) {
                        throw new Error(
                            `Ungültiger Zeilenabstand in ${weekday}.`
                        );
                    }

                    return;
                }

                const td = document.createElement("td");

                if (index === 1 && rowCountDown === 0) {
                    td.colSpan = 2;
                }

                if (index === 2) {
                    const intervalText = String(cell[0]);
                    const color = String(cell[1]);

                    const allowedColors = [
                        "green",
                        "blue",
                        "orange",
                        "violet",
                        "black",
                    ];

                    const match = intervalText.match(
                        /^([\s\S]*?)([-–])([\s\S]*)$/
                    );

                    if (match) {
                        td.appendChild(
                            document.createTextNode(match[1])
                        );

                        td.appendChild(
                            document.createElement("br")
                        );

                        td.appendChild(
                            document.createTextNode(match[3])
                        );

                    } else {
                        td.textContent = intervalText;
                    }

                    td.style.color = allowedColors.includes(color)
                        ? color
                        : "black";

                    td.style.textAlign = "center";

                } else {
                    let cellText =
                        cell === null || cell === undefined
                            ? ""
                            : typeof cell === "object"
                                ? JSON.stringify(cell)
                                : String(cell);
                    if (index === 1 && combineFirstCell) {
                        cellText = (
                            firstCellText + " " + cellText
                        ).trim();
                    }

                    td.textContent = cellText;

                    if (index === 4) {
                        td.dataset.code = String(cell ?? "");
                        td.style.color = "blue";
                        td.style.textDecoration = "underline";
                        td.style.cursor = "pointer";
                    }
                }

                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        }
    }
}




function showDay(id, name) {
    const validDay = days.find(
        (day) => day.id === id && day.name === name
    );

    if (!validDay) return;

    document
        .querySelectorAll(".wday")
        .forEach((div) => div.classList.remove("show"));

    const target = document.getElementById(validDay.id);

    if (target) {
        target.classList.add("show");
    }

    document.getElementById("menuBtn").textContent =
        `${validDay.name} ▼`;

    try {
        localStorage.setItem(
            DAY_STORAGE_KEY,
            JSON.stringify({
                id: validDay.id,
                name: validDay.name,
            })
        );
    } catch {
        // Local storage may be unavailable; the selected day still works for this session.
    }

    document.getElementById("dayMenu").classList.remove("show");
}

function addModalParagraph(container, text, className) {
    const p = document.createElement("p");

    if (className) {
        p.className = className;
    }

    p.textContent = String(text ?? "");
    container.appendChild(p);
}

function showTargetInfo(code) {
    const info = zielbild.get(code);

    if (!info) return;

    const modalText = document.getElementById("modalText");
    modalText.replaceChildren();

    if (typeof info === "string") {
        addModalParagraph(modalText, `(${code}) ${info}`, "code-title");
    } else {
        addModalParagraph(
            modalText,
            `(${code}) ${info.be1 ?? ""}`,
            "code-title"
        );

        addModalParagraph(
            modalText,
            info.be2 ?? "",
            "beschreibung-title"
        );

        addModalParagraph(modalText, info.be3 ?? "", "");

        addModalParagraph(
            modalText,
            info.be4 ?? "",
            "beschreibung-title"
        );
    }

    document.getElementById("codeModal").style.display = "block";
}

async function importJsonFile(file) {
    if (!file) return;

    if (file.size > MAX_JSON_SIZE) {
        alert(
            "Die JSON-Datei ist zu groß. Erlaubt sind maximal 2 MB."
        );
        return;
    }

    try {
        const text = await file.text();
        const data = JSON.parse(text);

        validateData(data);
        renderData(data);

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );
        } catch {
            // Rendering succeeded; persistence is optional when storage is unavailable.
        }

    } catch (error) {
        console.error("JSON-Import fehlgeschlagen:", error);

        alert(
            "Prüfe, ob es eine gültige Wochenplan-JSON-Datei ist.\n\n" +
            String(error.message ?? "")
        );
    }
}
document
    .getElementById("optionsMenuButton")
    .addEventListener("click", () => {
        const dropdown = document.getElementById("optionsDropdown");

        dropdown.hidden = !dropdown.hidden;

        document
            .getElementById("optionsMenuButton")
            .setAttribute(
                "aria-expanded",
                String(!dropdown.hidden)
            );
    });
document
    .getElementById("openJsonButton")
    .addEventListener("click", () => {
        document.getElementById("optionsDropdown").hidden = true;

        document
            .getElementById("optionsMenuButton")
            .setAttribute("aria-expanded", "false");

        document.getElementById("dateiAuswahl").click();
    });

document
    .getElementById("printButton")
    .addEventListener("click", () => {
        document.getElementById("optionsDropdown").hidden = true;
        document.getElementById("optionsMenuButton").setAttribute("aria-expanded", "false");
        window.print();
    });

document
    .getElementById("editJsonButton")
    .addEventListener("click", () => {
        document.getElementById("optionsDropdown").hidden = true;

        document
            .getElementById("optionsMenuButton")
            .setAttribute("aria-expanded", "false");

        window.location.href = "./?edit=1&from=wochenplan";
    });

document
    .getElementById("clearLocalDataButton")
    .addEventListener("click", async () => {
        document.getElementById("optionsDropdown").hidden = true;

        document
            .getElementById("optionsMenuButton")
            .setAttribute("aria-expanded", "false");

        const confirmed = window.confirm(
            "Möchtest du wirklich alle lokal gespeicherten Wochenplan-Daten und Versionen löschen? Dieser Vorgang kann nicht rückgängig gemacht werden."
        );

        if (!confirmed) return;

        try {
            await new Promise((resolve, reject) => {
                const request = indexedDB.deleteDatabase("AppEditorDB");

                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
                request.onblocked = () => reject(
                    new Error("Die lokale Datenbank wird noch verwendet. Bitte schließe andere App-Editor-Tabs und versuche es erneut.")
                );
            });

            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(DAY_STORAGE_KEY);

            if ("caches" in window) {
                const cacheNames = await caches.keys();
                await Promise.all(
                    cacheNames
                        .filter(name => name.startsWith("wochenplan-shell-"))
                        .map(name => caches.delete(name))
                );
            }

            window.location.href = "./";
        } catch (error) {
            console.error(error);
            alert(
                "Die lokalen Daten konnten nicht vollständig gelöscht werden. " +
                String(error.message ?? "")
            );
        }
    });

document
    .getElementById("dateiAuswahl")
    .addEventListener("change", async (event) => {
        const file = event.target.files?.[0];

        await importJsonFile(file);

        event.target.value = "";
    });
const menuButton = document.getElementById("menuBtn");
const dayMenu = document.getElementById("dayMenu");

menuButton.addEventListener("click", () =>
    dayMenu.classList.toggle("show")
);

dayMenu.querySelectorAll(".day").forEach((item) => {
    item.addEventListener("click", () =>
        showDay(item.dataset.id, item.dataset.day)
    );
});
document.addEventListener("click", (event) => {
    if (
        !dayMenu.contains(event.target) &&
        !menuButton.contains(event.target)
    ) {
        dayMenu.classList.remove("show");
    }

    const options = document.getElementById("optionsDropdown");

    const optionsContainer = document.querySelector(
        ".options-menu-container"
    );

    if (!optionsContainer.contains(event.target)) {
        options.hidden = true;

        document
            .getElementById("optionsMenuButton")
            .setAttribute("aria-expanded", "false");
    }
});
document.addEventListener("click", (event) => {
    const cell = event.target.closest("td[data-code]");

    if (cell) {
        showTargetInfo(cell.dataset.code);
    }
});
document
    .getElementById("closeModal")
    .addEventListener("click", () => {
        document.getElementById("codeModal").style.display = "none";
    });

document
    .getElementById("codeModal")
    .addEventListener("click", (event) => {
        if (event.target.id === "codeModal") {
            document.getElementById("codeModal").style.display = "none";
        }
    });
document.getElementById("lockBtn").addEventListener("click", () => {
    document.body.classList.toggle("locked");

    document
        .getElementById("scroll-area")
        .classList.toggle("locked");
});
window.addEventListener("DOMContentLoaded", () => {
    let savedData = null;

    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            savedData = JSON.parse(saved);
        }

    } catch (error) {
        console.error(
            "Gespeicherte Wochenplan-Daten konnten nicht gelesen werden:",
            error
        );
    }

    if (savedData) {
        try {
            renderData(savedData);

        } catch (error) {
            console.error(
                "Gespeicherte Wochenplan-Daten sind ungültig:",
                error
            );

            alert(
                "Die lokal gespeicherten Wochenplan-Daten sind ungültig. Bitte eine gültige JSON-Datei öffnen."
            );
        }
    }

    let selectedDay = null;

    try {
        const savedDay = localStorage.getItem(DAY_STORAGE_KEY);

        if (savedDay) {
            selectedDay = JSON.parse(savedDay);
        }

    } catch {
        selectedDay = null;
    }

    if (
        selectedDay &&
        days.some(
            (day) =>
                day.id === selectedDay.id &&
                day.name === selectedDay.name
        )
    ) {
        showDay(selectedDay.id, selectedDay.name);

    } else {
        const today = days[new Date().getDay()];

        showDay(today.id, today.name);
    }
});
