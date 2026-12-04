// TechMaint - Εκπαιδευτική εφαρμογή για το μάθημα Σχεδίαση Διαδραστικών Συστημάτων.
// Όλα τα αιτήματα είναι δοκιμαστικά: δεν αποστέλλονται σε διακομιστή.

const screenNames = ["home", "services", "request", "map"];
const backButton = document.getElementById("backButton");
const form = document.getElementById("supportForm");
const formArea = document.getElementById("requestFormArea");
const successPanel = document.getElementById("successPanel");

const locations = {
  athens: { name: "Κέντρο εξυπηρέτησης Αθήνας", lat: 37.9838, lng: 23.7275, info: "Ενδεικτικό σημείο τεχνικής εξυπηρέτησης στην Αθήνα." },
  piraeus: { name: "Κέντρο εξυπηρέτησης Πειραιά", lat: 37.9429, lng: 23.6469, info: "Ενδεικτικό σημείο τεχνικής εξυπηρέτησης στον Πειραιά." }
};

let currentScreen = "home";
let previousScreen = "home";
let map = null;
const markers = {};

function showScreen(screen, addHistory = true) {
  if (!screenNames.includes(screen)) return;
  if (screen !== currentScreen) previousScreen = currentScreen;
  currentScreen = screen;

  for (const name of screenNames) {
    const section = document.getElementById(`screen-${name}`);
    section.hidden = name !== screen;
    section.classList.toggle("active", name === screen);
  }

  document.querySelectorAll(".tab").forEach(tab => {
    const active = tab.dataset.screen === screen;
    tab.classList.toggle("active", active);
    if (active) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });

  backButton.classList.toggle("hidden", screen === "home");
  window.scrollTo(0, 0);

  if (addHistory) history.pushState({ screen }, "", `#${screen}`);
  if (screen === "map") setTimeout(createMap, 80);
}

function openRequestForService(service) {
  showForm();
  document.getElementById("service").value = service;
  showScreen("request");
}

function openRequestForPoint(key) {
  const point = locations[key];
  if (!point) return;
  showForm();
  document.getElementById("servicePoint").value = point.name;
  showScreen("request");
}

function showForm() {
  formArea.classList.remove("hidden");
  successPanel.classList.add("hidden");
}

function createMap() {
  if (typeof L === "undefined") {
    document.getElementById("mapFallback").classList.remove("hidden");
    return;
  }
  if (map) {
    map.invalidateSize();
    return;
  }

  map = L.map("map", { scrollWheelZoom: false }).setView([37.965, 23.685], 11);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  for (const [key, point] of Object.entries(locations)) {
    const html = `<div class="map-popup"><strong>${point.name}</strong><span>${point.info}</span><button class="popup-action" type="button" data-popup-point="${key}">Αίτημα για το σημείο</button></div>`;
    markers[key] = L.marker([point.lat, point.lng]).addTo(map).bindPopup(html);
  }
  map.on("popupopen", (event) => {
    const button = event.popup.getElement().querySelector("[data-popup-point]");
    if (button) button.addEventListener("click", () => openRequestForPoint(button.dataset.popupPoint));
  });
}

// Κουμπιά πλοήγησης σε όλες τις οθόνες.
document.addEventListener("click", event => {
  const serviceButton = event.target.closest("[data-service]");
  if (serviceButton) {
    openRequestForService(serviceButton.dataset.service);
    return;
  }
  const navButton = event.target.closest("[data-screen]");
  if (navButton) {
    if (navButton.dataset.screen === "request" && !successPanel.classList.contains("hidden")) showForm();
    showScreen(navButton.dataset.screen);
    return;
  }
  const pointButton = event.target.closest("[data-point]");
  if (pointButton) {
    const point = locations[pointButton.dataset.point];
    if (point && map) {
      map.setView([point.lat, point.lng], 13);
      markers[pointButton.dataset.point].openPopup();
    }
  }
});

// Το κουμπί επιστροφής επιτρέπει τη μετάβαση στην προηγούμενη οθόνη.
backButton.addEventListener("click", () => {
  if (history.state && history.state.screen === currentScreen && history.length > 1) history.back();
  else showScreen(previousScreen);
});
window.addEventListener("popstate", event => showScreen(event.state?.screen || "home", false));

// Έλεγχος υποχρεωτικών πεδίων από τον browser και προσομοίωση υποβολής.
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  formArea.classList.add("hidden");
  successPanel.classList.remove("hidden");
  successPanel.focus();
});

document.getElementById("newRequestButton").addEventListener("click", () => {
  form.reset();
  showForm();
  document.getElementById("service").focus();
});

// Αρχική κατάσταση για να λειτουργεί η επιστροφή του browser.
const initialScreen = screenNames.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
history.replaceState({ screen: initialScreen }, "", `#${initialScreen}`);
if (initialScreen !== "home") showScreen(initialScreen, false);
