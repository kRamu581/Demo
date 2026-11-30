const student = {
    name: "Manthan Kumar",
    email: "manthan@university.edu",
    program: "Computer Science",
    level: "400 Level"
};

const events = [
    {
        id: "machine-learning",
        title: "Machine Learning Workshop",
        category: "workshops",
        categoryLabel: "Workshop",
        date: "Dec 03, 2026 · 10:00 AM",
        description: "Explore practical model-building techniques with the computing faculty.",
        location: "Auditorium C",
        image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=720&h=420&q=85"
    },
    {
        id: "cybersecurity",
        title: "Cybersecurity Workshop",
        category: "workshops",
        categoryLabel: "Workshop",
        date: "Dec 05, 2026 · 1:00 PM",
        description: "Learn the fundamentals of digital safety and ethical security testing.",
        location: "Room 501",
        image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=720&h=420&q=85"
    },
    {
        id: "environment",
        title: "Environmental Awareness Event",
        category: "workshops",
        categoryLabel: "Community workshop",
        date: "Dec 08, 2026 · 9:30 AM",
        description: "Join students for a hands-on campus sustainability and green spaces day.",
        location: "Central Garden",
        image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=720&h=420&q=85"
    },
    {
        id: "ethical-ai",
        title: "Designing Ethical AI",
        category: "webinars",
        categoryLabel: "Webinar",
        date: "Dec 11, 2026 · 2:00 PM",
        description: "A faculty-led online discussion on responsible AI and inclusive design.",
        location: "Online · Student Meet",
        image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=720&h=420&q=85"
    },
    {
        id: "culture-day",
        title: "International Students Culture Day",
        category: "cultural",
        categoryLabel: "Cultural",
        date: "Dec 15, 2026 · 11:00 AM",
        description: "Celebrate the traditions, music, and food that make our campus unique.",
        location: "Student Centre",
        image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=720&h=420&q=85"
    }
];

const courses = [
    { code: "CSE301", name: "Compiler Design", progress: 15, total: 20, assignments: "35/50", assignmentPercent: 70, assessment: "42/50", assessmentPercent: 84, status: "In Progress" },
    { code: "CSE302", name: "Computer Networks", progress: 20, total: 20, assignments: "35/50", assignmentPercent: 70, assessment: "42/50", assessmentPercent: 84, status: "In Progress" },
    { code: "CSE303", name: "Artificial Intelligence", progress: 23, total: 20, assignments: "40/50", assignmentPercent: 80, assessment: "34/50", assessmentPercent: 68, status: "In Progress" },
    { code: "CSE304", name: "Operating Systems", progress: 18, total: 20, assignments: "30/50", assignmentPercent: 60, assessment: "44/50", assessmentPercent: 88, status: "Completed" }
];

const scheduleItems = [
    { subject: "Symbol Tables", time: "9:00 AM – 11:00 AM", course: "Compiler Design", icon: "laptop-minimal" },
    { subject: "Congestion Control", time: "12:00 PM – 1:00 PM", course: "Computer Networks", icon: "network" },
    { subject: "Reasoning", time: "2:00 PM – 3:00 PM", course: "Artificial Intelligence", icon: "layers-2" }
];

const quizzes = [
    { title: "Unit 1 Quiz", time: "10:00 AM – 10:30 AM", course: "Artificial Intelligence", date: "Today · Room 204" },
    { title: "Deadlock Quiz", time: "12:00 PM – 12:45 PM", course: "Operating Systems", date: "Thu, Dec 03 · Lab 2" }
];

const savedEvents = new Set(JSON.parse(localStorage.getItem("campus-connect-saved") || "[]"));
const center = document.getElementById("center-content");
const shell = document.getElementById("app-shell");
const sidebar = document.getElementById("sidebar");
const scrim = document.getElementById("drawer-scrim");
const dialog = document.getElementById("demo-dialog");
let currentView = "dashboard";
let calendarDate = new Date();
calendarDate.setDate(1);
let toastTimeout;

const icon = name => `<i data-lucide="${name}"></i>`;
const esc = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const pageIntro = (title, description, action = "") => `
    <div class="page-intro"><div><h2>${title}</h2><p>${description}</p></div>${action}</div>`;
const panelTitle = (title, action = "") => `
    <div class="panel-heading"><h2>${title}</h2><div class="heading-side">${action}</div></div>`;

function eventCard(item, saved = savedEvents.has(item.id)) {
    return `<article class="event-card searchable-item" data-event-id="${item.id}" data-category="${item.category}" data-search="${esc(`${item.title} ${item.description} ${item.categoryLabel} ${item.location}`)}">
        <div class="event-image-wrap">
            <img class="event-image" src="${item.image}" alt="" loading="lazy">
            <span class="event-category">${item.categoryLabel}</span>
        </div>
        <div class="event-info">
            <div class="event-date">${icon("calendar-days")}<time>${item.date}</time></div>
            <h3>${item.title}</h3>
            <p>${item.description}</p>
            <span class="event-location">${icon("map-pin")} ${item.location}</span>
            <button class="save-event ${saved ? "is-saved" : ""}" data-action="save-event" aria-label="${saved ? "Remove saved event" : "Save event"}" title="${saved ? "Remove saved event" : "Save event"}">${icon(saved ? "bookmark-check" : "bookmark")}</button>
        </div>
    </article>`;
}

function courseRows() {
    return courses.map(course => `<tr class="searchable-item" data-search="${esc(`${course.name} ${course.code}`)}">
        <td><strong>${course.name}</strong><span class="course-code">${course.code}</span></td>
        <td class="course-progress-cell">${course.progress}/${course.total} (${Math.round(course.progress / course.total * 100)}%)<div class="tiny-progress"><span style="width:${Math.min(course.progress / course.total * 100, 100)}%"></span></div></td>
        <td>${course.assignments} (${course.assignmentPercent}%)<div class="tiny-progress"><span style="width:${course.assignmentPercent}%"></span></div></td>
        <td>${course.assessment} (${course.assessmentPercent}%)<div class="tiny-progress"><span style="width:${course.assessmentPercent}%"></span></div></td>
        <td><span class="course-status ${course.status === "Completed" ? "complete" : ""}">${course.status}</span></td>
    </tr>`).join("");
}

function courseTable() {
    return `<div class="table-wrap"><table class="course-table">
        <thead><tr><th>Course</th><th>Course progress</th><th>Assignments</th><th>Assessment</th><th>Status</th></tr></thead>
        <tbody>${courseRows()}</tbody>
    </table></div>`;
}

function overviewMetrics() {
    return `<div class="progress-overview">
        <div class="progress-card">
            <div class="progress-card-top"><span class="metric-icon">${icon("graduation-cap")}</span><strong class="metric-number">78/120 <small>(65%)</small></strong></div>
            <span class="progress-label">Overall credits earned</span><div class="progress-track" role="progressbar" aria-label="Overall credits earned" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:65%"></div></div>
        </div>
        <div class="progress-card">
            <div class="progress-card-top"><span class="metric-icon">${icon("book-open")}</span><strong class="metric-number">140/200 <small>(70%)</small></strong></div>
            <span class="progress-label">Completed courses</span><div class="progress-track" role="progressbar" aria-label="Completed courses" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:70%"></div></div>
        </div>
        <div class="progress-card">
            <div class="progress-card-top"><span class="metric-icon">${icon("chart-no-axes-column-increasing")}</span><strong class="metric-number">168/200 <small>(84%)</small></strong></div>
            <span class="progress-label">Academic progress</span><div class="progress-track" role="progressbar" aria-label="Academic progress" aria-valuenow="84" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:84%"></div></div>
        </div>
    </div>`;
}

function dashboardContent() {
    return `
        <section class="panel events-panel" aria-labelledby="events-title">
            <div class="panel-heading">
                <h2 id="events-title">Upcoming Events</h2>
                <div class="event-filters" role="tablist" aria-label="Filter events">
                    <button class="filter-tab active" role="tab" aria-selected="true" data-event-filter="workshops">Workshops</button>
                    <button class="filter-tab" role="tab" aria-selected="false" data-event-filter="webinars">Webinars</button>
                    <button class="filter-tab" role="tab" aria-selected="false" data-event-filter="cultural">Cultural</button>
                </div>
            </div>
            <div class="event-grid" id="event-grid">${events.map(item => eventCard(item)).join("")}</div>
        </section>
        <section class="panel course-panel" aria-labelledby="course-title">
            ${panelTitle("Course Information", `<button class="course-menu" data-action="course-options" aria-label="Course information options">${icon("more-vertical")}</button>`)}
            ${overviewMetrics()}
            ${courseTable()}
        </section>`;
}

function announcementsContent() {
    return `${pageIntro("Announcements", "Updates, events, and opportunities from your campus community.")}
        <section class="panel events-panel">
            <div class="panel-heading"><h2>Campus events</h2>
                <div class="event-filters" role="tablist" aria-label="Filter events">
                    <button class="filter-tab active" role="tab" aria-selected="true" data-event-filter="all">All events</button>
                    <button class="filter-tab" role="tab" aria-selected="false" data-event-filter="workshops">Workshops</button>
                    <button class="filter-tab" role="tab" aria-selected="false" data-event-filter="webinars">Webinars</button>
                    <button class="filter-tab" role="tab" aria-selected="false" data-event-filter="cultural">Cultural</button>
                </div>
            </div>
            <div class="event-grid" id="event-grid">${events.map(item => eventCard(item)).join("")}</div>
        </section>
        <section class="panel">
            ${panelTitle("Academic notices")}
            <div class="notice-list">
                <article class="notice-row searchable-item" data-search="course registration add drop deadline">
                    <span class="notice-icon">${icon("book-open-check")}</span><div><strong>Course add / drop window closes this week</strong><p>Make any final timetable adjustments before Thursday at 5:00 PM.</p></div><time>Nov 28</time>
                </article>
                <article class="notice-row searchable-item" data-search="faculty seminar research showcase">
                    <span class="notice-icon">${icon("presentation")}</span><div><strong>Faculty research showcase: save the date</strong><p>Students are invited to meet researchers and explore current projects.</p></div><time>Nov 26</time>
                </article>
                <article class="notice-row searchable-item" data-search="exam timetable december assessment">
                    <span class="notice-icon">${icon("clipboard-list")}</span><div><strong>December assessment timetable is available</strong><p>Review your exam locations and arrive at least 15 minutes early.</p></div><time>Nov 24</time>
                </article>
            </div>
        </section>`;
}

function coursesContent() {
    return `${pageIntro("My Courses", "Your registered courses and progress for the 2026/2027 academic session.", `<span class="status-pill">Rain semester</span>`)}
        <section class="panel course-panel">
            ${panelTitle("Course Information", `<button class="plain-link" data-action="course-options">Course guide ${icon("arrow-up-right")}</button>`)}
            ${overviewMetrics()}
            ${courseTable()}
        </section>
        <section class="panel">
            ${panelTitle("Learning resources", `<button class="plain-link" data-action="course-materials">Browse materials ${icon("arrow-right")}</button>`)}
            <p class="widget-description">Course notes, assignments, and lecture materials are organized by unit in your learning space.</p>
        </section>`;
}

function examsContent() {
    const examRows = [
        ["CSE301", "Compiler Design", "Dec 10, 2026", "9:00 AM", "Engineering Hall A"],
        ["CSE302", "Computer Networks", "Dec 12, 2026", "1:00 PM", "Lecture Theatre 2"],
        ["CSE303", "Artificial Intelligence", "Dec 15, 2026", "10:00 AM", "Engineering Hall B"],
        ["CSE304", "Operating Systems", "Dec 17, 2026", "2:00 PM", "Lecture Theatre 1"]
    ];
    return `${pageIntro("Exams & Results", "Assessment dates and results for your current semester.")}
        <section class="panel">
            ${panelTitle("Upcoming examinations", `<span class="status-pill">December 2026</span>`)}
            <div class="table-wrap"><table class="simple-table"><thead><tr><th>Course</th><th>Date</th><th>Time</th><th>Location</th><th>Status</th></tr></thead><tbody>
                ${examRows.map(row => `<tr class="searchable-item" data-search="${esc(row.join(" "))}"><td><strong>${row[1]}</strong><span class="course-code">${row[0]}</span></td><td>${row[2]}</td><td>${row[3]}</td><td>${row[4]}</td><td><span class="status-pill">Scheduled</span></td></tr>`).join("")}
            </tbody></table></div>
        </section>
        <section class="panel">
            ${panelTitle("Latest results")}
            <div class="result-summary"><span><strong>3.82</strong> Cumulative GPA</span><span><strong>Good standing</strong> Academic status</span><span><strong>78 / 120</strong> Credits earned</span></div>
            <button class="button button-green" data-action="result-summary">${icon("download")} View result summary</button>
        </section>`;
}

function attendanceContent() {
    const rows = [
        ["Compiler Design", "20 / 22", "91%", "On track"],
        ["Computer Networks", "18 / 20", "90%", "On track"],
        ["Artificial Intelligence", "23 / 25", "92%", "On track"],
        ["Operating Systems", "18 / 20", "90%", "On track"]
    ];
    return `${pageIntro("Attendance", "Your lecture attendance across registered courses.", `<span class="status-pill">Overall · 91%</span>`)}
        <section class="panel">
            ${panelTitle("Attendance by course")}
            <div class="table-wrap"><table class="simple-table"><thead><tr><th>Course</th><th>Classes attended</th><th>Attendance</th><th>Standing</th></tr></thead><tbody>
                ${rows.map(row => `<tr class="searchable-item" data-search="${esc(row.join(" "))}"><td><strong>${row[0]}</strong></td><td>${row[1]}</td><td><strong>${row[2]}</strong></td><td><span class="status-pill">${row[3]}</span></td></tr>`).join("")}
            </tbody></table></div>
        </section>
        <section class="panel attendance-note"><span class="metric-icon">${icon("info")}</span><p>Attendance is updated by your instructors. Contact your faculty office if a class record needs review.</p></section>`;
}

function paymentsContent() {
    const rows = [
        ["School fees · 2026/2027", "₦185,000", "Nov 14, 2026", "Paid"],
        ["Course registration", "₦12,500", "Nov 14, 2026", "Paid"],
        ["Faculty technology levy", "₦5,000", "Due Dec 04, 2026", "Pending"],
        ["Departmental dues", "₦3,500", "Due Dec 04, 2026", "Pending"]
    ];
    return `${pageIntro("Payments", "View your student account charges and payment records.")}
        <section class="panel">
            ${panelTitle("Current semester fees", `<span class="status-pill">2026/2027</span>`)}
            <div class="table-wrap"><table class="simple-table"><thead><tr><th>Fee description</th><th>Amount</th><th>Due / paid</th><th>Status</th><th></th></tr></thead><tbody>
                ${rows.map(row => `<tr class="searchable-item" data-search="${esc(row.join(" "))}"><td><strong>${row[0]}</strong></td><td><strong>${row[1]}</strong></td><td>${row[2]}</td><td><span class="status-pill ${row[3] === "Pending" ? "pending-pill" : ""}">${row[3]}</span></td><td>${row[3] === "Pending" ? `<button class="plain-link" data-action="demo-payment">Pay now</button>` : "—"}</td></tr>`).join("")}
            </tbody></table></div>
            <div class="payment-total"><span>Outstanding balance<strong>₦8,500</strong></span><button class="button button-green" data-action="demo-payment">${icon("lock-keyhole")} Make a demo payment</button></div>
        </section>
        <section class="panel">
            ${panelTitle("Payment note")}
            <p class="widget-description">This prototype does not process payments or collect financial details. Payment actions show a safe demonstration notice.</p>
        </section>`;
}

function savedContent() {
    const saved = events.filter(item => savedEvents.has(item.id));
    return `${pageIntro("Saved", "Events and academic updates you’ve bookmarked.")}
        ${saved.length ? `<section class="panel events-panel">${panelTitle("Saved events")}<div class="event-grid">${saved.map(item => eventCard(item, true)).join("")}</div></section>` :
        `<section class="panel saved-empty"><span>${icon("bookmark")}</span><h3>No saved events yet</h3><p>Bookmark an event from your dashboard to keep it handy here.</p><button class="button button-green" data-view="dashboard">Explore events</button></section>`}`;
}

function settingsContent() {
    return `${pageIntro("Settings", "Manage your student profile and dashboard preferences.")}
        <section class="panel">
            ${panelTitle("Student profile")}
            <div class="settings-form">
                <div class="form-field"><label for="student-name">Full name</label><input id="student-name" value="${esc(student.name)}"></div>
                <div class="form-field"><label for="student-email">University email</label><input id="student-email" type="email" value="${esc(student.email)}"></div>
                <div class="form-field"><label for="student-program">Program</label><input id="student-program" value="${esc(student.program)}"></div>
                <div class="form-field"><label for="student-level">Academic level</label><input id="student-level" value="${esc(student.level)}"></div>
            </div>
            <div class="settings-actions"><button class="button button-green" data-action="save-settings">${icon("save")} Save changes</button></div>
        </section>
        <section class="panel">
            ${panelTitle("Notification preferences")}
            <div class="settings-toggle"><span><strong>Course and exam reminders</strong><small>Get important academic dates in your notifications.</small></span><label class="switch"><input type="checkbox" checked aria-label="Course and exam reminders"><i></i></label></div>
            <div class="settings-toggle"><span><strong>Campus announcements</strong><small>Hear about events and opportunities around campus.</small></span><label class="switch"><input type="checkbox" checked aria-label="Campus announcements"><i></i></label></div>
        </section>`;
}

const views = {
    dashboard: { title: "Dashboard", render: dashboardContent },
    announcements: { title: "Announcements", render: announcementsContent },
    courses: { title: "Courses", render: coursesContent },
    exams: { title: "Exams & Results", render: examsContent },
    attendance: { title: "Attendance", render: attendanceContent },
    payments: { title: "Payments", render: paymentsContent },
    saved: { title: "Saved", render: savedContent },
    settings: { title: "Settings", render: settingsContent }
};

function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
}

function navigate(view) {
    if (!views[view]) return;
    currentView = view;
    center.innerHTML = views[view].render();
    document.getElementById("page-title").textContent = views[view].title;
    document.querySelectorAll(".nav-item[data-view]").forEach(item => {
        const active = item.dataset.view === view;
        item.classList.toggle("active", active);
        if (active) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
    });
    document.getElementById("site-search").value = "";
    closeMenus();
    closeDrawer();
    refreshIcons();
    if (view === "dashboard" || view === "announcements") applyEventFilter(view === "dashboard" ? "workshops" : "all");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function applyEventFilter(category) {
    document.querySelectorAll("[data-event-filter]").forEach(button => {
        const active = button.dataset.eventFilter === category;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".event-card").forEach(card => {
        const matches = category === "all" || card.dataset.category === category;
        card.dataset.filteredOut = String(!matches);
        card.hidden = !matches;
    });
}

function applySearch(query) {
    const normalized = query.trim().toLowerCase();
    document.querySelectorAll("#workspace .searchable-item").forEach(item => {
        item.hidden = normalized && !item.dataset.search.toLowerCase().includes(normalized);
    });
    document.querySelectorAll("#workspace .event-card").forEach(card => {
        const matchesCategory = card.dataset.filteredOut !== "true";
        const matchesSearch = !normalized || card.dataset.search.toLowerCase().includes(normalized);
        card.hidden = !matchesCategory || !matchesSearch;
    });
}

function closeMenus() {
    ["notification-dropdown", "profile-dropdown"].forEach(id => {
        document.getElementById(id).hidden = true;
    });
    document.getElementById("notification-toggle").setAttribute("aria-expanded", "false");
    document.getElementById("profile-toggle").setAttribute("aria-expanded", "false");
}

function closeDrawer() {
    sidebar.classList.remove("is-open");
    scrim.classList.remove("is-visible");
    document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
}

function toast(message) {
    const region = document.getElementById("toast-region");
    region.innerHTML = `<div class="toast">${icon("circle-check")}<span>${esc(message)}</span></div>`;
    refreshIcons();
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => { region.innerHTML = ""; }, 3000);
}

function showDialog(title, message) {
    document.getElementById("dialog-title").textContent = title;
    document.getElementById("dialog-message").textContent = message;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else toast(message);
}

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    document.getElementById("calendar-month").textContent = calendarDate.toLocaleDateString("en", { month: "long", year: "numeric" });
    const grid = document.getElementById("calendar-grid");
    const weekdays = ["S", "M", "T", "W", "T", "F", "S"];
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousDays = new Date(year, month, 0).getDate();
    const today = new Date();
    const importantDates = [
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4),
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + 9),
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14)
    ].filter(date => date.getFullYear() === year && date.getMonth() === month).map(date => date.getDate());
    const weekdayMarkup = weekdays.map(day => `<span class="calendar-weekday">${day}</span>`).join("");
    const daysMarkup = Array.from({ length: 42 }, (_, index) => {
        const dayNumber = index - firstWeekday + 1;
        const inMonth = dayNumber > 0 && dayNumber <= daysInMonth;
        const displayedDay = dayNumber < 1 ? previousDays + dayNumber : dayNumber > daysInMonth ? dayNumber - daysInMonth : dayNumber;
        const isToday = inMonth && today.getFullYear() === year && today.getMonth() === month && today.getDate() === dayNumber;
        const hasEvent = inMonth && importantDates.includes(dayNumber);
        const dateLabel = new Date(year, month, dayNumber).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" });
        return `<span class="calendar-day ${inMonth ? "" : "outside-month"} ${isToday ? "today" : ""} ${hasEvent ? "has-event" : ""}" ${isToday ? 'aria-current="date"' : ""} aria-label="${dateLabel}${hasEvent ? ", academic event" : ""}">${displayedDay}</span>`;
    }).join("");
    grid.innerHTML = weekdayMarkup + daysMarkup;
}

function handleAction(action, target) {
    switch (action) {
        case "save-event": {
            const card = target.closest(".event-card");
            const id = card.dataset.eventId;
            if (savedEvents.has(id)) savedEvents.delete(id);
            else savedEvents.add(id);
            localStorage.setItem("campus-connect-saved", JSON.stringify([...savedEvents]));
            if (currentView === "saved") navigate("saved");
            else {
                const isSaved = savedEvents.has(id);
                target.classList.toggle("is-saved", isSaved);
                target.innerHTML = icon(isSaved ? "bookmark-check" : "bookmark");
                target.setAttribute("aria-label", isSaved ? "Remove saved event" : "Save event");
                target.title = isSaved ? "Remove saved event" : "Save event";
                refreshIcons();
                toast(isSaved ? "Event added to Saved." : "Event removed from Saved.");
            }
            break;
        }
        case "mark-read":
            document.querySelector("#notification-toggle .unread-dot").hidden = true;
            document.getElementById("notification-toggle").setAttribute("aria-label", "Notifications");
            closeMenus();
            toast("Notifications marked as read.");
            break;
        case "logout":
            showDialog("Demo sign out", "Sign out is disabled in this frontend demonstration.");
            break;
        case "support":
            showDialog("Student support", "Contact the student support desk at support@lautech.edu.ng or visit the Student Affairs office.");
            break;
        case "footer-about":
            showDialog("About Campus Connect", "Campus Connect is a student portal prototype for the LAUTECH university community.");
            break;
        case "footer-privacy":
            showDialog("Privacy policy", "This frontend demo stores only your locally edited profile and saved events in this browser. It does not send data to a server.");
            break;
        case "footer-terms":
            showDialog("Terms & conditions", "Campus Connect is a demonstration interface. Academic, event, and account information shown here is sample content.");
            break;
        case "footer-social":
            showDialog("Campus Connect social", `The ${target.dataset.channel} link is a placeholder in this frontend demonstration.`);
            break;
        case "schedule":
            showDialog("Today’s schedule", "Your classes are displayed in the schedule panel. Check the course page for additional learning resources.");
            break;
        case "course-options":
            showDialog("Course information", "Progress reflects your registered course activity for the current semester.");
            break;
        case "course-materials":
            showDialog("Learning resources", "Course materials are sample content in this frontend demonstration.");
            break;
        case "result-summary":
            showDialog("Result summary", "Your sample cumulative GPA is 3.82. Official results are not connected in this demo.");
            break;
        case "demo-payment":
            showDialog("Demo payment", "This prototype does not process payments or collect financial information.");
            break;
        case "save-settings": {
            const email = document.getElementById("student-email");
            if (!document.getElementById("student-name").value.trim() || !email.checkValidity()) {
                toast("Enter your name and a valid university email.");
                break;
            }
            student.name = document.getElementById("student-name").value.trim();
            student.email = email.value.trim();
            student.program = document.getElementById("student-program").value.trim();
            student.level = document.getElementById("student-level").value.trim();
            localStorage.setItem("campus-connect-profile", JSON.stringify(student));
            document.querySelector(".profile-copy strong").textContent = student.name;
            document.querySelector(".profile-copy small").textContent = student.email;
            document.querySelector(".profile-dropdown-head strong").textContent = student.name;
            document.querySelector(".profile-dropdown-head small").textContent = `${student.program} · ${student.level}`;
            toast("Your student profile has been saved in this browser.");
            break;
        }
    }
}

document.addEventListener("click", event => {
    const target = event.target.closest("button, a[data-action], [data-view]");
    if (!target) return;
    if (target instanceof HTMLAnchorElement) event.preventDefault();
    if (target.dataset.view) {
        navigate(target.dataset.view);
        return;
    }
    if (target === scrim) {
        closeDrawer();
        return;
    }
    if (target.id === "menu-toggle") {
        const open = !sidebar.classList.contains("is-open");
        sidebar.classList.toggle("is-open", open);
        scrim.classList.toggle("is-visible", open);
        target.setAttribute("aria-expanded", String(open));
        return;
    }
    if (target.id === "sidebar-collapse") {
        shell.classList.toggle("sidebar-collapsed");
        const collapsed = shell.classList.contains("sidebar-collapsed");
        target.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
        target.title = collapsed ? "Expand sidebar" : "Collapse sidebar";
        return;
    }
    if (target.id === "notification-toggle" || target.id === "profile-toggle") {
        const menuId = target.id === "notification-toggle" ? "notification-dropdown" : "profile-dropdown";
        const menu = document.getElementById(menuId);
        const shouldOpen = menu.hidden;
        closeMenus();
        menu.hidden = !shouldOpen;
        target.setAttribute("aria-expanded", String(shouldOpen));
        return;
    }
    if (target.dataset.eventFilter) {
        applyEventFilter(target.dataset.eventFilter);
        applySearch(document.getElementById("site-search").value);
        return;
    }
    if (target.dataset.action) handleAction(target.dataset.action, target);
});

document.getElementById("site-search").addEventListener("input", event => applySearch(event.target.value));
document.getElementById("calendar-prev").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});
document.getElementById("calendar-next").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});
document.getElementById("drawer-scrim").addEventListener("click", closeDrawer);
document.addEventListener("click", event => {
    if (!event.target.closest(".menu-anchor")) closeMenus();
});
document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("site-search").focus();
    }
    if (event.key === "Escape") {
        closeMenus();
        closeDrawer();
    }
});
window.addEventListener("resize", () => {
    if (window.innerWidth > 700) closeDrawer();
});

const savedProfile = JSON.parse(localStorage.getItem("campus-connect-profile") || "null");
if (savedProfile) {
    Object.assign(student, savedProfile);
    document.querySelector(".profile-copy strong").textContent = student.name;
    document.querySelector(".profile-copy small").textContent = student.email;
    document.querySelector(".profile-dropdown-head strong").textContent = student.name;
    document.querySelector(".profile-dropdown-head small").textContent = `${student.program} · ${student.level}`;
}
navigate("dashboard");
renderCalendar();
refreshIcons();
