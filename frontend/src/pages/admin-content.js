import { apiFetch, apiJson, authError, escapeHtml, publicPhotoUrl, state, loadHangingPhotos } from "../state.js";

const journalCategories = [
  "Workshops",
  "Seminars",
  "Competitions",
  "Guest Lectures",
  "Meetings",
  "Activities",
  "Other",
];
const trainCategories = ["Workshops", "Competitions", "Guest Lectures", "Seminars", "Meetings", "Activities"];

function optionList(values) {
  return values.map((value) => `<option>${escapeHtml(value)}</option>`).join("");
}

function journalRows() {
  if (!state.journalEvents?.length) return '<p class="admin-note">No Events Journal entries yet.</p>';
  return `<div class="admin-content-list">${state.journalEvents
    .map(
      (event) => `<article class="admin-content-row"><div><strong>${escapeHtml(event.title)}</strong><span>${escapeHtml(event.date)} · ${escapeHtml(event.category)} · ${escapeHtml(event.registrationStatus)}</span></div><div class="admin-content-actions"><button class="btn o" type="button" data-id="${escapeHtml(event.id)}" onclick="editJournalEvent(this.dataset.id)">Edit</button><button class="btn o" type="button" data-id="${escapeHtml(event.id)}" onclick="deleteJournalEvent(this.dataset.id)">Delete</button></div></article>`
    )
    .join("")}</div>`;
}

function trainRows() {
  if (!state.adminTrainEvents.length) return '<p class="admin-note">No homepage train events yet.</p>';
  return `<div class="admin-content-list">${state.adminTrainEvents
    .map(
      (event) => `<article class="admin-content-row"><div><strong>${escapeHtml(event.title)}</strong><span>${escapeHtml(event.date)} · ${escapeHtml(event.category)} · ${escapeHtml(event.active ? "Shown on homepage" : "Hidden from homepage")}</span></div><div class="admin-content-actions"><button class="btn o" type="button" data-id="${escapeHtml(event.id)}" onclick="editTrainEvent(this.dataset.id)">Edit</button><button class="btn o" type="button" data-id="${escapeHtml(event.id)}" onclick="deleteTrainEvent(this.dataset.id)">Delete</button></div></article>`
    )
    .join("")}</div>`;
}

function hangingRows() {
  const photos = state.hangingPhotos || [];
  if (!photos.length) return '<p class="admin-note">No hanging gallery photos uploaded yet.</p>';
  return `<div class="hanging-photo-grid">${photos
    .map(
      (photo, index) => `<article class="hanging-photo-item"><img src="${escapeHtml(photo.url)}" alt="Hanging photo ${index + 1}" title="Click to choose the hanging crop position" style="object-position:${Number(photo.focusX ?? 50)}% ${Number(photo.focusY ?? 50)}%" onclick="setHangingPhotoCrop(event,'${escapeHtml(photo.id)}')"><label>One-line description<input type="text" maxlength="120" value="${escapeHtml(photo.caption || "")}" onchange="saveHangingPhotoCaption('${escapeHtml(photo.id)}',this.value)"></label><span>Photo ${index + 1}</span><button class="btn o" type="button" data-id="${escapeHtml(photo.id)}" onclick="deleteHangingPhoto(this.dataset.id)">Remove</button></article>`
    )
    .join("")}</div>`;
}

export function renderAdminContent() {
  return `<section class="admin-content-manager"><div class="w">
    <div class="admin-content-heading"><div><span class="about-eyebrow">Homepage and Events Journal</span><h2>Manage Events</h2></div></div>
    <details class="admin-editor-details">
      <summary class="btn o">Edit Events</summary>
      <div class="admin-editor-panel">
        <p class="sub">Journal entries and homepage train events are managed separately.</p>
        <p id="adminJournalError" class="admin-note error" role="status">${escapeHtml(state.adminJournalError)}</p>
        <div class="admin-content-grid">
      <article class="ab"><h3>Events Journal</h3><form id="journalEventForm" onsubmit="return saveJournalEvent(event)">
        <input type="hidden" name="id">
        <label>Event title<input name="title" maxlength="120" required></label>
        <label>Category<select name="category" required>${optionList(journalCategories)}</select></label>
        <label>Date<input name="date" type="date" required></label>
        <label>Time<input name="time" maxlength="60" placeholder="2:00 PM – 4:00 PM"></label>
        <label>Venue<input name="venue" maxlength="160" required></label>
        <label>Registration status<select name="registrationStatus"><option>Registration Open</option><option>Registration Closed</option><option>Archived</option></select></label>
        <label class="admin-content-wide">Description<textarea name="description" rows="3" maxlength="2000"></textarea></label>
        <label>Poster image URL<input name="posterUrl" type="url" maxlength="2048" placeholder="https://..."></label>
        <label>Registration URL<input name="registrationUrl" type="url" maxlength="2048" placeholder="https://..."></label>
        <label class="admin-content-check"><input name="featured" type="checkbox"> Feature this event</label>
        <p id="journalEventError" class="error admin-content-wide" aria-live="polite"></p>
        <div class="admin-content-actions admin-content-wide"><button class="btn" type="submit">Save Journal Event</button><button class="btn o" type="button" onclick="resetJournalEvent()">Cancel edit</button></div>
      </form>
      <div id="adminJournalRows">${journalRows()}</div>
      </article>
      <article class="ab"><h3>Homepage Events Train</h3><p class="upload-help">This list is independent from Events Journal entries.</p>
        <p id="adminTrainError" class="admin-note error" role="status">${escapeHtml(state.adminTrainError)}</p>
        <form id="trainEventForm" onsubmit="return saveTrainEvent(event)">
          <input type="hidden" name="id">
          <label>Event title<input name="title" maxlength="120" required></label>
          <label>Category<select name="category" required>${optionList(trainCategories)}</select></label>
          <label>Date<input name="date" type="date" required></label>
          <label>Time<input name="time" maxlength="60" placeholder="10:00 AM – 4:00 PM"></label>
          <label>Venue<input name="venue" maxlength="160" required></label>
          <label class="admin-content-check"><input name="active" type="checkbox" checked> Show on homepage</label>
          <p id="trainEventError" class="error admin-content-wide" aria-live="polite"></p>
          <div class="admin-content-actions admin-content-wide"><button class="btn" type="submit">Save Train Event</button><button class="btn o" type="button" onclick="resetTrainEvent()">Cancel edit</button></div>
        </form>
        <div id="adminTrainRows">${trainRows()}</div>
      </article>
        </div>
        <article class="ab admin-gallery-link"><h3>Hanging Gallery Photos</h3><p>Upload 1–6 standalone photos for the homepage ribbon. This is separate from event albums.</p><form id="hangingPhotoForm" onsubmit="return addHangingPhotos(event)"><label>Hanging photos<input name="photos" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple required onchange="previewHangingCaptions(event)"></label><div id="hangingCaptionFields" class="hanging-caption-fields"></div><p id="hangingPhotoError" class="error admin-content-wide" aria-live="polite"></p><small class="upload-help">Maximum 6 photos, 8 MB each. Add one short description for each photo.</small><div class="admin-content-actions"><button class="btn" type="submit">Add Hanging Photos</button></div></form><div id="hangingPhotoRows">${hangingRows()}</div></article>
      </div>
    </details>
  </div></section>`;
}

export async function loadAdminContent() {
  const [journalResult, trainResult] = await Promise.allSettled([
    apiFetch("/api/journal-events").then(apiJson),
    apiFetch("/api/train-events").then(apiJson),
  ]);
  if (journalResult.status === "fulfilled") {
    state.journalEvents = journalResult.value.events;
    state.adminJournalError = "";
    const journalContainer = document.querySelector("#adminJournalRows");
    if (journalContainer) journalContainer.innerHTML = journalRows();
  } else {
    state.adminJournalError = authError(journalResult.reason);
  }
  const journalError = document.querySelector("#adminJournalError");
  if (journalError) journalError.textContent = state.adminJournalError;
  if (trainResult.status === "fulfilled") {
    state.adminTrainEvents = trainResult.value.events;
    state.trainEvents = trainResult.value.events;
    state.adminTrainError = "";
    state.trainError = "";
    const trainContainer = document.querySelector("#adminTrainRows");
    if (trainContainer) trainContainer.innerHTML = trainRows();
  } else {
    state.adminTrainError = authError(trainResult.reason);
  }
  const trainError = document.querySelector("#adminTrainError");
  if (trainError) trainError.textContent = state.adminTrainError;
  await loadHangingPhotos();
  const hangingContainer = document.querySelector("#hangingPhotoRows");
  if (hangingContainer) hangingContainer.innerHTML = hangingRows();
}

function setFormValues(form, values) {
  for (const [name, value] of Object.entries(values)) {
    const field = form.elements.namedItem(name);
    if (field && field.type === "checkbox") field.checked = Boolean(value);
    else if (field) field.value = value ?? "";
  }
}

export function editJournalEvent(id) {
  const event = state.journalEvents?.find((item) => item.id === id);
  const form = document.querySelector("#journalEventForm");
  if (!event || !form) return;
  setFormValues(form, event);
}

export function resetJournalEvent() {
  const form = document.querySelector("#journalEventForm");
  if (!form) return;
  form.reset();
  form.elements.id.value = "";
  form.elements.category.value = journalCategories[0];
  form.elements.registrationStatus.value = "Registration Open";
  document.querySelector("#journalEventError").textContent = "";
}

export async function saveJournalEvent(event, onDone) {
  event.preventDefault();
  const form = event.target;
  const id = form.elements.id.value;
  const payload = Object.fromEntries(new FormData(form));
  payload.featured = form.elements.featured.checked;
  const message = document.querySelector("#journalEventError");
  message.textContent = "";
  try {
    await apiJson(
      await apiFetch(id ? `/api/journal-events/${encodeURIComponent(id)}` : "/api/journal-events", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    onDone?.();
  } catch (error) {
    message.textContent = authError(error);
  }
  return false;
}

export async function deleteJournalEvent(id, onDone) {
  if (!confirm("Delete this Events Journal entry?")) return;
  try {
    await apiJson(await apiFetch(`/api/journal-events/${encodeURIComponent(id)}`, { method: "DELETE" }));
    onDone?.();
  } catch (error) {
    state.adminJournalError = authError(error);
    onDone?.();
  }
}

export function editTrainEvent(id) {
  const event = state.adminTrainEvents.find((item) => item.id === id);
  const form = document.querySelector("#trainEventForm");
  if (!event || !form) return;
  setFormValues(form, event);
}

export function resetTrainEvent() {
  const form = document.querySelector("#trainEventForm");
  if (!form) return;
  form.reset();
  form.elements.id.value = "";
  form.elements.category.value = trainCategories[0];
  form.elements.active.checked = true;
  document.querySelector("#trainEventError").textContent = "";
}

export async function saveTrainEvent(event, onDone) {
  event.preventDefault();
  const form = event.target;
  const id = form.elements.id.value;
  const payload = Object.fromEntries(new FormData(form));
  payload.active = form.elements.active.checked;
  const message = document.querySelector("#trainEventError");
  message.textContent = "";
  try {
    await apiJson(
      await apiFetch(id ? `/api/train-events/${encodeURIComponent(id)}` : "/api/train-events", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    onDone?.();
  } catch (error) {
    message.textContent = authError(error);
  }
  return false;
}

export async function deleteTrainEvent(id, onDone) {
  if (!confirm("Delete this homepage train event?")) return;
  try {
    await apiJson(await apiFetch(`/api/train-events/${encodeURIComponent(id)}`, { method: "DELETE" }));
    onDone?.();
  } catch (error) {
    state.adminTrainError = authError(error);
    onDone?.();
  }
}

export function previewHangingCaptions(event) {
  const container = document.querySelector("#hangingCaptionFields");
  if (!container) return;
  container.innerHTML = Array.from(event.target.files)
    .map((file, index) => `<label>Photo ${index + 1} description<input type="text" maxlength="120" placeholder="One-line description" value="" required></label>`)
    .join("");
}

export async function saveHangingPhotoCaption(photoId, caption) {
  try {
    await apiJson(await apiFetch(`/api/hanging-photos/${encodeURIComponent(photoId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption }),
    }));
  } catch (error) {
    const message = document.querySelector("#hangingPhotoError");
    if (message) message.textContent = authError(error);
  }
}

export async function addHangingPhotos(event, onDone) {
  event.preventDefault();
  const form = event.target;
  const files = form.elements.photos.files;
  const error = document.querySelector("#hangingPhotoError");
  error.textContent = "";
  if (!files.length) {
    error.textContent = "Choose at least one photo.";
    return false;
  }
  try {
    const photos = new FormData();
    Array.from(files).forEach((file) => photos.append("photos", file));
    const captions = Array.from(document.querySelectorAll("#hangingCaptionFields input"))
      .map((input) => input.value.trim());
    photos.append("captions", JSON.stringify(captions));
    await apiJson(await apiFetch("/api/hanging-photos", { method: "POST", body: photos }));
    form.reset();
    const captionFields = document.querySelector("#hangingCaptionFields");
    if (captionFields) captionFields.innerHTML = "";
    await loadHangingPhotos();
    const rows = document.querySelector("#hangingPhotoRows");
    if (rows) rows.innerHTML = hangingRows();
    onDone?.();
  } catch (uploadError) {
    error.textContent = authError(uploadError);
  }
  return false;
}

export async function setHangingPhotoCrop(event, photoId) {
  const rect = event.currentTarget.getBoundingClientRect();
  const focusX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  const focusY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
  try {
    await apiJson(await apiFetch(`/api/hanging-photos/${encodeURIComponent(photoId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ focusX, focusY }),
    }));
    event.currentTarget.style.objectPosition = `${focusX}% ${focusY}%`;
  } catch (cropError) {
    const error = document.querySelector("#hangingPhotoError");
    if (error) error.textContent = authError(cropError);
  }
}

export async function deleteHangingPhoto(photoId, onDone) {
  if (!confirm("Remove this hanging gallery photo?")) return;
  try {
    await apiJson(await apiFetch(`/api/hanging-photos/${encodeURIComponent(photoId)}`, { method: "DELETE" }));
    await loadHangingPhotos();
    const rows = document.querySelector("#hangingPhotoRows");
    if (rows) rows.innerHTML = hangingRows();
    onDone?.();
  } catch (deleteError) {
    const error = document.querySelector("#hangingPhotoError");
    if (error) error.textContent = authError(deleteError);
  }
}
