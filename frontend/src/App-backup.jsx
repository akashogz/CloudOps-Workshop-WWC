
import React, { useState } from "react";

function App() {
  const [students, setStudents] = useState([
    {
      id: 1,
      name: "Rahul Sharma",
      rollNo: "KRG001",
      course: "Computer Science",
      email: "rahul@example.com",
      status: "Active",
    },
    {
      id: 2,
      name: "Priya Singh",
      rollNo: "KRG002",
      course: "Information Technology",
      email: "priya@example.com",
      status: "Active",
    },
    {
      id: 3,
      name: "Aman Kumar",
      rollNo: "KRG003",
      course: "Computer Science",
      email: "aman@example.com",
      status: "Inactive",
    },
  ]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    rollNo: "",
    course: "",
    email: "",
  });

  const safeStudents = Array.isArray(students) ? students : [];

  const filteredStudents = safeStudents.filter((student) =>
    [student.name, student.rollNo, student.course, student.email]
      .some((value) =>
        String(value || "").toLowerCase().includes(search.toLowerCase())
      )
  );

  const addStudent = (e) => {
    e.preventDefault();

    if (!newStudent.name || !newStudent.rollNo) {
      alert("Please enter student name and roll number.");
      return;
    }

    setStudents((previous) => [
      ...previous,
      {
        id: Date.now(),
        ...newStudent,
        status: "Active",
      },
    ]);

    setNewStudent({
      name: "",
      rollNo: "",
      course: "",
      email: "",
    });

    setShowForm(false);
  };

  const deleteStudent = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents((previous) =>
        previous.filter((student) => student.id !== id)
      );
    }
  };

  const activeCount = safeStudents.filter(
    (student) => student.status === "Active"
  ).length;

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>SMS</h2>
        <p style={styles.sidebarText}>Student Management</p>
        <div style={styles.activeMenu}>📊 Dashboard</div>
        <div style={styles.menu}>👨‍🎓 Students</div>
        <div style={styles.menu}>📚 Courses</div>
        <div style={styles.menu}>📅 Attendance</div>
        <div style={styles.menu}>⚙️ Settings</div>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1>Student Management System</h1>
            <p style={styles.muted}>Welcome to your academic dashboard</p>
          </div>
          <span style={styles.admin}>Administrator</span>
        </header>

        <section style={styles.cards}>
          <div style={styles.card}>
            <p>Total Students</p>
            <h2>{safeStudents.length}</h2>
          </div>
          <div style={styles.card}>
            <p>Active Students</p>
            <h2>{activeCount}</h2>
          </div>
          <div style={styles.card}>
            <p>Inactive Students</p>
            <h2>{safeStudents.length - activeCount}</h2>
          </div>
        </section>

        <section style={styles.content}>
          <div style={styles.toolbar}>
            <h2>Student Records</h2>
            <button
              style={styles.button}
              onClick={() => setShowForm(!showForm)}
            >
              + Add Student
            </button>
          </div>

          {showForm && (
            <form onSubmit={addStudent} style={styles.form}>
              <input
                placeholder="Student Name"
                value={newStudent.name}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, name: e.target.value })
                }
              />
              <input
                placeholder="Roll Number"
                value={newStudent.rollNo}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, rollNo: e.target.value })
                }
              />
              <input
                placeholder="Course"
                value={newStudent.course}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, course: e.target.value })
                }
              />
              <input
                type="email"
                placeholder="Email"
                value={newStudent.email}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, email: e.target.value })
                }
              />
              <button type="submit" style={styles.button}>
                Save Student
              </button>
            </form>
          )}

          <input
            style={styles.search}
            placeholder="Search students by name, roll number or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Roll No.</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.rollNo}</td>
                    <td>{student.name}</td>
                    <td>{student.course}</td>
                    <td>{student.email}</td>
                    <td>
                      <span style={styles.status}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <button
                        style={styles.deleteButton}
                        onClick={() => deleteStudent(student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center" }}>
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer style={styles.footer}>
          Student Management System
        </footer>
      </main>
    </div>
  );
}

const styles = {
  app: {
    display: "flex",
    minHeight: "100vh",
    background: "#f3f6fb",
    color: "#1e293b",
    fontFamily: "Arial, sans-serif",
  },
  sidebar: {
    width: "230px",
    background: "#14213d",
    color: "white",
    padding: "25px 18px",
    boxSizing: "border-box",
  },
  logo: { fontSize: "22px", marginBottom: "5px" },
  sidebarText: { color: "#aab7d0", marginBottom: "35px" },
  activeMenu: {
    padding: "14px",
    background: "#2563eb",
    borderRadius: "8px",
    marginBottom: "12px",
  },
  menu: { padding: "14px", color: "#d5deed" },
  main: { flex: 1, padding: "30px", minWidth: 0 },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  muted: { color: "#64748b" },
  admin: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "10px 16px",
    borderRadius: "20px",
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "20px",
    margin: "30px 0",
  },
  card: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px #0000000a",
  },
  content: {
    background: "white",
    borderRadius: "12px",
    padding: "24px",
    overflow: "hidden",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  button: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "12px 18px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  form: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    margin: "20px 0",
  },
  search: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    margin: "20px 0",
    border: "1px solid #dbe2ea",
    borderRadius: "7px",
  },
  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },
  status: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "5px 10px",
    borderRadius: "15px",
  },
  deleteButton: {
    background: "#fee2e2",
    color: "#b91c1c",
    border: "none",
    padding: "7px 10px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  footer: {
    textAlign: "center",
    color: "#64748b",
    marginTop: "30px",
  },
};

export default App;
