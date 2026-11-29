/**
 * Admin Experience & Platform Pulse
 * Golden Rule #3: "Admins know what is happening across the platform."
 */

function renderAdminDashboard() {
  const state = getAppState();
  const viewport = document.getElementById('app-viewport');
  document.getElementById('view-title').textContent = 'Platform Administration';
  document.getElementById('view-subtitle').textContent = 'System-wide health metrics, user governance, and security audit trail.';

  viewport.innerHTML = `
    <!-- Top System Pulse Metrics -->
    <div class="grid-cards">
      <div class="card" style="border-top: 4px solid var(--primary);">
        <div class="card-title">
          <span>👥 Total Enrolled</span>
          <span class="pill pill-info">ALL TIME</span>
        </div>
        <div style="font-size: 30px; font-weight: 800; color: var(--slate-900); margin: 6px 0;">1,420</div>
        <p style="font-size: 12px; color: var(--slate-500);">Across 8 active engineering courses</p>
      </div>

      <div class="card" style="border-top: 4px solid var(--success);">
        <div class="card-title">
          <span>⚡ Daily Active (DAU)</span>
          <span class="pill pill-success">+14% THIS WEEK</span>
        </div>
        <div style="font-size: 30px; font-weight: 800; color: var(--success); margin: 6px 0;">384</div>
        <p style="font-size: 12px; color: var(--slate-500);">27% engagement on video lessons</p>
      </div>

      <div class="card" style="border-top: 4px solid var(--purple);">
        <div class="card-title">
          <span>🏆 Course Completion</span>
          <span class="pill pill-info">HEALTHY</span>
        </div>
        <div style="font-size: 30px; font-weight: 800; color: var(--purple); margin: 6px 0;">78.4%</div>
        <p style="font-size: 12px; color: var(--slate-500);">Industry average: 15% - 25%</p>
      </div>

      <div class="card" style="border-top: 4px solid var(--warning);">
        <div class="card-title">
          <span>⏱️ Avg Instructor Response</span>
          <span class="pill pill-warning">TARGET &lt; 24H</span>
        </div>
        <div style="font-size: 30px; font-weight: 800; color: var(--warning); margin: 6px 0;">14.2h</div>
        <p style="font-size: 12px; color: var(--slate-500);">Median turnaround on assignment grading</p>
      </div>
    </div>

    <!-- User Governance Quick View -->
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-title">
        <span>👥 User Roles & Directory</span>
        <button class="btn btn-secondary" onclick="renderUserManagement()">Manage All Users</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Current Role</th>
              <th>Account Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${state.users.map(u => `
              <tr>
                <td>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 18px;">${u.avatar}</span>
                    <strong>${u.name}</strong>
                  </div>
                </td>
                <td>${u.email}</td>
                <td>
                  <span class="pill ${u.role === 'ADMIN' ? 'pill-danger' : u.role === 'TEACHER' ? 'pill-warning' : 'pill-info'}">
                    ${u.role}
                  </span>
                </td>
                <td>
                  <span class="pill ${u.status === 'ACTIVE' ? 'pill-success' : 'pill-danger'}">${u.status}</span>
                </td>
                <td>
                  <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 11px;" onclick="toggleUserRole('${u.id}')">
                    Change Role
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Live System Audit Trail -->
    <div class="card">
      <div class="card-title">
        <span>📋 Security & System Audit Trail</span>
        <span style="font-size: 12px; color: var(--slate-500);">Immutable Event Log</span>
      </div>

      <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 10px;">
        ${state.auditLogs.map(log => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: var(--slate-50); border-radius: 6px; border: 1px solid var(--slate-200); font-size: 12.5px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span class="pill pill-info" style="font-family: monospace;">${log.action}</span>
              <strong>${log.user}</strong>
              <span style="color: var(--slate-600);">${log.detail}</span>
            </div>
            <span style="color: var(--slate-400); font-size: 11px;">${log.time}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderUserManagement() {
  renderAdminDashboard();
}

function renderAuditLogs() {
  renderAdminDashboard();
}

function toggleUserRole(userId) {
  const state = getAppState();
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  const nextRole = user.role === 'STUDENT' ? 'TEACHER' : user.role === 'TEACHER' ? 'ADMIN' : 'STUDENT';
  user.role = nextRole;
  state.auditLogs.unshift({
    time: 'Just now',
    action: 'USER_ROLE_CHANGED',
    user: 'Admin Marcus Vance',
    detail: `Updated ${user.name} role to ${nextRole}`
  });

  saveAppState(state);
  renderAdminDashboard();
  alert(`User ${user.name} role changed to ${nextRole}`);
}
