/**
 * Teacher Experience & Intervention Triage
 * Golden Rule #2: "Teachers know who needs help."
 */

function renderTeacherDashboard() {
  const state = getAppState();
  const viewport = document.getElementById('app-viewport');
  document.getElementById('view-title').textContent = 'Instructor Command Center';
  document.getElementById('view-subtitle').textContent = 'At-risk student alerts, grading workflows, and cohort interventions.';

  const atRiskStudents = state.users.filter(u => u.role === 'STUDENT' && u.isAtRisk);
  const pendingGrading = state.gradingQueue.filter(g => g.status === 'NEEDS_GRADING');

  viewport.innerHTML = `
    <!-- Top KPI Grid -->
    <div class="grid-cards">
      <div class="card" style="border-left: 4px solid var(--danger);">
        <div class="card-title">
          <span>🚨 Students Needing Help</span>
          <span class="pill pill-danger">${atRiskStudents.length} Flagged</span>
        </div>
        <div style="font-size: 28px; font-weight: 800; color: var(--danger); margin: 6px 0;">${atRiskStudents.length}</div>
        <p style="font-size: 12px; color: var(--slate-500);">Triggered by low scores (&lt;60%) or inactivity (&gt;5 days)</p>
      </div>

      <div class="card" style="border-left: 4px solid var(--warning);">
        <div class="card-title">
          <span>📝 Pending Grading</span>
          <span class="pill pill-warning">${pendingGrading.length} Submissions</span>
        </div>
        <div style="font-size: 28px; font-weight: 800; color: var(--warning); margin: 6px 0;">${pendingGrading.length}</div>
        <p style="font-size: 12px; color: var(--slate-500);">Awaiting instructor review and feedback</p>
      </div>

      <div class="card" style="border-left: 4px solid var(--success);">
        <div class="card-title">
          <span>🎓 Cohort Average</span>
          <span class="pill pill-success">ON TRACK</span>
        </div>
        <div style="font-size: 28px; font-weight: 800; color: var(--success); margin: 6px 0;">84.2%</div>
        <p style="font-size: 12px; color: var(--slate-500);">Median time to lesson completion: 2.1 days</p>
      </div>
    </div>

    <!-- At-Risk Triage Table -->
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-title">
        <span>🚨 At-Risk Student Triage (Intervene Early)</span>
        <span style="font-size: 12px; color: var(--slate-500);">Auto-calculated hourly</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Status / Reason</th>
              <th>Current Avg</th>
              <th>Last Active</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${atRiskStudents.map(student => `
              <tr>
                <td>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 18px;">${student.avatar}</span>
                    <div>
                      <strong>${student.name}</strong>
                      <span style="display: block; font-size: 11px; color: var(--slate-500);">${student.email}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="pill pill-danger">${student.riskReason}</span>
                </td>
                <td><strong style="color: var(--danger);">${student.score || 45}%</strong></td>
                <td>${student.lastActive}</td>
                <td>
                  <button class="btn btn-primary" style="padding: 4px 10px; font-size: 11.5px;" onclick="sendStudentNudge('${student.name}')">
                    💬 Send Nudge Email
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Quick Grading Queue -->
    <div class="card">
      <div class="card-title">
        <span>📝 Urgent Submissions Awaiting Feedback</span>
        <button class="btn btn-secondary" onclick="renderGradingQueue()">View All (${state.gradingQueue.length})</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Assignment</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${state.gradingQueue.map(item => `
              <tr>
                <td><strong>${item.studentName}</strong></td>
                <td>${item.assignmentTitle}</td>
                <td>${item.submittedAt}</td>
                <td>
                  <span class="pill ${item.status === 'NEEDS_GRADING' ? 'pill-warning' : 'pill-success'}">
                    ${item.status === 'NEEDS_GRADING' ? 'Needs Grading' : `Graded: ${item.score}/100`}
                  </span>
                </td>
                <td>
                  <button class="btn ${item.status === 'NEEDS_GRADING' ? 'btn-primary' : 'btn-secondary'}" style="padding: 4px 10px; font-size: 11.5px;" onclick="openGradeModal('${item.id}')">
                    ${item.status === 'NEEDS_GRADING' ? 'Grade Now' : 'Edit Grade'}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderGradingQueue() {
  const state = getAppState();
  const viewport = document.getElementById('app-viewport');
  document.getElementById('view-title').textContent = 'Grading & Rubric Center';
  document.getElementById('view-subtitle').textContent = 'Review submitted files, provide constructive feedback, and log grades.';

  viewport.innerHTML = `
    <div style="margin-bottom: 16px;">
      <button class="btn btn-secondary" onclick="renderTeacherDashboard()">← Back to Overview</button>
    </div>

    <div class="card">
      <div class="card-title">
        <span>All Student Submissions</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Assignment</th>
              <th>Submitted</th>
              <th>Score</th>
              <th>Feedback</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${state.gradingQueue.map(item => `
              <tr>
                <td><code>${item.id}</code></td>
                <td><strong>${item.studentName}</strong></td>
                <td>${item.assignmentTitle}</td>
                <td>${item.submittedAt}</td>
                <td>${item.score !== null ? `<strong>${item.score} / 100</strong>` : '<span style="color: var(--slate-400);">—</span>'}</td>
                <td style="max-width: 250px; font-size: 12px; color: var(--slate-600);">${item.feedback || 'None'}</td>
                <td>
                  <button class="btn btn-primary" style="padding: 4px 10px; font-size: 11.5px;" onclick="openGradeModal('${item.id}')">
                    Grade / Edit
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openGradeModal(submissionId) {
  const state = getAppState();
  const item = state.gradingQueue.find(g => g.id === submissionId);
  if (!item) return;

  openModal(`
    <h3 style="font-size: 18px; font-weight: 700; color: var(--slate-900); margin-bottom: 6px;">Grade Submission: ${item.studentName}</h3>
    <p style="font-size: 12.5px; color: var(--slate-500); margin-bottom: 16px;">${item.assignmentTitle}</p>

    <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 6px; padding: 12px; margin-bottom: 16px;">
      <span style="font-size: 12px; font-weight: 600; color: var(--slate-700);">Submitted File Attachment:</span>
      <div style="display: flex; align-items: center; gap: 8px; margin-top: 6px;">
        <span>📄</span>
        <a href="#" onclick="alert('Viewing student PDF submission preview.'); return false;" style="font-size: 13px; color: var(--primary); font-weight: 600;">
          solution_submission.pdf (1.2MB)
        </a>
      </div>
    </div>

    <div style="margin-bottom: 14px;">
      <label style="display: block; font-size: 12.5px; font-weight: 600; color: var(--slate-700); margin-bottom: 4px;">Score (out of 100):</label>
      <input type="number" id="grade-score-input" min="0" max="100" value="${item.score !== null ? item.score : 88}" style="width: 100%; padding: 8px 10px; border: 1px solid var(--slate-300); border-radius: 6px; font-size: 14px; font-weight: 700;">
    </div>

    <div style="margin-bottom: 18px;">
      <label style="display: block; font-size: 12.5px; font-weight: 600; color: var(--slate-700); margin-bottom: 4px;">Feedback & Teacher Remarks:</label>
      <textarea id="grade-feedback-input" rows="3" style="width: 100%; padding: 8px 10px; border: 1px solid var(--slate-300); border-radius: 6px; font-size: 13px;">${item.feedback || 'Great structure and clean code. Well done handling error states!'}</textarea>
    </div>

    <div style="display: flex; justify-content: flex-end; gap: 10px;">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="saveGrade('${item.id}')">✔ Save & Notify Student</button>
    </div>
  `);
}

function saveGrade(submissionId) {
  const score = parseFloat(document.getElementById('grade-score-input').value);
  const feedback = document.getElementById('grade-feedback-input').value;

  const state = getAppState();
  const item = state.gradingQueue.find(g => g.id === submissionId);
  if (item) {
    item.score = score;
    item.feedback = feedback;
    item.status = 'GRADED';
    saveAppState(state);
  }

  closeModal();
  renderTeacherDashboard();
  alert('Grade recorded successfully and student notified via in-app alert!');
}

function sendStudentNudge(studentName) {
  alert(`Automated Intervention Email sent to ${studentName}:\n"Hi ${studentName}, your instructor noticed you have been inactive this week. Let us know if you need help with the recent lessons!"`);
}

function renderCourseEditor() {
  const state = getAppState();
  const viewport = document.getElementById('app-viewport');
  document.getElementById('view-title').textContent = 'Course Curriculum Editor';
  document.getElementById('view-subtitle').textContent = 'Organize modules, upload video lectures, and attach PDF resources.';

  viewport.innerHTML = `
    <div style="margin-bottom: 16px;">
      <button class="btn btn-secondary" onclick="renderTeacherDashboard()">← Back to Dashboard</button>
    </div>

    <div class="card">
      <div class="card-title">
        <span>Modules & Lessons for: ${state.course.title}</span>
        <button class="btn btn-primary" onclick="alert('Creating new module...')">+ Add New Module</button>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 14px;">
        ${state.course.modules.map(m => `
          <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <strong>${m.title}</strong>
              <button class="btn btn-secondary" style="font-size: 11px; padding: 3px 8px;" onclick="alert('Adding lesson to ${m.title}...')">+ Add Lesson</button>
            </div>
            <ul style="padding-left: 20px; font-size: 13px; color: var(--slate-600);">
              ${m.lessons.map(l => `<li>${l.title} (${l.type})</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
