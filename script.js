"use strict";
const $ = (id) => document.getElementById(id);
const KEY = "cms.contacts", THEME = "cms.theme";
const titles = { all: "All contacts", favorites: "Favorites", Family: "Family", Friends: "Friends", Work: "Work" };

const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
let contacts = load(KEY, []);
let filter = "all", photoData = "", editingId = null, deleteId = null;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(contacts)); }
  catch { toast("Storage is full. Try a smaller photo."); }
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
let toastTimer;
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200); }

/* ---------- Render ---------- */
function render() {
  const q = $("search").value.trim().toLowerCase();
  const qDigits = q.replace(/\D/g, "");
  let list = contacts.filter((c) => {
    if (filter === "favorites" ? !c.favorite : filter !== "all" && c.category !== filter) return false;
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || (qDigits && c.phone.replace(/\D/g, "").includes(qDigits)) || c.phone.toLowerCase().includes(q);
  });
  list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }) * ($("sort").value === "za" ? -1 : 1));

  $("grid").innerHTML = list.map((c) => `
    <article class="card" data-id="${c.id}">
      <button class="star ${c.favorite ? "on" : ""}" data-act="fav" aria-label="Toggle favorite">${c.favorite ? "★" : "☆"}</button>
      <div class="card-top">
        <div class="avatar" style="${c.photo ? `background-image:url('${c.photo}')` : ""}">${c.photo ? "" : esc(initials(c.name))}</div>
        <div><h3>${esc(c.name)}</h3><span class="tag">${esc(c.category)}</span></div>
      </div>
      <div class="info">
        <span>📞 <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></span>
        ${c.email ? `<span>✉️ <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></span>` : ""}
        ${c.address ? `<span>📍 ${esc(c.address)}</span>` : ""}
      </div>
      <div class="card-actions">
        <button data-act="edit">Edit</button>
        <button class="del" data-act="del">Delete</button>
      </div>
    </article>`).join("");

  $("empty").hidden = list.length > 0;
  $("total").textContent = contacts.length;
  $("shown").textContent = list.length;
  $("title").textContent = titles[filter];
  $("c-all").textContent = contacts.length;
  $("c-favorites").textContent = contacts.filter((c) => c.favorite).length;
  ["Family", "Friends", "Work"].forEach((k) => ($("c-" + k).textContent = contacts.filter((c) => c.category === k).length));
}

/* ---------- Validation ---------- */
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const phoneOk = (v) => /^\+?[\d\s\-().]+$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15;
function setErr(field, msg) { $("e-" + field).textContent = msg; $(field).classList.toggle("bad", !!msg); return !msg; }
function validate() {
  const name = $("name").value.trim(), phone = $("phone").value.trim(), email = $("email").value.trim();
  const a = setErr("name", name ? "" : "Enter a full name.");
  const b = setErr("phone", !phone ? "Enter a phone number." : phoneOk(phone) ? "" : "Use 7–15 digits. You can include +, spaces, dashes or brackets.");
  const c = setErr("email", !email || emailOk(email) ? "" : "Enter a valid email like name@example.com.");
  return a && b && c;
}

/* ---------- Form ---------- */
function setPreview(name = "") {
  const p = $("preview");
  p.style.backgroundImage = photoData ? `url('${photoData}')` : "";
  p.textContent = photoData ? "" : name.trim() ? initials(name) : "?";
}
function openForm(id = null) {
  editingId = id;
  const c = contacts.find((x) => x.id === id);
  $("form").reset();
  ["name", "phone", "email"].forEach((f) => setErr(f, ""));
  $("formTitle").textContent = c ? "Edit contact" : "Add contact";
  $("name").value = c?.name || ""; $("phone").value = c?.phone || ""; $("email").value = c?.email || "";
  $("address").value = c?.address || ""; $("category").value = c?.category || (["Family", "Friends", "Work"].includes(filter) ? filter : "Friends");
  $("fav").checked = c ? c.favorite : filter === "favorites";
  photoData = c?.photo || "";
  setPreview($("name").value);
  $("formDlg").showModal();
  $("name").focus();
}
function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = 200, cv = document.createElement("canvas"); cv.width = cv.height = s;
      const m = Math.min(img.width, img.height), sx = (img.width - m) / 2, sy = (img.height - m) / 2;
      cv.getContext("2d").drawImage(img, sx, sy, m, m, 0, 0, s, s);
      URL.revokeObjectURL(url); resolve(cv.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}

$("photo").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try { photoData = await resizeImage(f); setPreview($("name").value); }
  catch { toast("That file is not a valid image."); }
  e.target.value = "";
});
$("removePhoto").addEventListener("click", () => { photoData = ""; setPreview($("name").value); });
$("name").addEventListener("input", () => { if (!photoData) setPreview($("name").value); });
$("cancel").addEventListener("click", () => $("formDlg").close());

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;
  const data = {
    name: $("name").value.trim(), phone: $("phone").value.trim(), email: $("email").value.trim(),
    address: $("address").value.trim(), category: $("category").value, favorite: $("fav").checked, photo: photoData,
  };
  if (editingId) { contacts = contacts.map((c) => (c.id === editingId ? { ...c, ...data } : c)); toast("Contact updated"); }
  else { contacts.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...data }); toast("Contact added"); }
  save(); render(); $("formDlg").close();
});

/* ---------- Card actions ---------- */
$("grid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-act]"); if (!btn) return;
  const id = btn.closest(".card").dataset.id, c = contacts.find((x) => x.id === id);
  if (btn.dataset.act === "fav") { c.favorite = !c.favorite; save(); render(); }
  else if (btn.dataset.act === "edit") openForm(id);
  else { deleteId = id; $("delMsg").textContent = `${c.name} will be removed permanently. This can't be undone.`; $("delDlg").showModal(); }
});
$("delNo").addEventListener("click", () => $("delDlg").close());
$("delYes").addEventListener("click", () => {
  contacts = contacts.filter((c) => c.id !== deleteId);
  save(); render(); $("delDlg").close(); toast("Contact deleted");
});

/* ---------- Nav, search, sort ---------- */
$("nav").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  filter = b.dataset.filter;
  document.querySelectorAll("#nav button").forEach((x) => x.classList.toggle("active", x === b));
  closeMenu(); render();
});
$("search").addEventListener("input", render);
$("sort").addEventListener("change", render);
$("addBtn").addEventListener("click", () => openForm());
const closeMenu = () => { $("sidebar").classList.remove("open"); $("scrim").classList.remove("show"); };
$("menuBtn").addEventListener("click", () => { $("sidebar").classList.add("open"); $("scrim").classList.add("show"); });
$("scrim").addEventListener("click", closeMenu);
[$("formDlg"), $("delDlg")].forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

/* ---------- Theme ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $("themeIco").textContent = t === "dark" ? "☀️" : "🌙";
  $("themeTxt").textContent = t === "dark" ? "Light mode" : "Dark mode";
}
applyTheme(localStorage.getItem(THEME) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("themeBtn").addEventListener("click", () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME, t); applyTheme(t);
});

render();
