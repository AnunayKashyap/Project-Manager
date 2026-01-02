// FILE: js/roles.js
import { initAdmin } from './admin.js'; 
import { initLead } from './lead.js'; 
import { initMember } from './member.js'; // IMPORT THIS

function hideAllSections() {
    document.getElementById('admin-section').style.display = 'none';
    document.getElementById('lead-section').style.display = 'none';
    document.getElementById('member-section').style.display = 'none';
    document.getElementById('sales-section').style.display = 'none';
    document.getElementById('loading-msg').style.display = 'none';
}

export function applyRoleUI(role) {
    hideAllSections();

    if (role === 'admin') {
        document.getElementById('admin-section').style.display = 'block';
        initAdmin();
    } 
    else if (role === 'lead') {
        document.getElementById('lead-section').style.display = 'block';
        initLead();
    } 
    else if (role === 'member') {
        document.getElementById('member-section').style.display = 'block';
        initMember(); // TRIGGER MEMBER LOGIC
    } 
    else if (role === 'sales') {
        document.getElementById('sales-section').style.display = 'block';
    } 
}