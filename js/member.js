// FILE: js/member.js
import { auth, db } from './firebase.js';
import { 
    collection, 
    getDocs, 
    query, 
    where, 
    doc, 
    updateDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function initMember() {
    console.log("Initializing Member Dashboard...");
    const user = auth.currentUser;
    if (!user) return;

    await loadMyTasks(user.uid);
}

// 1. Load Tasks assigned to Current User
async function loadMyTasks(userId) {
    const tbody = document.getElementById('member-task-list');
    const noTasksMsg = document.getElementById('no-tasks-msg');
    tbody.innerHTML = '';

    try {
        // Query: assignedTo == ME AND status == 'pending'
        const q = query(
            collection(db, "tasks"), 
            where("assignedTo", "==", userId),
            where("status", "==", "pending") 
        );
        
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            noTasksMsg.style.display = 'block';
            return;
        }

        querySnapshot.forEach((docSnap) => {
            const task = docSnap.data();
            const taskId = docSnap.id;
            
            // Create Table Row
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${task.projectName}</strong></td>
                <td>${task.description}</td>
                <td>
                    <textarea id="note-${taskId}" placeholder="What did you do today?" style="width:90%; height:50px;"></textarea>
                </td>
                <td>
                    <button class="complete-btn" data-id="${taskId}" style="background: #28a745; color: white; border: none; padding: 8px; cursor: pointer;">
                        ✅ Done
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Add Event Listeners to buttons (Dynamic content)
        document.querySelectorAll('.complete-btn').forEach(btn => {
            btn.addEventListener('click', handleCompleteTask);
        });

    } catch (error) {
        console.error("Error loading tasks:", error);
    }
}

// 2. Handle Task Completion
async function handleCompleteTask(e) {
    const taskId = e.target.getAttribute('data-id');
    const noteInput = document.getElementById(`note-${taskId}`);
    const note = noteInput.value.trim();

    if (!note) {
        alert("Please write a brief note about what you did.");
        return;
    }

    if (!confirm("Mark this task as completed for today?")) return;

    try {
        const taskRef = doc(db, "tasks", taskId);
        
        // Update Firestore
        await updateDoc(taskRef, {
            dailyUpdate: note,
            status: "completed_today",
            updatedAt: new Date()
        });

        alert("Good job! Update sent to Team Lead.");
        
        // Remove row from table visually
        e.target.closest('tr').remove();
        
        // Check if list is empty
        const tbody = document.getElementById('member-task-list');
        if (tbody.children.length === 0) {
            document.getElementById('no-tasks-msg').style.display = 'block';
        }

    } catch (error) {
        console.error("Error updating task:", error);
        alert("Error updating task.");
    }
}