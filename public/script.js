// public/script.js
const API_URL = "/api/employees";

document.addEventListener("DOMContentLoaded", () => {
  initForm();
  fetchEmployees();
});

function initForm() {
  const form = document.getElementById("employeeForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.disabled = true;

    const employee = {
      name: document.getElementById("name").value.trim(),
      department: document.getElementById("department").value.trim(),
      email: document.getElementById("email").value.trim(),
      designation: document.getElementById("designation").value.trim(),
      // convert salary to number if provided, else undefined
      salary: parseSalary(document.getElementById("salary").value),
    };

    // basic validation
    if (!employee.name || !employee.department || !employee.email) {
      alert("Please fill name, department and email.");
      submitBtn.disabled = false;
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employee),
      });

      // try to parse JSON safely
      let data = null;
      try { data = await res.json(); } catch (_) { /* non-json response */ }

      if (res.ok) {
        alert("✅ Employee added successfully!");
        form.reset();
        fetchEmployees();
      } else {
        // show message from server if available, else generic message
        const errMsg = (data && (data.error || data.message)) || `Server returned ${res.status}`;
        alert("❌ " + errMsg);
      }
    } catch (err) {
      console.error("Request failed:", err);
      alert("❌ Network or server error. Check console for details.");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

function parseSalary(val) {
  const trimmed = (val || "").toString().trim();
  if (trimmed === "") return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

async function fetchEmployees() {
  const tbody = document.getElementById("employeeBody");
  tbody.innerHTML = `<tr><td colspan="6" class="text-center">Loading…</td></tr>`;

  try {
    const res = await fetch(API_URL);
    if (!res.ok) {
      const txt = await safeText(res);
      tbody.innerHTML = `<tr><td colspan="6" class="text-danger text-center">Failed to load: ${res.status} ${txt}</td></tr>`;
      return;
    }

    const employees = await res.json();
    if (!Array.isArray(employees) || employees.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center">No employees found.</td></tr>`;
      return;
    }

    tbody.innerHTML = "";
    employees.forEach((emp) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(emp.name || "")}</td>
        <td>${escapeHtml(emp.department || "")}</td>
        <td>${escapeHtml(emp.email || "")}</td>
        <td>${escapeHtml(emp.designation || "-")}</td>
        <td>${emp.salary != null ? escapeHtml(String(emp.salary)) : "-"}</td>
        <td>
          <button class="btn btn-danger btn-sm" data-id="${emp._id}">Delete</button>
        </td>
      `;
      const delBtn = tr.querySelector("button");
      delBtn.addEventListener("click", () => deleteEmployee(emp._id));
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("fetchEmployees error:", err);
    tbody.innerHTML = `<tr><td colspan="6" class="text-danger text-center">Network error — check console.</td></tr>`;
  }
}

async function deleteEmployee(id) {
  if (!id) return alert("Invalid id");
  if (!confirm("Are you sure you want to delete this employee?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (res.ok) {
      alert((data && data.message) || "🗑️ Employee deleted!");
      fetchEmployees();
    } else {
      const errMsg = (data && (data.error || data.message)) || `Server returned ${res.status}`;
      alert("❌ " + errMsg);
    }
  } catch (err) {
    console.error("deleteEmployee error:", err);
    alert("❌ Network or server error. Check console for details.");
  }
}

/* Utility helpers */
function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function safeText(res) {
  try { return await res.text(); } catch { return ""; }
}
