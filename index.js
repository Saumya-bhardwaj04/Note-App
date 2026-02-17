let data = JSON.parse(localStorage.getItem("notes")) || [];

const THEME_KEY = "noteAppTheme";
const THEMES = {
    caramel: {
        bgSrgb: "#4a2b1e",
        bgOklch: "oklch(32% 0.075 36.259)",
        surface: "#1b1611",
        accent: "#d2a46f",
        accent2: "#b87a3a",
        danger: "#e07a5f"
    },
    moss: {
        bgSrgb: "#182317",
        bgOklch: "oklch(28% 0.05 140)",
        surface: "#0f1410",
        accent: "#a3b18a",
        accent2: "#588157",
        danger: "#e07a5f"
    },
    wine: {
        bgSrgb: "#2b1217",
        bgOklch: "oklch(27% 0.08 20)",
        surface: "#171012",
        accent: "#e07a5f",
        accent2: "#9a031e",
        danger: "#fb7185"
    },
    slate: {
        bgSrgb: "#121722",
        bgOklch: "oklch(27% 0.03 255)",
        surface: "#111318",
        accent: "#94a3b8",
        accent2: "#334155",
        danger: "#e07a5f"
    }
};

function applyTheme(themeName) {
    const theme = THEMES[themeName];
    if (!theme) return;

    const root = document.documentElement;
    root.style.setProperty("--bg-srgb", theme.bgSrgb);
    root.style.setProperty("--bg-oklch", theme.bgOklch);
    root.style.setProperty("--surface", theme.surface);
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--accent-2", theme.accent2);
    root.style.setProperty("--danger", theme.danger);
    localStorage.setItem(THEME_KEY, themeName);

    document.querySelectorAll(".theme__swatch").forEach((btn) => {
        const isActive = btn.getAttribute("data-theme") === themeName;
        btn.setAttribute("aria-pressed", String(isActive));
    });
}

function initThemePicker() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && THEMES[saved]) applyTheme(saved);
    else applyTheme("caramel");

    document.querySelectorAll(".theme__swatch").forEach((btn) => {
        btn.addEventListener("click", () => {
            const themeName = btn.getAttribute("data-theme");
            applyTheme(themeName);
        });
    });
}

function displayNote() {
    document.getElementById("allNote").innerHTML = "";
    data.forEach((singleNote) => {
        addNote(singleNote);
    });
}

displayNote();

initThemePicker();

document.getElementById("btn").addEventListener("click", () => {
    let newNote = {
        id: Date.now(), // unique id
        val: "",
        date: new Date().toLocaleString()
    };
    data.push(newNote);
    localStorage.setItem("notes", JSON.stringify(data));
    displayNote();
});

function addNote(note) {
    let divEle = document.createElement("div");
    divEle.setAttribute("class", "singleNote");

    const rawDateTime = String(note.date || "");
    const dateParts = rawDateTime.split(", ");
    const datePart = dateParts[0] || rawDateTime;
    const timePart = dateParts.length > 1 ? dateParts.slice(1).join(", ") : "";

    divEle.innerHTML = `
    <div class="noteHeader">
        <div class="noteMeta">
            <span class="index">#${data.indexOf(note) + 1}</span>
            <div class="dateTime">
                <span class="date">${datePart}</span>
                ${timePart ? `<span class="time">${timePart}</span>` : ``}
            </div>
        </div>
        <div class="noteActions">
            <button class="editBtn" type="button" aria-label="Edit or save note">
                <span class="editLabel ${note.val ? "" : "hidden"}">Edit</span>
                <span class="saveLabel ${note.val ? "hidden" : ""}">Save</span>
            </button>
            <button class="removeBtn" type="button" aria-label="Remove note">Remove</button>
        </div>
    </div>
    <div class="noteBody">
        <div class="note notePreview ${note.val ? "" : "hidden"}"></div>
        <textarea class="note noteEditor ${note.val ? "hidden" : ""}" placeholder="Write something..."></textarea>
    </div>
    `;

    let editBtn = divEle.querySelector(".editBtn");
    let txtA = divEle.querySelector(".noteEditor");
    let div = divEle.querySelector(".notePreview");
    let removeBtn = divEle.querySelector(".removeBtn");
    let editLabel = divEle.querySelector(".editLabel");
    let saveLabel = divEle.querySelector(".saveLabel");

    txtA.value = note.val || "";
    div.innerHTML = marked(note.val || "");

    // Edit / Save toggle
    editBtn.addEventListener("click", () => {
        if (txtA.classList.contains("hidden")) {
            // switch to edit mode
            txtA.classList.remove("hidden");
            div.classList.add("hidden");
            saveLabel.classList.remove("hidden");
            editLabel.classList.add("hidden");
        } else {
            // save changes
            div.innerHTML = marked(txtA.value);
            txtA.classList.add("hidden");
            div.classList.remove("hidden");
            saveLabel.classList.add("hidden");
            editLabel.classList.remove("hidden");

            // update only this note by id
            let idx = data.findIndex((n) => n.id === note.id);
            data[idx].val = txtA.value;
            localStorage.setItem("notes", JSON.stringify(data));
        }
    });

    // Remove
    removeBtn.addEventListener("click", () => {
        data = data.filter((n) => n.id !== note.id); // remove only this note
        localStorage.setItem("notes", JSON.stringify(data));
        displayNote(); // re-render
    });

    // Live typing updates
    txtA.addEventListener("input", () => {
        let idx = data.findIndex((n) => n.id === note.id);
        data[idx].val = txtA.value;
        localStorage.setItem("notes", JSON.stringify(data));
    });

    document.getElementById("allNote").append(divEle);
}
