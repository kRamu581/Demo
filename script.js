const student = {
    name: "Manthan Kumar",
    id: "LAU/21/CS/1048",
    program: "B.Sc. Computer Science",
    year: "Year 4 · 2026/27"
};

const services = [
    { id: "course-registration", name: "Course Registration", category: "Academic Services", icon: "book-check", description: "Get help enrolling in or changing your semester courses." },
    { id: "timetable-assistance", name: "Timetable Assistance", category: "Academic Services", icon: "calendar-clock", description: "Resolve timetable clashes and class schedule questions." },
    { id: "academic-documents", name: "Academic Documents", category: "Academic Services", icon: "file-text", description: "Request transcripts, letters, and proof of enrolment." },
    { id: "examination-support", name: "Examination Support", category: "Academic Services", icon: "clipboard-check", description: "Get help with exam arrangements and assessment records." },
    { id: "hostel-accommodation", name: "Hostel Accommodation", category: "Campus Services", icon: "bed-double", description: "Ask about residence applications, allocation, or repairs." },
    { id: "library-access", name: "Library Access", category: "Campus Services", icon: "library", description: "Get support with borrowing, study spaces, and resources." },
    { id: "campus-facilities", name: "Campus Facilities", category: "Campus Services", icon: "building-2", description: "Report an issue with a classroom or campus facility." },
    { id: "student-id-card", name: "Student ID Card", category: "Campus Services", icon: "contact-round", description: "Request a new, replacement, or updated student ID card." },
    { id: "fee-payment-support", name: "Fee Payment Support", category: "Finance Services", icon: "wallet-cards", description: "Get help with a fee payment, balance, or transaction." },
    { id: "scholarship-assistance", name: "Scholarship Assistance", category: "Finance Services", icon: "graduation-cap", description: "Find guidance on scholarships and student funding." },
    { id: "fee-receipts", name: "Fee Receipts", category: "Finance Services", icon: "receipt-text", description: "Request a receipt or help with a payment record." },
    { id: "account-access", name: "Account Access", category: "IT Support", icon: "user-round-check", description: "Resolve access issues with your university account." },
    { id: "password-reset", name: "Password Reset", category: "IT Support", icon: "key-round", description: "Get help resetting your student account password." },
    { id: "wifi-assistance", name: "Wi-Fi Assistance", category: "IT Support", icon: "wifi", description: "Troubleshoot wireless connectivity on campus." },
    { id: "software-access", name: "Software Access", category: "IT Support", icon: "app-window", description: "Request access to university learning software." }
];

const tickets = [
    { number: "TKT-2026-0841", description: "Unable to access semester registration", status: "In Progress", priority: "High", updated: "Today, 10:42 AM", category: "Academic Services" },
    { number: "TKT-2026-0827", description: "Student Wi-Fi connection drops frequently", status: "Open", priority: "Medium", updated: "Yesterday, 3:18 PM", category: "IT Support" },
    { number: "TKT-2026-0795", description: "Hostel room maintenance request", status: "Pending", priority: "Low", updated: "Nov 28, 2026", category: "Campus Services" },
    { number: "TKT-2026-0712", description: "Update student ID card photograph", status: "Resolved", priority: "Low", updated: "Nov 24, 2026", category: "Campus Services" }
];

const requests = [
    { number: "REQ-2026-1203", item: "Academic Documents", submitted: "Nov 29, 2026", status: "In Progress", description: "Official proof of enrolment letter" },
    { number: "REQ-2026-1178", item: "Fee Receipts", submitted: "Nov 25, 2026", status: "Pending", description: "Receipt for semester tuition payment" },
    { number: "REQ-2026-1114", item: "Course Registration", submitted: "Nov 18, 2026", status: "Completed", description: "Add course to current semester registration" }
];

const knowledgeArticles = [
    { question: "How do I request an academic transcript?", category: "Academic Services", answer: "Open Service Catalog, choose Academic Documents, and submit a request with the recipient and delivery details. The academic office will review it." },
    { question: "Where can I see the status of a submitted request?", category: "Requests", answer: "Select My Requests in the left navigation. Each request shows its reference number, current status, and submission date." },
    { question: "What should I do if I cannot sign in?", category: "IT Support", answer: "Try the Password Reset service first. If you still cannot access your account, raise an Account Access ticket and include the error message you see." },
    { question: "How do I get help with a tuition payment?", category: "Finance Services", answer: "Choose Fee Payment Support in the Service Catalog. Include the payment date and transaction reference, but never include your password or full card details." },
    { question: "How do I report a campus facilities issue?", category: "Campus Services", answer: "Select Campus Facilities from the Service Catalog and describe the location and issue. For urgent safety matters, contact Student Support directly." },
    { question: "When will my service request be completed?", category: "Requests", answer: "Processing times vary by university team. Follow the status in My Requests; if it is still pending after the expected time, contact Student Support." }
];

const views = {
    home: { title: "Home", render: renderHome },
    catalog: { title: "Service Catalog", render: renderCatalog },
    requests: { title: "My Requests", render: renderRequests },
    tickets: { title: "My Tickets", render: renderTickets },
    knowledge: { title: "Knowledge Base", render: renderKnowledge },
    support: { title: "Help & Support", render: renderSupport },
    profile: { title: "Account Settings", render: renderProfile }
};

let activeCategory = "All services";
let catalogQuery = "";
let knowledgeQuery = "";
let toastTimeout;

const shell = document.getElementById("app-shell");
const sidebar = document.getElementById("sidebar");
const drawerScrim = document.getElementById("drawer-scrim");
const pageContent = document.getElementById("page-content");
const requestDialog = document.getElementById("request-dialog");
const infoDialog = document.getElementById("info-dialog");

const icon = name => `<i data-lucide="${name}"></i>`;
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const initials = name => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
const statusClass = status => `status-${status.toLowerCase().replace(/\s+/g, "-")}`;
const serviceById = id => services.find(service => service.id === id);

function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
}

function pageHeading(title, description, eyebrow = "STUDENT SERVICE PORTAL") {
    return `<div class="page-heading"><div class="page-heading-copy"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p>${description}</p></div></div>`;
}

function sectionTitle(title, action = "") {
    return `<div class="section-title"><h2>${title}</h2>${action}</div>`;
}

function serviceCard(service) {
    return `<article class="service-card" data-service-card="${service.id}" data-category="${escapeHTML(service.category)}" data-search="${escapeHTML(`${service.name} ${service.category} ${service.description}`.toLowerCase())}">
        <span class="service-icon">${icon(service.icon)}</span>
        <h3><button class="service-card-title" data-action="service-details" data-service="${service.id}" data-service-name="${escapeHTML(service.name)}" data-service-category="${escapeHTML(service.category)}" data-service-description="${escapeHTML(service.description)}">${escapeHTML(service.name)}</button></h3>
        <p>${escapeHTML(service.description)}</p>
        <button class="button button-quiet" data-action="request-service" data-service="${service.id}" data-service-name="${escapeHTML(service.name)}">Request Service ${icon("arrow-right")}</button>
    </article>`;
}

function serviceGrid(items, className = "") {
    return `<div class="catalog-grid ${className}">${items.map(serviceCard).join("")}</div>`;
}

function ticketRow(ticket, compact = false) {
    return `<article class="ticket-row ${compact ? "ticket-row-compact" : ""}">
        <div class="ticket-number"><strong>${escapeHTML(ticket.number)}</strong><small>${escapeHTML(ticket.category)}</small></div>
        <div class="ticket-summary"><strong>${escapeHTML(ticket.description)}</strong><small>Updated ${escapeHTML(ticket.updated)}</small></div>
        <div class="ticket-state"><span class="status-pill ${statusClass(ticket.status)}">${escapeHTML(ticket.status)}</span><span class="priority-pill priority-${ticket.priority.toLowerCase()}">${escapeHTML(ticket.priority)} priority</span></div>
    </article>`;
}

function requestRow(request, compact = false) {
    return `<article class="request-row ${compact ? "request-row-compact" : ""}">
        <strong>${escapeHTML(request.number)}</strong>
        <div class="request-item"><strong>${escapeHTML(request.item)}</strong><small>${escapeHTML(request.description)}</small></div>
        <div class="request-actions"><span class="request-date">${escapeHTML(request.submitted)}</span><button class="table-link" data-action="request-details" data-request="${escapeHTML(request.number)}">View details</button><span class="status-pill ${statusClass(request.status)}">${escapeHTML(request.status)}</span></div>
    </article>`;
}

function helpCard() {
    return `<section class="help-card">
        <div class="help-card-heading"><span class="service-icon">${icon("headset")}</span><div><h2>Need a hand?</h2><p>Student Support can help you find the right service.</p></div></div>
        <div class="help-links">
            <button class="help-link" data-action="contact-support">Contact Student Support ${icon("arrow-up-right")}</button>
            <button class="help-link" data-view="knowledge">Frequently asked questions ${icon("arrow-right")}</button>
            <button class="help-link" data-action="raise-ticket">Raise a Support Ticket ${icon("arrow-right")}</button>
        </div>
    </section>`;
}

function renderHome() {
    const openTickets = tickets.filter(ticket => ticket.status !== "Resolved");
    const pendingRequests = requests.filter(request => request.status === "Pending" || request.status === "In Progress");
    const resolvedRequests = requests.filter(request => request.status === "Completed").length;
    const quickServices = [
        serviceById("course-registration"),
        serviceById("academic-documents"),
        serviceById("fee-payment-support"),
        { ...serviceById("hostel-accommodation"), name: "Hostel Services" },
        { ...serviceById("library-access"), name: "Library Services" },
        { ...serviceById("account-access"), name: "IT Support", icon: "headset", description: "Get help with your student account, Wi-Fi, or university software." }
    ];

    return `${pageHeading(`Welcome back, ${escapeHTML(student.name.split(" ")[0])}`, "Your university services, all in one place.", "CAMPUS CONNECT · STUDENT SERVICES")}
        <section class="panel student-overview" aria-label="Student overview">
            <div class="overview-item"><span>Student Name</span><strong>${escapeHTML(student.name)}</strong></div>
            <div class="overview-item"><span>Student ID</span><strong>${escapeHTML(student.id)}</strong></div>
            <div class="overview-item"><span>Programme</span><strong>${escapeHTML(student.program)}</strong></div>
            <div class="overview-item"><span>Academic Year</span><strong>${escapeHTML(student.year)}</strong></div>
        </section>
        <section class="stats-grid" aria-label="Request summary">
            <article class="stat-card"><span class="stat-icon">${icon("ticket")}</span><div class="stat-copy"><strong>${openTickets.length}</strong><span>Open Tickets</span></div></article>
            <article class="stat-card"><span class="stat-icon pending">${icon("clock-3")}</span><div class="stat-copy"><strong>${pendingRequests.length}</strong><span>Pending Requests</span></div></article>
            <article class="stat-card"><span class="stat-icon resolved">${icon("circle-check")}</span><div class="stat-copy"><strong>${resolvedRequests}</strong><span>Resolved Requests</span></div></article>
        </section>
        <div class="content-grid">
            <div class="content-main">
                <section class="panel" aria-labelledby="quick-services-title">
                    ${sectionTitle("Frequently used services", `<button class="text-link" data-view="catalog">View all catalog ${icon("arrow-right")}</button>`)}
                    ${serviceGrid(quickServices, "home-service-grid")}
                </section>
                <section class="panel" aria-labelledby="recent-requests-title">
                    ${sectionTitle("Recent Requests", `<button class="text-link" data-view="requests">View all ${icon("arrow-right")}</button>`)}
                    <div class="request-list">${requests.slice(0, 3).map(request => requestRow(request, true)).join("")}</div>
                </section>
            </div>
            <aside class="content-aside" aria-label="Ticket and support information">
                <section class="panel" aria-labelledby="open-tickets-title">
                    ${sectionTitle("My Open Tickets", `<button class="text-link" data-view="tickets">View all tickets ${icon("arrow-right")}</button>`)}
                    <div class="ticket-list">${openTickets.slice(0, 3).map(ticket => ticketRow(ticket, true)).join("")}</div>
                    <p class="table-note">Sample ticket information for demonstration only.</p>
                </section>
                ${helpCard()}
            </aside>
        </div>`;
}

function renderCatalog() {
    const categories = ["All services", "Academic Services", "Campus Services", "Finance Services", "IT Support"];
    return `${pageHeading("Service Catalog", "Browse university services and submit a request to the right team.")}
        <section class="panel catalog-page-grid" aria-label="University service catalog">
            <div class="catalog-toolbar">
                <div class="category-tabs" role="tablist" aria-label="Filter by service category">
                    ${categories.map(category => `<button class="category-tab ${activeCategory === category ? "active" : ""}" role="tab" aria-selected="${activeCategory === category}" data-category-filter="${escapeHTML(category)}">${escapeHTML(category)}</button>`).join("")}
                </div>
                <label class="catalog-search">${icon("search")}<input class="catalog-search-input" type="search" value="${escapeHTML(catalogQuery)}" placeholder="Search services..." aria-label="Search services"></label>
            </div>
            <p class="result-count" id="catalog-result-count"></p>
            <div class="catalog-grid" id="catalog-grid">${services.map(serviceCard).join("")}</div>
        </section>
        <p class="table-note">Requests submitted here are demonstration-only and are not sent to ServiceNow.</p>`;
}

function renderRequests() {
    return `${pageHeading("My Requests", "Review service requests you have submitted and check their current status.")}
        <section class="panel">
            ${sectionTitle("All Requests", `<button class="button button-primary" data-view="catalog">${icon("plus")} Request a service</button>`)}
            <div class="request-list">${requests.length ? requests.map(request => requestRow(request)).join("") : `<div class="empty-state">You haven’t submitted any requests yet. Browse the Service Catalog to get started.</div>`}</div>
            <p class="table-note">This list uses sample data and requests created during this page session.</p>
        </section>`;
}

function renderTickets() {
    const activeTickets = tickets.filter(ticket => ticket.status !== "Resolved");
    return `${pageHeading("My Tickets", "Track questions and issues currently being handled by university support teams.")}
        <section class="panel">
            ${sectionTitle("My Open Tickets", `<button class="button button-primary" data-action="raise-ticket">${icon("plus")} Raise a Support Ticket</button>`)}
            <div class="ticket-list">${activeTickets.length ? activeTickets.map(ticket => ticketRow(ticket)).join("") : `<div class="empty-state">There are no open tickets right now.</div>`}</div>
        </section>
        <section class="panel">
            ${sectionTitle("Resolved Tickets")}
            <div class="ticket-list">${tickets.filter(ticket => ticket.status === "Resolved").map(ticket => ticketRow(ticket)).join("") || `<div class="empty-state">No resolved tickets to show.</div>`}</div>
            <p class="table-note">Ticket data shown here is sample content for this frontend demonstration.</p>
        </section>`;
}

function renderKnowledge() {
    const filtered = knowledgeArticles.filter(article => `${article.question} ${article.category} ${article.answer}`.toLowerCase().includes(knowledgeQuery.toLowerCase().trim()));
    return `${pageHeading("Knowledge Base", "Find answers to common questions about university services.")}
        <section class="panel">
            <div class="catalog-toolbar">
                ${sectionTitle("Popular help articles")}
                <label class="catalog-search">${icon("search")}<input class="knowledge-search-input" type="search" value="${escapeHTML(knowledgeQuery)}" placeholder="Search help articles..." aria-label="Search knowledge base"></label>
            </div>
            <div class="knowledge-list">${filtered.length ? filtered.map((article, index) => `<article class="knowledge-item">
                <button class="knowledge-question" aria-expanded="false" aria-controls="knowledge-answer-${index}" data-action="toggle-answer">${escapeHTML(article.question)}<span class="status-pill">${escapeHTML(article.category)}</span>${icon("chevron-down")}</button>
                <div class="knowledge-answer" id="knowledge-answer-${index}" hidden>${escapeHTML(article.answer)}</div>
            </article>`).join("") : `<div class="empty-state">No help articles match your search.</div>`}</div>
        </section>
        ${helpCard()}`;
}

function renderSupport() {
    const options = [
        ["Contact Student Support", "Message the Student Affairs support desk for guidance.", "mail", "contact-support"],
        ["Frequently Asked Questions", "Find quick answers about common student services.", "messages-square", "knowledge"],
        ["Knowledge Base", "Browse step-by-step help articles and service guidance.", "book-open-text", "knowledge"],
        ["Raise a Support Ticket", "Tell the support team about an issue that needs follow-up.", "ticket-plus", "raise-ticket"]
    ];
    return `${pageHeading("Help & Support", "Get guidance with university services or let us know when something needs attention.")}
        <section class="support-grid">${options.map(([title, description, iconName, action]) => `<button class="support-option" ${action === "knowledge" ? `data-view="knowledge"` : `data-action="${action}"`}>
            <span class="service-icon">${icon(iconName)}</span><span class="support-option-copy"><strong>${title}</strong><small>${description}</small></span>${icon("arrow-up-right")}
        </button>`).join("")}</section>
        <section class="panel">
            ${sectionTitle("Student Support")}
            <p class="support-contact"><strong>Email</strong> <a href="mailto:support@lautech.edu.ng">support@lautech.edu.ng</a></p>
            <p class="support-contact"><strong>Office</strong> Student Affairs, Main Administration Building</p>
            <p class="table-note">Contact details are provided as sample information for this frontend demonstration.</p>
        </section>`;
}

function renderProfile() {
    return `${pageHeading("Account Settings", "Review your student information. Changes are kept in this browser session only.")}
        <section class="panel">
            ${sectionTitle("Student Profile")}
            <form class="profile-form" id="profile-form">
                <label class="form-field">Full Name<input name="name" value="${escapeHTML(student.name)}" required></label>
                <label class="form-field">Student ID<input name="id" value="${escapeHTML(student.id)}" readonly></label>
                <label class="form-field">Programme<input name="program" value="${escapeHTML(student.program)}" required></label>
                <label class="form-field">Academic Year<input name="year" value="${escapeHTML(student.year)}" required></label>
                <div class="form-actions"><button class="button button-primary" type="submit">${icon("save")} Save profile</button></div>
            </form>
            <p class="table-note">Profile values are not connected to a university account or saved to a server.</p>
        </section>`;
}

function render(view = "home") {
    const page = views[view];
    if (!page) return;
    pageContent.innerHTML = page.render();
    document.querySelectorAll(".nav-item[data-view]").forEach(item => {
        const active = item.dataset.view === view;
        item.classList.toggle("active", active);
        if (active) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
    });
    document.getElementById("sidebar-student-name").textContent = student.name;
    document.getElementById("mobile-student-avatar").textContent = initials(student.name);
    document.getElementById("ticket-nav-count").textContent = tickets.filter(ticket => ticket.status !== "Resolved").length;
    closeDrawer();
    refreshIcons();
    updateCatalogVisibility();
}

function updateCatalogVisibility() {
    if (!document.getElementById("catalog-grid")) return;
    const query = catalogQuery.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll("[data-service-card]").forEach(card => {
        const matchesCategory = activeCategory === "All services" || card.dataset.category === activeCategory;
        const matchesQuery = !query || card.dataset.search.includes(query);
        card.hidden = !matchesCategory || !matchesQuery;
        if (!card.hidden) count += 1;
    });
    document.getElementById("catalog-result-count").textContent = `${count} ${count === 1 ? "service" : "services"} available`;
}

function openRequest(serviceName, kind = "request") {
    requestDialog.dataset.kind = kind;
    document.getElementById("request-service").value = serviceName;
    document.getElementById("request-details").value = "";
    document.getElementById("request-dialog-title").textContent = kind === "ticket" ? "Raise a Support Ticket" : "Request a service";
    requestDialog.querySelector(".eyebrow").textContent = kind === "ticket" ? "STUDENT SUPPORT" : "SERVICE REQUEST";
    requestDialog.querySelector(".dialog-description").textContent = kind === "ticket"
        ? "Describe the issue and the support team will know where to direct it."
        : "Tell us a little more so the right university team can help.";
    requestDialog.querySelector(".button-primary").innerHTML = `${icon("send")} ${kind === "ticket" ? "Submit demo ticket" : "Submit demo request"}`;
    refreshIcons();
    if (typeof requestDialog.showModal === "function") requestDialog.showModal();
    else showInfo("Request Service", "Your browser does not support the request form dialog.");
}

function showInfo(title, message) {
    document.getElementById("info-dialog-title").textContent = title;
    document.getElementById("info-dialog-message").textContent = message;
    if (typeof infoDialog.showModal === "function") infoDialog.showModal();
    else notify(message);
}

function notify(message) {
    const region = document.getElementById("toast-region");
    region.innerHTML = `<div class="toast">${icon("circle-check")}<span>${escapeHTML(message)}</span></div>`;
    refreshIcons();
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => { region.innerHTML = ""; }, 3200);
}

function closeDrawer() {
    sidebar.classList.remove("is-open");
    drawerScrim.classList.remove("is-visible");
    document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
}

function handleAction(action, target) {
    switch (action) {
        case "request-service": {
            const service = serviceById(target.dataset.service);
            if (service) openRequest(target.dataset.serviceName || service.name);
            break;
        }
        case "service-details":
            showInfo(target.dataset.serviceName, `${target.dataset.serviceCategory}\n${target.dataset.serviceDescription}`);
            break;
        case "raise-ticket":
            openRequest("Student Support Ticket", "ticket");
            break;
        case "contact-support":
            showInfo("Contact Student Support", "Email support@lautech.edu.ng or visit Student Affairs in the Main Administration Building. This is sample contact information.");
            break;
        case "request-details": {
            const request = requests.find(item => item.number === target.dataset.request);
            if (request) showInfo(request.number, `${request.item} · ${request.status}\n${request.description}\nSubmitted ${request.submitted}.`);
            break;
        }
        case "toggle-answer": {
            const answer = document.getElementById(target.getAttribute("aria-controls"));
            const expanded = target.getAttribute("aria-expanded") === "true";
            target.setAttribute("aria-expanded", String(!expanded));
            answer.hidden = expanded;
            break;
        }
        case "close-request":
            requestDialog.close();
            break;
    }
}

document.addEventListener("click", event => {
    const target = event.target.closest("button, a[data-view]");
    if (!target) return;
    if (target instanceof HTMLAnchorElement) event.preventDefault();
    if (target.dataset.view) {
        activeCategory = "All services";
        catalogQuery = "";
        knowledgeQuery = "";
        render(target.dataset.view);
        return;
    }
    if (target === drawerScrim) {
        closeDrawer();
        return;
    }
    if (target.id === "menu-toggle") {
        const open = !sidebar.classList.contains("is-open");
        sidebar.classList.toggle("is-open", open);
        drawerScrim.classList.toggle("is-visible", open);
        target.setAttribute("aria-expanded", String(open));
        return;
    }
    if (target.dataset.categoryFilter) {
        activeCategory = target.dataset.categoryFilter;
        document.querySelectorAll("[data-category-filter]").forEach(tab => {
            const selected = tab.dataset.categoryFilter === activeCategory;
            tab.classList.toggle("active", selected);
            tab.setAttribute("aria-selected", String(selected));
        });
        updateCatalogVisibility();
        return;
    }
    if (target.dataset.action) handleAction(target.dataset.action, target);
});

document.addEventListener("input", event => {
    if (event.target.matches(".catalog-search-input")) {
        catalogQuery = event.target.value;
        updateCatalogVisibility();
    }
    if (event.target.matches(".knowledge-search-input")) {
        knowledgeQuery = event.target.value;
        pageContent.innerHTML = renderKnowledge();
        refreshIcons();
        const input = document.querySelector(".knowledge-search-input");
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }
});

document.addEventListener("submit", event => {
    if (event.target.getAttribute("id") === "request-form") {
        event.preventDefault();
        const service = document.getElementById("request-service").value;
        const details = document.getElementById("request-details").value.trim();
        if (!details) {
            document.getElementById("request-details").focus();
            return;
        }
        const now = new Date();
        const dateLabel = now.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
        const sequence = String(1204 + requests.length - 3 + tickets.length - 4).padStart(4, "0");
        if (requestDialog.dataset.kind === "ticket") {
            tickets.unshift({
                number: `TKT-2026-${String(842 + tickets.length - 4).padStart(4, "0")}`,
                description: details,
                status: "Open",
                priority: "Medium",
                updated: "Just now",
                category: "Student Support"
            });
        } else {
            requests.unshift({
                number: `REQ-2026-${sequence}`,
                item: service,
                submitted: dateLabel,
                status: "Pending",
                description: details
            });
        }
        requestDialog.close();
        render(requestDialog.dataset.kind === "ticket" ? "tickets" : "requests");
        notify(`${requestDialog.dataset.kind === "ticket" ? "Demo ticket" : "Demo request"} submitted in this session only.`);
    }
    if (event.target.getAttribute("id") === "profile-form") {
        event.preventDefault();
        const data = new FormData(event.target);
        student.name = String(data.get("name")).trim();
        student.program = String(data.get("program")).trim();
        student.year = String(data.get("year")).trim();
        render("profile");
        notify("Student profile updated for this page session.");
    }
});

drawerScrim.addEventListener("click", closeDrawer);
document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDrawer();
});
window.addEventListener("resize", () => {
    if (window.innerWidth > 700) closeDrawer();
});

render("home");
