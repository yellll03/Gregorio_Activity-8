import { useState } from 'react';
import { Table, Button, Modal, Badge, OverlayTrigger, Popover } from 'react-bootstrap';
import { COLORS, MICRO_LABEL_STYLE } from '../theme';

function AddressCell({ student, onSelect }) {
  const popover = (
    <Popover id={`student-popover-${student.id}`} data-bs-theme="light">
      <Popover.Body style={{ maxWidth: '240px' }}>
        <div className="fw-bold">
          {student.firstname} {student.lastname}
        </div>
        <div className="text-muted small">{student.course}</div>
        <div className="small mt-1">{student.email}</div>
        <div className="small">{student.address}</div>
        <div className="small text-muted font-mono mt-1">
          {student.latitude.toFixed(5)}, {student.longitude.toFixed(5)}
        </div>
      </Popover.Body>
    </Popover>
  );

  return (
    <OverlayTrigger placement="top" trigger={['hover', 'focus']} overlay={popover}>
      <span
        role="button"
        tabIndex={0}
        className="text-decoration-underline"
        style={{ color: COLORS.accentLight }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(student);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            onSelect(student);
          }
        }}
      >
        {student.address}
      </span>
    </OverlayTrigger>
  );
}

function StudentTable({ students, onDeleteStudent, onSelectStudent }) {
  const [studentToDelete, setStudentToDelete] = useState(null);

  const handleCancelDelete = () => setStudentToDelete(null);

  const handleConfirmDelete = () => {
    onDeleteStudent(studentToDelete.id);
    setStudentToDelete(null);
  };

  return (
    <>
      <div className="overflow-x-auto">
        <Table responsive hover className="align-middle mb-0" style={{ color: COLORS.text }}>
          <thead>
            <tr
              className="small text-uppercase"
              style={{ ...MICRO_LABEL_STYLE, fontSize: '0.7rem' }}
            >
              <th>Firstname</th>
              <th>Lastname</th>
              <th>Course</th>
              <th>Email</th>
              <th>Address</th>
              <th>Coordinates</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4" style={{ color: COLORS.textMuted }}>
                  No students registered yet.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr
                  key={student.id}
                  role="button"
                  onClick={() => onSelectStudent(student)}
                  style={{ borderColor: COLORS.border }}
                >
                  <td>{student.firstname}</td>
                  <td>{student.lastname}</td>
                  <td>
                    <Badge
                      bg={null}
                      className="border-0 fw-semibold"
                      style={{ backgroundColor: COLORS.yellow, color: COLORS.onYellow }}
                    >
                      {student.course}
                    </Badge>
                  </td>
                  <td className="text-truncate" style={{ maxWidth: '200px' }} title={student.email}>
                    {student.email}
                  </td>
                  <td className="text-truncate" style={{ maxWidth: '260px' }}>
                    <AddressCell student={student} onSelect={onSelectStudent} />
                  </td>
                  <td className="text-nowrap font-mono small" style={{ color: COLORS.textMuted }}>
                    {student.latitude.toFixed(5)}, {student.longitude.toFixed(5)}
                  </td>
                  <td>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        setStudentToDelete(student);
                      }}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      <Modal show={!!studentToDelete} onHide={handleCancelDelete} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Student?</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete{' '}
          <strong>
            {studentToDelete?.firstname} {studentToDelete?.lastname}
          </strong>
          ? This student will also be removed from the map.
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelDelete}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Delete Student
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default StudentTable;
