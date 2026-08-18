import { useState } from 'react';
import { Container, Badge } from 'react-bootstrap';
import StudentForm from './components/StudentForm';
import StudentMap from './components/StudentMap';
import StudentTable from './components/StudentTable';
import { COLORS } from './theme';

function App() {
  const [students, setStudents] = useState([]);
  const [focusedStudent, setFocusedStudent] = useState(null);

  const handleAddStudent = (newStudent) => {
    setStudents((prevStudents) => [...prevStudents, newStudent]);
    setFocusedStudent(newStudent);
  };

  const handleSelectStudent = (student) => {
    setFocusedStudent(student);
  };

  const handleDeleteStudent = (id) => {
    setStudents((prevStudents) => prevStudents.filter((student) => student.id !== id));
    setFocusedStudent((prev) => (prev?.id === id ? null : prev));
  };

  const existingEmails = students.map((student) => student.email.toLowerCase());
  const studentCountLabel = `${students.length} ${students.length === 1 ? 'Student' : 'Students'}`;

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.bg }}>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fs-2 fw-bold mb-1" style={{ color: COLORS.text }}>
            Student Location System
          </h1>
          <p className="mb-0" style={{ color: COLORS.textMuted }}>
            Register students and view their locations on the map.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4 items-stretch">
          <StudentForm onAddStudent={handleAddStudent} existingEmails={existingEmails} />
          <StudentMap students={students} focusedStudent={focusedStudent} />
        </div>

        <div
          className="rounded-4 border p-4"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="fs-5 fw-bold mb-0" style={{ color: COLORS.text }}>
              Registered Students
            </h2>
            <Badge
              bg={null}
              className="rounded-pill px-3 py-2 border-0 fw-semibold"
              style={{ backgroundColor: COLORS.yellow, color: COLORS.onYellow }}
            >
              {studentCountLabel}
            </Badge>
          </div>
          <StudentTable
            students={students}
            onDeleteStudent={handleDeleteStudent}
            onSelectStudent={handleSelectStudent}
          />
        </div>
      </Container>
    </div>
  );
}

export default App;
