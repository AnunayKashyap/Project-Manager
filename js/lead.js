// FILE: js/lead.js
import { auth, db } from './firebase.js';
import { 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function initLead() {
    console.log("Initializing Lead Dashboard...");
    const user = auth.currentUser;
    if (!user) return;

    await loadAssignedProjects(user.uid);
    await loadMembers();
    await loadPendingApprovals(user.uid); // NEW FUNCTION
    setupEventListeners();
}

// 1. Load Projects (Existing)
async function loadAssignedProjects(leadId) {
    const projSelect = document.getElementById('lead-project-select');
    projSelect.innerHTML = '<option value="">Select Project</option>';

    try {
        const q = query(collection(db, "projects"), where("leadId", "==", leadId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            projSelect.innerHTML = '<option value="">No Projects Assigned</option>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const proj = doc.data();
            const option = document.createElement("option");
            option.value = doc.id; 
            option.textContent = proj.name;
            projSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Error loading projects:", error);
    }
}

// 2. Load Members (Existing)
async function loadMembers() {
    const memSelect = document.getElementById('lead-member-select');
    memSelect.innerHTML = '<option value="">Select Team Member</option>';
    try {
        const q = query(collection(db, "users"), where("role", "==", "member"));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            const user = doc.data();
            const option = document.createElement("option");
            option.value = doc.id; 
            option.textContent = user.name;
            memSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Error loading members:", error);
    }
}

// 3. Assign Task Listener (Existing)
function setupEventListeners() {
    const form = document.getElementById('assign-task-form');
    // Remove old listener to prevent duplicates if init runs twice
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);

    newForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const projectId = document.getElementById('lead-project-select').value;
        const assignedTo = document.getElementById('lead-member-select').value;
        const description = document.getElementById('task-desc').value;
        const user = auth.currentUser;

        const projSelect = document.getElementById('lead-project-select');
        const projectName = projSelect.options[projSelect.selectedIndex].text;
        
        const memSelect = document.getElementById('lead-member-select');
        const memberName = memSelect.options[memSelect.selectedIndex].text;

        if (!projectId || !assignedTo) return;

        try {
            await addDoc(collection(db, "tasks"), {
                projectId, projectName, assignedTo, assignedToName: memberName,
                assignedBy: user.uid, description,
                status: "pending", dailyUpdate: "",
                createdAt: new Date(), date: new Date().toLocaleDateString()
            });
            alert("Task Assigned Successfully!");
            newForm.reset();
        } catch (error) {
            console.error("Error creating task:", error);
            alert("Failed to assign task.");
        }
    });
}

// 4. Load Pending Approvals (NEW)
async function loadPendingApprovals(leadId) {
    const tbody = document.getElementById('lead-review-list');
    const noMsg = document.getElementById('no-reviews-msg');
    tbody.innerHTML = '';

    try {
        // Query: Assigned By ME AND status == 'completed_today'
        const q = query(
            collection(db, "tasks"), 
            where("assignedBy", "==", leadId),
            where("status", "==", "completed_today")
        );
        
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
                    <em style="color:blue;">Update: ${task.dailyUpdate}</em>
                </td>
                <td>
                    <button class="approve-btn" data-id="${taskId}" style="background: #28a745; color: white; border: none; padding: 8px; cursor: pointer;">
                        ★ Approve
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Add Listeners
        document.querySelectorAll('.approve-btn').forEach(btn => {
            btn.addEventListener('click', handleApproveTask);
        });

    } catch (error) {
        console.error("Error loading reviews:", error);
    }
}

// 5. Handle Approval (NEW)
async function handleApproveTask(e) {
    const taskId = e.target.getAttribute('data-id');
    if (!confirm("Approve this work? It will be sent to the Admin.")) return;

    try {
        const taskRef = doc(db, "tasks", taskId);
        await updateDoc(taskRef, {
            status: "approved"
        });

        alert("Task Approved!");
        e.target.closest('tr').remove(); // Remove from UI

        const tbody = document.getElementById('lead-review-list');
        if (tbody.children.length === 0) {
            document.getElementById('no-reviews-msg').style.display = 'block';
        }

    } catch (error) {
        console.error("Error approving:", error);
        alert("Error approving task.");
    }
}