/**
 * Core Application State & Router
 */

// Initial Seed Data if LocalStorage is empty
const DEFAULT_LMS_STATE = {
  activeRole: 'STUDENT',
  activeCourseId: 'crs_fullstack_101',
  activeLessonId: 'les_2_2',
  users: [
    { id: 'usr_student_1', name: 'Alex Rivera', email: 'alex@example.com', role: 'STUDENT', avatar: '👨‍🎓', status: 'ACTIVE', lastActive: 'Just now' },
    { id: 'usr_student_2', name: 'Jordan Lee', email: 'jordan@example.com', role: 'STUDENT', avatar: '🧑‍💻', status: 'ACTIVE', lastActive: '6 days ago', score: 45, isAtRisk: true, riskReason: 'Score 45% (below 60% threshold) and inactive for 6 days' },
    { id: 'usr_teacher_1', name: 'Prof. Sarah Jenkins', email: 'sarah.jenkins@univ.edu', role: 'TEACHER', avatar: '👩‍🏫', status: 'ACTIVE', lastActive: 'Today' },
    { id: 'usr_admin_1', name: 'Admin Marcus Vance', email: 'admin@lmsplatform.io', role: 'ADMIN', avatar: '🛡️', status: 'ACTIVE', lastActive: 'Today' }
  ],
  course: {
    id: 'crs_fullstack_101',
    title: 'Full-Stack Web Engineering Mastery',
    category: 'Software Engineering',
    instructor: 'Prof. Sarah Jenkins',
    modules: [
      {
        id: 'mod_1',
        title: 'Module 1: Architecture & Data Modeling',
        lessons: [
          { id: 'les_1_1', title: 'Modern System Architecture', type: 'VIDEO', completed: true, duration: '12 mins' },
          { id: 'les_1_2', title: 'PostgreSQL Schema & Indexing (PDF)', type: 'PDF', completed: true, duration: '15 mins' },
          { id: 'les_1_3', title: 'Checkpoint Quiz: Database Architecture', type: 'QUIZ', completed: true, duration: '10 mins', score: 100 }
        ]
      },
      {
        id: 'mod_2',
        title: 'Module 2: Building Core Features & APIs',
        lessons: [
          { id: 'les_2_1', title: 'Role-Based Dashboard Design', type: 'VIDEO', completed: true, duration: '18 mins' },
          { id: 'les_2_2', title: 'Assignment: Implement Role Guard Middleware', type: 'ASSIGNMENT', completed: false, duration: '45 mins', dueDate: 'Tomorrow 11:59 PM' },
          { id: 'les_2_3', title: 'Module 2 Final Comprehensive Quiz', type: 'QUIZ', completed: false, duration: '15 mins' }
        ]
      }
    ]
  },
  gradingQueue: [
    {
      id: 'sub_101',
      studentName: 'Jordan Lee',
      assignmentTitle: 'Assignment: Implement Role Guard Middleware',
      submittedAt: '2 days ago',
      status: 'NEEDS_GRADING',
      score: null,
      feedback: null
    },
    {
      id: 'sub_102',
      studentName: 'Alex Rivera',
      assignmentTitle: 'Module 1 Checkpoint Report',
      submittedAt: 'Yesterday',
      status: 'GRADED',
      score: 95,
      feedback: 'Outstanding architectural schema diagrams. Spot-on cascading delete rules.'
    }
  ],
  auditLogs: [
    { time: '10 mins ago', action: 'QUIZ_COMPLETED', user: 'Alex Rivera', detail: 'Passed Database Architecture Quiz (100%)' },
    { time: '1 hour ago', action: 'ASSIGNMENT_SUBMITTED', user: 'Jordan Lee', detail: 'Uploaded Role Guard Middleware' },
    { time: '3 hours ago', action: 'COURSE_UPDATED', user: 'Prof. Sarah Jenkins', detail: 'Added lesson 2.3 Quiz' }
  ]
};

// Load or Initialize State
function getAppState() {
  const saved = localStorage.getItem('APEX_LMS_STATE');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { console.error(e); }
  }
  saveAppState(DEFAULT_LMS_STATE);
  return DEFAULT_LMS_STATE;
}

function saveAppState(state) {
  localStorage.setItem('APEX_LMS_STATE', JSON.stringify(state));
}

function resetLmsData() {
  localStorage.removeItem('APEX_LMS_STATE');
  saveAppState(DEFAULT_LMS_STATE);
  location.reload();
}

// Calculate Progress
function calculateProgress() {
  const state = getAppState();
  let total = 0;
  let done = 0;
  state.course.modules.forEach(m => {
    m.lessons.forEach(l => {
      total++;
      if (l.completed) done++;
    });
  });
  return Math.round((done / total) * 100);
}

// Navigation & Role Switching
function switchRole(role) {
  const state = getAppState();
  state.activeRole = role;
  saveAppState(state);
  updateHeaderAndNav();

  if (role === 'STUDENT') {
    renderStudentDashboard();
  } else if (role === 'TEACHER') {
    renderTeacherDashboard();
  } else if (role === 'ADMIN') {
    renderAdminDashboard();
  }
}

function updateHeaderAndNav() {
  const state = getAppState();
  const role = state.activeRole;
  const nav = document.getElementById('sidebar-nav');
  const roleSelector = document.getElementById('role-selector');
  const avatar = document.getElementById('current-avatar');
  const userName = document.getElementById('current-user-name');
  const userRole = document.getElementById('current-user-role');

  if (roleSelector) roleSelector.value = role;

  if (role === 'STUDENT') {
    avatar.textContent = '👨‍🎓';
    userName.textContent = 'Alex Rivera';
    userRole.textContent = 'Student';
    nav.innerHTML = `
      <li><a class="nav-link active" onclick="renderStudentDashboard()"><span style="font-size: 16px;">📊</span> Dashboard</a></li>
      <li><a class="nav-link" onclick="openLessonPlayer('les_2_2')"><span style="font-size: 16px;">📖</span> Current Lesson</a></li>
      <li><a class="nav-link" onclick="openCertificateModal()"><span style="font-size: 16px;">🏆</span> Certificate</a></li>
    `;
  } else if (role === 'TEACHER') {
    avatar.textContent = '👩‍🏫';
    userName.textContent = 'Prof. Sarah Jenkins';
    userRole.textContent = 'Lead Instructor';
    nav.innerHTML = `
      <li><a class="nav-link active" onclick="renderTeacherDashboard()"><span style="font-size: 16px;">🚨</span> At-Risk Triage</a></li>
      <li><a class="nav-link" onclick="renderGradingQueue()"><span style="font-size: 16px;">📝</span> Grading Queue</a></li>
      <li><a class="nav-link" onclick="renderCourseEditor()"><span style="font-size: 16px;">📚</span> Course Editor</a></li>
    `;
  } else if (role === 'ADMIN') {
    avatar.textContent = '🛡️';
    userName.textContent = 'Marcus Vance';
    userRole.textContent = 'System Administrator';
    nav.innerHTML = `
      <li><a class="nav-link active" onclick="renderAdminDashboard()"><span style="font-size: 16px;">📈</span> Platform Pulse</a></li>
      <li><a class="nav-link" onclick="renderUserManagement()"><span style="font-size: 16px;">👥</span> User Management</a></li>
      <li><a class="nav-link" onclick="renderAuditLogs()"><span style="font-size: 16px;">📋</span> Audit Trail</a></li>
    `;
  }
}

// Modal Helper
function openModal(htmlContent) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-overlay" onclick="closeModal(event)">
      <div class="modal-content" onclick="event.stopPropagation()">
        ${htmlContent}
      </div>
    </div>
  `;
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.innerHTML = '';
}

// Global App Initialization
window.addEventListener('DOMContentLoaded', () => {
  updateHeaderAndNav();
  const state = getAppState();
  if (state.activeRole === 'STUDENT') renderStudentDashboard();
  else if (state.activeRole === 'TEACHER') renderTeacherDashboard();
  else renderAdminDashboard();
});
