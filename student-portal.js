/**
 * Student Experience & Learning Player
 * Golden Rule #1: "Students know what to learn next."
 */

function renderStudentDashboard() {
  const state = getAppState();
  const progress = calculateProgress();
  const viewport = document.getElementById('app-viewport');
  document.getElementById('view-title').textContent = 'Student Dashboard';
  document.getElementById('view-subtitle').textContent = 'Welcome back, Alex! Here is your learning roadmap.';

  // Identify next uncompleted lesson
  let nextLesson = null;
  let nextModule = null;
  for (const m of state.course.modules) {
    for (const l of m.lessons) {
      if (!l.completed) {
        nextLesson = l;
        nextModule = m;
        break;
      }
    }
    if (nextLesson) break;
  }

  const isCourseDone = progress === 100;

  viewport.innerHTML = `
    <!-- Top "What to learn next" Hero Banner -->
    <div class="next-up-banner">
      <div class="next-up-info">
        <span class="next-up-badge">${isCourseDone ? '🏆 COURSE COMPLETED' : '🎯 NEXT ACTION ITEM'}</span>
        <h2>${isCourseDone ? 'Congratulations! You finished the course.' : nextLesson.title}</h2>
        <p>${isCourseDone ? 'Your verifiable completion certificate is ready to view and download.' : `${nextModule.title} • ${nextLesson.type} (${nextLesson.duration})`}</p>
      </div>
      <div>
        ${isCourseDone ? `
          <button class="resume-btn" onclick="openCertificateModal()">
            <span>🏆 View Certificate</span>
          </button>
        ` : `
          <button class="resume-btn" onclick="openLessonPlayer('${nextLesson.id}')">
            <span>▶ Resume Learning</span>
          </button>
        `}
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid-cards">
      <div class="card">
        <div class="card-title">
          <span>Overall Course Progress</span>
          <span style="color: var(--primary);">${progress}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill ${progress === 100 ? 'success' : ''}" style="width: ${progress}%;"></div>
        </div>
        <p style="font-size: 12px; color: var(--slate-500); margin-top: 8px;">
          ${progress === 100 ? 'All 6 modules completed! Certificate unlocked.' : 'Keep going! 2 lessons left to earn your certificate.'}
        </p>
      </div>

      <div class="card">
        <div class="card-title">
          <span>⏰ Upcoming Deadlines</span>
          <span class="pill pill-danger">URGENT</span>
        </div>
        <div style="margin-top: 6px;">
          <strong style="font-size: 13.5px; display: block;">Assignment: Role Guard Middleware</strong>
          <span style="font-size: 12px; color: var(--danger);">Due Tomorrow at 11:59 PM</span>
        </div>
        <button class="btn btn-secondary" style="margin-top: 12px; width: 100%;" onclick="openLessonPlayer('les_2_2')">
          Go to Submission
        </button>
      </div>

      <div class="card">
        <div class="card-title">
          <span>📊 Average Quiz Score</span>
          <span class="pill pill-success">PASSING</span>
        </div>
        <div style="font-size: 28px; font-weight: 800; color: var(--success); margin: 6px 0;">95%</div>
        <p style="font-size: 12px; color: var(--slate-500);">Passed: Database Architecture (100%)</p>
      </div>
    </div>

    <!-- Enrolled Course Outline -->
    <div class="card">
      <div class="card-title">
        <span>📖 Course Syllabus: ${state.course.title}</span>
        <span style="font-size: 12px; color: var(--slate-500);">Instructor: ${state.course.instructor}</span>
      </div>

      <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 14px;">
        ${state.course.modules.map(mod => `
          <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; padding: 14px;">
            <h4 style="font-size: 14px; font-weight: 700; color: var(--slate-900); margin-bottom: 8px;">${mod.title}</h4>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${mod.lessons.map(les => `
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: white; border-radius: 6px; border: 1px solid var(--slate-200);">
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <span>${les.completed ? '✅' : '⚪'}</span>
                    <span style="font-size: 13px; font-weight: 500; ${les.completed ? 'color: var(--slate-500); text-decoration: line-through;' : 'color: var(--slate-900);'}">
                      ${les.title}
                    </span>
                    <span class="pill ${les.type === 'VIDEO' ? 'pill-info' : les.type === 'PDF' ? 'pill-warning' : 'pill-danger'}">${les.type}</span>
                  </div>
                  <button class="btn btn-secondary" style="padding: 4px 10px; font-size: 12px;" onclick="openLessonPlayer('${les.id}')">
                    ${les.completed ? 'Review' : 'Start'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Open Lesson Player (Video / PDF / Quiz / Assignment)
function openLessonPlayer(lessonId) {
  const state = getAppState();
  let targetLesson = null;
  let targetModule = null;

  for (const m of state.course.modules) {
    for (const l of m.lessons) {
      if (l.id === lessonId) {
        targetLesson = l;
        targetModule = m;
        break;
      }
    }
  }

  if (!targetLesson) return;
  const viewport = document.getElementById('app-viewport');
  document.getElementById('view-title').textContent = targetLesson.title;
  document.getElementById('view-subtitle').textContent = `${targetModule.title} • ${targetLesson.type}`;

  let playerContentHtml = '';

  if (targetLesson.type === 'VIDEO') {
    playerContentHtml = `
      <div class="sim-video-player">
        <div style="font-size: 40px; margin-bottom: 10px;">🎬</div>
        <h3 style="font-size: 16px; font-weight: 600;">HLS Video Streaming Player</h3>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 4px;">Timestamp Auto-Resume Enabled (Saves every 5 seconds)</p>

        <div style="position: absolute; bottom: 15px; left: 20px; right: 20px; display: flex; align-items: center; gap: 12px;">
          <button class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;" onclick="simulateVideoWatch('${targetLesson.id}')">
            ▶ Fast Watch & Complete
          </button>
          <div style="flex-grow: 1; height: 6px; background: #334155; border-radius: 4px; overflow: hidden;">
            <div id="video-sim-bar" style="width: ${targetLesson.completed ? '100%' : '50%'}; height: 100%; background: var(--primary);"></div>
          </div>
          <span style="font-size: 11px; color: #94a3b8;">${targetLesson.duration}</span>
        </div>
      </div>
      <p style="font-size: 13.5px; color: var(--slate-700); line-height: 1.6;">
        <strong>Lesson Notes:</strong> This lesson breaks down client-side vs. server-side state hydration, role-based database constraints, and session cookie validation.
      </p>
    `;
  } else if (targetLesson.type === 'PDF') {
    playerContentHtml = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <span style="font-size: 12.5px; font-weight: 600; color: var(--slate-600);">PDF.js In-Browser Document Viewer</span>
        <span class="pill pill-info" id="pdf-page-indicator">Pages Read: ${targetLesson.completed ? '6 / 6 (Completed)' : '1 / 6'}</span>
      </div>

      <div class="sim-pdf-reader" onscroll="handlePdfScroll(this, '${targetLesson.id}')">
        <h3 style="color: var(--slate-900); margin-bottom: 10px;">📄 PostgreSQL Database Design Specification</h3>
        <p><strong>Page 1: Schema Fundamentals</strong><br>Relational integrity in an LMS is critical. When a Course has Modules, which in turn hold Lessons, foreign keys must specify <code>ON DELETE CASCADE</code> to prevent orphaned submissions.</p>
        <hr style="margin: 15px 0; border: none; border-top: 1px dashed var(--slate-300);">
        <p><strong>Page 2: Role-Based Access Control (RBAC)</strong><br>Users belong to roles: STUDENT, TEACHER, ADMIN, GUARDIAN. The database indexes <code>(role, status)</code> so that lookups for active instructors or students are instantaneous.</p>
        <hr style="margin: 15px 0; border: none; border-top: 1px dashed var(--slate-300);">
        <p><strong>Page 3: Gradebook & Weighting</strong><br>Scores must always store both the raw points and the max possible points. Weighted categories ensure final GPAs calculate accurately.</p>
        <hr style="margin: 15px 0; border: none; border-top: 1px dashed var(--slate-300);">
        <p><strong>Page 4: Submission State Machine</strong><br>Submissions flow through <code>SUBMITTED &rarr; GRADED &rarr; RESUBMISSION_REQUESTED</code>.</p>
        <hr style="margin: 15px 0; border: none; border-top: 1px dashed var(--slate-300);">
        <p><strong>Page 5: Indexing Strategy</strong><br>Index <code>(userId, courseId)</code> as a compound unique index to prevent duplicate student enrollments.</p>
        <hr style="margin: 15px 0; border: none; border-top: 1px dashed var(--slate-300);">
        <p id="pdf-end-anchor"><strong>Page 6: Completion Verification</strong><br>🎉 You have scrolled to the final page of this document! Reading is now verified.</p>
      </div>
    `;
  } else if (targetLesson.type === 'ASSIGNMENT') {
    playerContentHtml = `
      <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <h3 style="font-size: 16px; font-weight: 700; color: var(--slate-900);">Assignment: Role Guard Middleware</h3>
            <span style="font-size: 12px; color: var(--danger); font-weight: 600;">Due: Tomorrow at 11:59 PM • Max Score: 100</span>
          </div>
          <span class="pill ${targetLesson.completed ? 'pill-success' : 'pill-warning'}">
            ${targetLesson.completed ? 'SUBMITTED' : 'NOT SUBMITTED'}
          </span>
        </div>

        <p style="font-size: 13px; color: var(--slate-700); margin: 15px 0; line-height: 1.6;">
          <strong>Instructions:</strong> Implement a Next.js middleware function in TypeScript that intercepts incoming requests to <code>/teacher/*</code> and validates that the authenticated user possesses the <code>TEACHER</code> role. Upload your code or PDF write-up below.
        </p>

        <div style="border: 2px dashed var(--slate-300); border-radius: 8px; padding: 25px; text-align: center; background: white;">
          <div style="font-size: 32px; margin-bottom: 8px;">📤</div>
          <p style="font-size: 13.5px; font-weight: 600; color: var(--slate-800);">Upload PDF or ZIP Submission</p>
          <p style="font-size: 11.5px; color: var(--slate-500); margin-bottom: 12px;">Supported formats: .pdf, .ts, .zip (Max 25MB)</p>
          <button class="btn btn-primary" onclick="simulateAssignmentUpload('${targetLesson.id}')">
            📁 Select & Upload Solution
          </button>
        </div>
      </div>
    `;
  } else if (targetLesson.type === 'QUIZ') {
    playerContentHtml = `
      <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 8px; padding: 20px; text-align: center;">
        <div style="font-size: 36px; margin-bottom: 10px;">📝</div>
        <h3 style="font-size: 17px; font-weight: 700; color: var(--slate-900); margin-bottom: 6px;">Module Comprehensive Quiz</h3>
        <p style="font-size: 13px; color: var(--slate-600); margin-bottom: 16px;">
          Time Limit: 15 Minutes • Passing Score: 75% • Auto-Graded
        </p>
        <button class="btn btn-primary" style="padding: 10px 24px; font-size: 14px;" onclick="openQuizModal('${targetLesson.id}')">
          🚀 Start Timed Quiz
        </button>
      </div>
    `;
  }

  viewport.innerHTML = `
    <div style="margin-bottom: 16px;">
      <button class="btn btn-secondary" onclick="renderStudentDashboard()">← Back to Dashboard</button>
    </div>

    <div class="player-layout">
      <!-- Main Content Viewer -->
      <div class="viewer-box">
        <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 14px; color: var(--slate-900);">${targetLesson.title}</h2>
        ${playerContentHtml}

        <div style="margin-top: auto; padding-top: 20px; border-top: 1px solid var(--slate-200); display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 12.5px; color: var(--slate-500);">Status: ${targetLesson.completed ? '✅ Completed' : '⏳ In Progress'}</span>
          <button id="mark-complete-btn" class="btn ${targetLesson.completed ? 'btn-secondary' : 'btn-success'}" onclick="toggleLessonComplete('${targetLesson.id}')">
            ${targetLesson.completed ? 'Completed (Click to Reopen)' : '✔ Mark as Completed'}
          </button>
        </div>
      </div>

      <!-- Right Module Drawer -->
      <div class="module-sidebar">
        <h4 style="font-size: 14px; font-weight: 700; margin-bottom: 12px; color: var(--slate-900);">Module Lessons</h4>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${targetModule.lessons.map(l => `
            <div style="padding: 10px; border-radius: 6px; cursor: pointer; border: 1px solid ${l.id === targetLesson.id ? 'var(--primary)' : 'var(--slate-200)'}; background: ${l.id === targetLesson.id ? 'var(--primary-light)' : 'white'}; display: flex; align-items: center; justify-content: space-between;" onclick="openLessonPlayer('${l.id}')">
              <div>
                <span style="font-size: 12.5px; font-weight: ${l.id === targetLesson.id ? '700' : '500'}; color: var(--slate-900); display: block;">${l.title}</span>
                <span style="font-size: 11px; color: var(--slate-500);">${l.type} • ${l.duration}</span>
              </div>
              <span>${l.completed ? '✅' : '⚪'}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// Interactive Simulation Handlers
function toggleLessonComplete(lessonId) {
  const state = getAppState();
  for (const m of state.course.modules) {
    for (const l of m.lessons) {
      if (l.id === lessonId) {
        l.completed = !l.completed;
        break;
      }
    }
  }
  saveAppState(state);
  openLessonPlayer(lessonId);
}

function simulateVideoWatch(lessonId) {
  const bar = document.getElementById('video-sim-bar');
  if (bar) bar.style.width = '100%';
  setTimeout(() => {
    toggleLessonComplete(lessonId);
  }, 400);
}

function handlePdfScroll(el, lessonId) {
  const end = document.getElementById('pdf-end-anchor');
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) {
    const ind = document.getElementById('pdf-page-indicator');
    if (ind) ind.textContent = 'Pages Read: 6 / 6 (Verified)';
    const btn = document.getElementById('mark-complete-btn');
    if (btn) btn.classList.add('btn-success');
  }
}

function simulateAssignmentUpload(lessonId) {
  alert('Simulating PDF file upload: "Alex_RoleGuard_Middleware.pdf" (1.4MB)...');
  const state = getAppState();
  state.gradingQueue.unshift({
    id: 'sub_' + Date.now(),
    studentName: 'Alex Rivera',
    assignmentTitle: 'Assignment: Implement Role Guard Middleware',
    submittedAt: 'Just now',
    status: 'NEEDS_GRADING',
    score: null,
    feedback: null
  });
  toggleLessonComplete(lessonId);
}

// MCQ Quiz Modal
function openQuizModal(lessonId) {
  openModal(`
    <h3 style="font-size: 18px; font-weight: 700; color: var(--slate-900); margin-bottom: 12px;">Module 2 Quiz: Backend & Security</h3>
    <p style="font-size: 13px; color: var(--slate-500); margin-bottom: 20px;">Select the best answer for each question:</p>

    <div style="margin-bottom: 16px;">
      <p style="font-weight: 600; font-size: 13.5px; margin-bottom: 8px;">1. What are the three golden rules of a successful LMS?</p>
      <label style="display: block; font-size: 13px; margin-bottom: 6px;"><input type="radio" name="q1" value="A"> Students know what to learn next, teachers know who needs help, admins know platform pulse</label>
      <label style="display: block; font-size: 13px; margin-bottom: 6px;"><input type="radio" name="q1" value="B"> Dark mode, high video bitrate, social media integration</label>
    </div>

    <div style="margin-bottom: 20px;">
      <p style="font-weight: 600; font-size: 13.5px; margin-bottom: 8px;">2. Which threshold automatically flags an "At-Risk" student?</p>
      <label style="display: block; font-size: 13px; margin-bottom: 6px;"><input type="radio" name="q2" value="A"> Score below 60% or inactive for over 5 days</label>
      <label style="display: block; font-size: 13px; margin-bottom: 6px;"><input type="radio" name="q2" value="B"> Logging in on weekends</label>
    </div>

    <div style="display: flex; justify-content: flex-end; gap: 10px;">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitQuiz('${lessonId}')">Submit & Auto-Grade</button>
    </div>
  `);
}

function submitQuiz(lessonId) {
  const q1 = document.querySelector('input[name="q1"]:checked');
  const q2 = document.querySelector('input[name="q2"]:checked');

  if (!q1 || !q2) {
    alert('Please answer both questions before submitting.');
    return;
  }

  const score = (q1.value === 'A' ? 50 : 0) + (q2.value === 'A' ? 50 : 0);
  closeModal();

  alert(`Quiz Completed! Your Score: ${score}% (${score >= 75 ? 'PASSED ✅' : 'FAILED ❌'})\nAutomatic grading recorded.`);
  if (score >= 75) {
    toggleLessonComplete(lessonId);
  }
}

// Certificate Modal
function openCertificateModal() {
  const progress = calculateProgress();
  if (progress < 100) {
    openModal(`
      <div style="text-align: center; padding: 20px;">
        <div style="font-size: 40px; margin-bottom: 12px;">🔒</div>
        <h3 style="font-size: 18px; font-weight: 700; color: var(--slate-900);">Certificate Locked</h3>
        <p style="font-size: 13px; color: var(--slate-600); margin: 12px 0;">
          Your current course completion is <strong>${progress}%</strong>. You must complete 100% of all lessons, assignments, and quizzes to earn your verified certificate.
        </p>
        <button class="btn btn-primary" onclick="closeModal()">Continue Learning</button>
      </div>
    `);
    return;
  }

  openModal(`
    <div class="certificate-preview" id="printable-certificate">
      <div style="font-size: 12px; font-weight: 700; color: var(--primary); letter-spacing: 2px;">OFFICIAL CERTIFICATE OF COMPLETION</div>
      <h2 class="cert-title">Apex Learning Academy</h2>
      <p style="font-size: 13px; color: var(--slate-600); margin-top: 6px;">This document certifies that</p>
      <div class="cert-recipient">Alex Rivera</div>
      <p style="font-size: 13.5px; color: var(--slate-700); max-width: 480px; margin: 0 auto; line-height: 1.5;">
        has successfully fulfilled all curriculum requirements, submitted all practical projects, and passed all assessments for
      </p>
      <h3 style="font-size: 18px; font-weight: 800; color: var(--slate-900); margin: 12px 0;">Full-Stack Web Engineering Mastery</h3>
      <p style="font-size: 12px; color: var(--slate-500);">Issued on September 11, 2026 • Certificate ID: <strong>LMS-2026-FS9821</strong></p>

      <div style="margin-top: 24px; display: flex; justify-content: space-around; align-items: center; border-top: 1px solid var(--slate-200); padding-top: 15px;">
        <div style="font-size: 11px; color: var(--slate-500);">
          <strong>Prof. Sarah Jenkins</strong><br>Lead Instructor
        </div>
        <div style="padding: 6px 10px; background: var(--slate-100); border-radius: 6px; font-size: 10px; font-family: monospace;">
          QR Code: [Verified Authentic]
        </div>
      </div>
    </div>

    <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 15px;">
      <button class="btn btn-secondary" onclick="closeModal()">Close</button>
      <button class="btn btn-primary" onclick="window.print()">🖨️ Print / Save PDF</button>
    </div>
  `);
}
