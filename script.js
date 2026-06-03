document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

let journalEntries = [];

function initApp() {
    if (localStorage.getItem("journalEntries")) {
        journalEntries = JSON.parse(localStorage.getItem("journalEntries"));
    }
    
    const navLinks = document.querySelectorAll(".link");
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove("active"));
            document.querySelectorAll(".page").forEach(sec => sec.classList.remove("active"));
            
            link.classList.add("active");
            const targetSection = link.getAttribute("data-target");
            document.getElementById(targetSection).classList.add("active");
            
            if (targetSection === "view") renderEntries();
        });
    });

    const form = document.getElementById("noteform");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const titleInput = document.getElementById("notetitle");
        const contentInput = document.getElementById("notetext");
        let isValid = true;

        if (titleInput.value.trim() === "") {
            document.getElementById("title-error").style.display = "block";
            isValid = false;
        } else {
            document.getElementById("title-error").style.display = "none";
        }

        if (contentInput.value.trim() === "") {
            document.getElementById("content-error").style.display = "block";
            isValid = false;
        } else {
            document.getElementById("content-error").style.display = "none";
        }

        if (isValid) {
            const newEntry = {
                id: Date.now(),
                title: titleInput.value.trim(),
                content: contentInput.value.trim(),
                date: new Date().toLocaleDateString('ar-YE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
            };

            journalEntries.push(newEntry);
            saveToLocalStorage();
            form.reset();
            navigateTo("view");
            renderEntries();
        }
    });

    const themeToggleBtn = document.getElementById("theme");
    if (localStorage.getItem("theme") === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        themeToggleBtn.textContent = "☀️";
    }

    themeToggleBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        if (currentTheme === "dark") {
            document.documentElement.removeAttribute("data-theme");
            localStorage.setItem("theme", "light");
            themeToggleBtn.textContent = "🌙";
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("theme", "dark");
            themeToggleBtn.textContent = "☀️";
        }
    });
}

function navigateTo(sectionId) {
    document.querySelectorAll(".page").forEach(sec => sec.classList.remove("active"));
    document.querySelectorAll(".link").forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("data-target") === sectionId) link.classList.add("active");
    });
    document.getElementById(sectionId).classList.add("active");
    if (sectionId === "view") renderEntries();
}

function saveToLocalStorage() {
    localStorage.setItem("journalEntries", JSON.stringify(journalEntries));
}

function renderEntries() {
    const container = document.getElementById("notebox");
    container.innerHTML = "";

    if (journalEntries.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #888;">لا توجد تدوينات محفوظة حالياً. ابدأ بكتابة تدوينتك الأولى!</p>`;
        return;
    }

    journalEntries.forEach(entry => {
        const card = document.createElement("div");
        card.classList.add("entry-card");
        card.innerHTML = `
            <div>
                <h3>${entry.title}</h3>
                <div class="meta">📅 ${entry.date}</div>
                <p>${entry.content.replace(/\n/g, '<br>')}</p>
            </div>
            <button class="btn-delete" onclick="deleteEntry(${entry.id})">حذف 🗑️</button>
        `;
        container.appendChild(card);
    });
}

function deleteEntry(id) {
    journalEntries = journalEntries.filter(entry => entry.id !== id);
    saveToLocalStorage();
    renderEntries();
}