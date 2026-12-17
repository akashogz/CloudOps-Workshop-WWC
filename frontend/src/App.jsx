import React, { useEffect, useMemo, useState } from "react";
import "./style.css";

const API = "/api/students";
const AUTH_API = "/api/auth";

function BrandMark({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [admin, setAdmin] = useState(localStorage.getItem("admin") || "Admin");
  const [activePage, setActivePage] = useState("dashboard");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "info" });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    rollNumber: "",
    email: "",
    course: "",
    semester: "",
  });

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  function clearMessage() {
    setMessage({ text: "", type: "info" });
  }

  async function readResponse(response) {
    const text = await response.text();
    let data = {};

    if (text.trim()) {
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          `Invalid server response (HTTP ${response.status}). Please check backend logs.`
        );
      }
    }

    if (!response.ok) {
      throw new Error(
        data.message || data.error || `Request failed (HTTP ${response.status})`
      );
    }

    return data;
  }

  async function login(event) {
    event.preventDefault();
    clearMessage();

    try {
      const response = await fetch(`${AUTH_API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await readResponse(response);

      const receivedToken =
        data.token || data.accessToken || data.jwt || data.data?.token;

      if (!receivedToken) {
        throw new Error(
          "Login response did not contain a token. Check the backend login response."
        );
      }

      const loggedInAs =
        data.admin?.username ||
        data.username ||
        data.user?.username ||
        data.data?.username ||
        username ||
        "Admin";

      localStorage.setItem("token", receivedToken);
      localStorage.setItem("admin", loggedInAs);

      setToken(receivedToken);
      setAdmin(loggedInAs);
      setPassword("");
      setShowPassword(false);
      setActivePage("dashboard");
      clearMessage();
    } catch (error) {
      setMessage({ text: error.message || "Login failed.", type: "error" });
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    setToken("");
    setAdmin("Admin");
    setStudents([]);
    setActivePage("dashboard");
    clearMessage();
    setSearch("");
  }

  async function fetchStudents() {
    setLoading(true);

    try {
      const response = await fetch(API, { headers });
      const data = await readResponse(response);
      const records = Array.isArray(data)
        ? data
        : data.students || data.data || [];

      if (!Array.isArray(records)) {
        throw new Error("Unexpected student records format.");
      }

      setStudents(records);
    } catch (error) {
      setMessage({
        text: `Student loading error: ${error.message}`,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      fetchStudents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;

    return students.filter((student) =>
      [
        student.name,
        student.rollNumber,
        student.email,
        student.course,
        student.semester,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [students, search]);

  const courses = useMemo(
    () => [...new Set(students.map((s) => s.course).filter(Boolean))],
    [students]
  );

  const semesters = useMemo(
    () => [...new Set(students.map((s) => s.semester).filter(Boolean))],
    [students]
  );

  const courseCounts = courses.map((course) => ({
    name: course,
    count: students.filter((s) => s.course === course).length,
  }));

  const semesterCounts = semesters.map((semester) => ({
    name: semester,
    count: students.filter((s) => String(s.semester) === String(semester)).length,
  }));

  function openAddForm() {
    setEditingId(null);
    setFormData({
      name: "",
      rollNumber: "",
      email: "",
      course: "",
      semester: "",
    });
    setShowForm(true);
    clearMessage();
  }

  function openEditForm(student) {
    setEditingId(student._id || student.id);
    setFormData({
      name: student.name || "",
      rollNumber: student.rollNumber || "",
      email: student.email || "",
      course: student.course || "",
      semester: student.semester ?? "",
    });
    setShowForm(true);
    clearMessage();
  }

  async function saveStudent(event) {
    event.preventDefault();
    clearMessage();

    const isEditing = Boolean(editingId);

    try {
      const response = await fetch(isEditing ? `${API}/${editingId}` : API, {
        method: isEditing ? "PUT" : "POST",
        headers,
        body: JSON.stringify({
          ...formData,
          semester: Number(formData.semester),
        }),
      });

      await readResponse(response);
      setShowForm(false);
      setEditingId(null);
      await fetchStudents();

      setMessage({
        text: isEditing ? "Student updated." : "Student added.",
        type: "info",
      });
    } catch (error) {
      setMessage({
        text: `Unable to save student: ${error.message}`,
        type: "error",
      });
    }
  }

  async function deleteStudent(student) {
    const id = student._id || student.id;
    if (!id) {
      setMessage({ text: "Student ID is missing.", type: "error" });
      return;
    }

    if (!window.confirm(`Delete ${student.name || "this student"}?`)) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers,
      });

      await readResponse(response);
      await fetchStudents();
      setMessage({ text: "Student deleted.", type: "info" });
    } catch (error) {
      setMessage({
        text: `Unable to delete student: ${error.message}`,
        type: "error",
      });
    }
  }

  if (!token) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={login}>
          <div className="login-header">
            <div className="login-icon">
              <BrandMark size={20} />
            </div>
            <div>
              <h1>Student Management</h1>
              <p>Sign in to manage student records</p>
            </div>
          </div>

          <div className="field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <div className="password-wrap">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {message.text && (
            <div className={`alert ${message.type === "error" ? "error" : ""}`}>
              <span>{message.text}</span>
            </div>
          )}

          <button className="primary-btn full-width" type="submit">
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-left">
            <div className="brand-lockup">
              <span className="brand-icon">
                <BrandMark size={15} />
              </span>
              <span className="brand-title">Student Management</span>
            </div>

            <nav className="nav-tabs">
              <button
                type="button"
                className={`nav-tab ${activePage === "dashboard" ? "active" : ""}`}
                onClick={() => {
                  setActivePage("dashboard");
                  setShowForm(false);
                  clearMessage();
                }}
              >
                Overview
              </button>
              <button
                type="button"
                className={`nav-tab ${activePage === "students" ? "active" : ""}`}
                onClick={() => {
                  setActivePage("students");
                  setShowForm(false);
                  clearMessage();
                }}
              >
                Students
                <span className="nav-count">{students.length}</span>
              </button>
            </nav>
          </div>

          <div className="topbar-right">
            <span className="user-pill">
              <span className="status-dot" />
              {admin}
            </span>
            <button type="button" className="ghost-btn" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container page-content">
        {message.text && (
          <div className={`alert ${message.type === "error" ? "error" : ""}`}>
            <span>{message.text}</span>
            <button type="button" onClick={clearMessage} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        {activePage === "dashboard" && (
          <section>
            <div className="page-heading">
              <div>
                <h1>Overview</h1>
                <p>Summary of registered student records.</p>
              </div>
              <div className="heading-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={fetchStudents}
                >
                  Refresh
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={openAddForm}
                >
                  + Add Student
                </button>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-label">Total Students</span>
                <strong>{students.length}</strong>
                <small>Registered records</small>
              </div>
              <div className="stat-card">
                <span className="stat-label">Courses</span>
                <strong>{courses.length}</strong>
                <small>Active programs</small>
              </div>
              <div className="stat-card">
                <span className="stat-label">Semesters</span>
                <strong>{semesters.length}</strong>
                <small>Represented terms</small>
              </div>
            </div>

            <div className="analytics-grid">
              <div className="panel">
                <div className="panel-heading">
                  <h3>By Course</h3>
                  <span className="muted-meta">{courses.length} total</span>
                </div>
                {courseCounts.length === 0 ? (
                  <p className="empty-state">No course records yet.</p>
                ) : (
                  courseCounts.map((item) => (
                    <div className="bar-item" key={item.name}>
                      <div className="bar-label">
                        <span>{item.name}</span>
                        <strong>{item.count}</strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${
                              students.length
                                ? (item.count / students.length) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <h3>By Semester</h3>
                  <span className="muted-meta">{semesters.length} total</span>
                </div>
                {semesterCounts.length === 0 ? (
                  <p className="empty-state">No semester records yet.</p>
                ) : (
                  semesterCounts.map((item) => (
                    <div className="bar-item" key={String(item.name)}>
                      <div className="bar-label">
                        <span>Semester {item.name}</span>
                        <strong>{item.count}</strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${
                              students.length
                                ? (item.count / students.length) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="panel table-panel">
              <div className="panel-header-bar">
                <h3>Recent Students</h3>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setActivePage("students")}
                >
                  View all →
                </button>
              </div>
              <StudentTable
                students={students.slice(0, 5)}
                onEdit={openEditForm}
                onDelete={deleteStudent}
                onAdd={openAddForm}
                compact
              />
            </div>
          </section>
        )}

        {activePage === "students" && (
          <section>
            <div className="page-heading">
              <div>
                <h1>Students</h1>
                <p>{students.length} total records</p>
              </div>
              <div className="heading-actions">
                <div className="search-wrap">
                  <span className="search-icon">
                    <SearchIcon />
                  </span>
                  <input
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, roll no, course..."
                  />
                  {search && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={openAddForm}
                >
                  + Add Student
                </button>
              </div>
            </div>

            <div className="panel table-panel">
              {loading ? (
                <p className="empty-state">Loading students...</p>
              ) : (
                <StudentTable
                  students={filteredStudents}
                  onEdit={openEditForm}
                  onDelete={deleteStudent}
                  onAdd={search ? undefined : openAddForm}
                />
              )}
            </div>
          </section>
        )}
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <form className="student-form" onSubmit={saveStudent}>
            <div className="form-heading">
              <div>
                <h2>{editingId ? "Edit Student" : "Add Student"}</h2>
                <p>Enter the student's details below.</p>
              </div>
              <button
                type="button"
                className="close-button"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <label>Full Name</label>
            <input
              placeholder="e.g. Aarav Sharma"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />

            <div className="form-row">
              <div>
                <label>Roll Number</label>
                <input
                  placeholder="e.g. STU-001"
                  value={formData.rollNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, rollNumber: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Semester</label>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={formData.semester}
                  onChange={(e) =>
                    setFormData({ ...formData, semester: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <label>Email</label>
            <input
              type="email"
              placeholder="student@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />

            <label>Course</label>
            <input
              placeholder="e.g. Computer Science"
              value={formData.course}
              onChange={(e) =>
                setFormData({ ...formData, course: e.target.value })
              }
              required
            />

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {editingId ? "Save Changes" : "Add Student"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StudentTable({
  students,
  onEdit,
  onDelete,
  onAdd,
  compact = false,
}) {
  if (!students.length) {
    return (
      <div className="empty-box">
        <p className="empty-state-title">No student records found</p>
        <p className="empty-state-sub">
          {onAdd
            ? "Add your first student to see them listed here."
            : "Try adjusting your search query."}
        </p>
        {onAdd && (
          <button type="button" className="secondary-btn" onClick={onAdd}>
            + Add Student
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Roll No.</th>
            <th>Name</th>
            <th>Course</th>
            <th>Email</th>
            <th>Semester</th>
            {!compact && <th className="align-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student._id || student.id || student.rollNumber}>
              <td className="mono-cell">{student.rollNumber}</td>
              <td className="name-cell">{student.name}</td>
              <td>{student.course}</td>
              <td className="muted-cell">{student.email}</td>
              <td>
                <span className="sem-badge">Sem {student.semester}</span>
              </td>
              {!compact && (
                <td className="align-right">
                  <div className="action-buttons">
                    <button
                      type="button"
                      className="table-btn"
                      onClick={() => onEdit(student)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="table-btn danger"
                      onClick={() => onDelete(student)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
