// FILE: js/admin.js
import { db } from './firebase.js';
import { 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Initialize Admin Dashboard
export async function initAdmin() {
    console.log("Initializing Admin Dashboard...");
    await loadLeadsForDropdown();
    await loadProjects();
    await loadVerificationQueue(); // NEW FUNCTION
    setupEventListeners();
}

// 1. Load Leads (Existing)
async function loadLeadsForDropdown() {
    const leadSelect = document.getElementById('proj-lead-select');
    leadSelect.innerHTML = '<option value="">Select Project Lead</option>';
    try {
        const q = query(collection(db, "users"), where("role", "==", "lead"));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            const user = doc.data();
            const option = document.createElement("option");
            option.value = doc.id; 
            option.textContent = user.name;
            leadSelect.appendChild(option);
        });
    } catch (error) { console.error("Error loading leads:", error); }
}

// 2. Load Projects (Existing)
async function loadProjects() {
    const tbody = document.getElementById('admin-project-list');
    tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
    try {
        const querySnapshot = await getDocs(collection(db, "projects"));
        tbody.innerHTML = ''; 
        if (querySnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="5">No projects found.</td></tr>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const proj = doc.data();
            const row = `<tr><td>${proj.name}</td><td>${proj.client}</td><td>${proj.category}</td><td>${proj.leadName}</td><td>${proj.status}</td></tr>`;
            tbody.innerHTML += row;
        });
    } catch (error) { console.error("Error loading projects:", error); }
}

// 3. Create Project Listener (Existing)
function setupEventListeners() {
    const form = document.getElementById('create-project-form');
    // Clone to prevent duplicate listeners
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);

    newForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('proj-name').value;
        const client = document.getElementById('proj-client').value;
        const category = document.getElementById('proj-category').value;
        const leadId = document.getElementById('proj-lead-select').value;
        const leadSelect = document.getElementById('proj-lead-select');
        const leadName = leadSelect.options[leadSelect.selectedIndex].text;

        if (!leadId) { alert("Select a Lead"); return; }

        try {
            await addDoc(collection(db, "projects"), {
                name, client, category, leadId, leadName, status: "Active", createdAt: new Date()
            });
            alert("Project Created!");
            newForm.reset();
            loadProjects();
        } catch (error) { console.error("Error adding project:", error); }
    });
}

// 4. Load Verification Queue (NEW)
async function loadVerificationQueue() {
    const tbody = document.getElementById('admin-verify-list');
    const noMsg = document.getElementById('no-verify-msg');
    tbody.innerHTML = '';

    try {
        // Query tasks where status == 'approved'
        const q = query(collection(db, "tasks"), where("status", "==", "approved"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            noMsg.style.display = 'block';
            return;
        }

        querySnapshot.forEach((docSnap) => {
            const task = docSnap.data();
            const taskId = docSnap.id;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${task.projectName}</td>
                <td>${task.assignedToName}</td>
                <td>
                    <strong>Task:</strong> ${task.description}<br>
                    <em style="color:green;">Update: ${task.dailyUpdate}</em>
                </td>
                <td>
                    <button class="verify-btn" data-id="${taskId}" style="background: #007bff; color: white; border: none; padding: 8px; cursor: pointer;">
                        ✅ Verify & Close
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Add Listeners
        document.querySelectorAll('.verify-btn').forEach(btn => {
            btn.addEventListener('click', handleVerifyTask);
        });

    } catch (error) {
        console.error("Error loading verification queue:", error);
    }
}

// 5. Handle Verification (NEW)
async function handleVerifyTask(e) {
    const taskId = e.target.getAttribute('data-id');
    if (!confirm("Verify this task is complete? This is the final step.")) return;

    try {
        const taskRef = doc(db, "tasks", taskId);
        await updateDoc(taskRef, {
            status: "verified"
        });

        alert("Task Verified!");
        e.target.closest('tr').remove();

        const tbody = document.getElementById('admin-verify-list');
        if (tbody.children.length === 0) {
            document.getElementById('no-verify-msg').style.display = 'block';
        }

    } catch (error) {
        console.error("Error verifying:", error);
        alert("Error verifying task.");
    }
}