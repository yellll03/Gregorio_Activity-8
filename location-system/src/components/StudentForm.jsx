import { useState } from 'react';
import { Form, Button, Spinner, Alert } from 'react-bootstrap';
import { COLORS, FIELD_CLASSNAME, FIELD_STYLE } from '../theme';

const MAX_NAME_LENGTH = 50;
const MAX_ADDRESS_LENGTH = 150;

const courses = ['BSIT', 'BSCS', 'BSIS'];

const initialFormData = {
  firstname: '',
  lastname: '',
  course: '',
  email: '',
  address: '',
};

// Simple but reasonably strict email pattern for a student-level project.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Wraps a label + control and always reserves one line of space below it for
// the error message, so the form's vertical rhythm stays the same whether a
// field is valid, invalid, or untouched.
function Field({ label, controlId, error, children }) {
  return (
    <Form.Group className="mb-2" controlId={controlId}>
      <Form.Label className="mb-1" style={{ color: COLORS.yellow }}>
        {label}
      </Form.Label>
      {children}
      <div style={{ minHeight: '0.9rem' }}>
        {error && (
          <span className="small" style={{ color: COLORS.danger }}>
            {error}
          </span>
        )}
      </div>
    </Form.Group>
  );
}

function StudentForm({ onAddStudent, existingEmails }) {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [isLocating, setIsLocating] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    const firstname = formData.firstname.trim();
    const lastname = formData.lastname.trim();
    const course = formData.course;
    const email = formData.email.trim();
    const address = formData.address.trim();

    if (!firstname) {
      newErrors.firstname = 'Firstname is required.';
    } else if (firstname.length > MAX_NAME_LENGTH) {
      newErrors.firstname = `Firstname must be at most ${MAX_NAME_LENGTH} characters.`;
    }

    if (!lastname) {
      newErrors.lastname = 'Lastname is required.';
    } else if (lastname.length > MAX_NAME_LENGTH) {
      newErrors.lastname = `Lastname must be at most ${MAX_NAME_LENGTH} characters.`;
    }

    if (!course) {
      newErrors.course = 'Please select a course.';
    }

    if (!email) {
      newErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    } else if (existingEmails.includes(email.toLowerCase())) {
      newErrors.email = 'A student with this email is already registered.';
    }

    if (!address) {
      newErrors.address = 'Address is required.';
    } else if (address.length > MAX_ADDRESS_LENGTH) {
      newErrors.address = `Address must be at most ${MAX_ADDRESS_LENGTH} characters.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const geocodeAddress = async (address) => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      address
    )}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Geocoding request failed.');
    }

    const results = await response.json();

    if (!results || results.length === 0) {
      return null;
    }

    const latitude = parseFloat(results[0].lat);
    const longitude = parseFloat(results[0].lon);
    return { latitude, longitude };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLocating) return; // prevent duplicate submissions

    setStatusMessage(null);

    if (!validateForm()) {
      return;
    }

    setIsLocating(true);

    try {
      const coords = await geocodeAddress(formData.address.trim());

      if (!coords) {
        setStatusMessage({
          type: 'danger',
          text: 'Address could not be located. Please enter a more specific address.',
        });
        return;
      }

      const newStudent = {
        id: Date.now(),
        firstname: formData.firstname.trim(),
        lastname: formData.lastname.trim(),
        course: formData.course,
        email: formData.email.trim(),
        address: formData.address.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
      };

      onAddStudent(newStudent);
      setFormData(initialFormData);
      setErrors({});
      setStatusMessage({ type: 'success', text: 'Student registered successfully.' });
    } catch (error) {
      setStatusMessage({
        type: 'danger',
        text: 'Unable to locate the address right now. Please try again.',
      });
    } finally {
      setIsLocating(false);
    }
  };

  return (
    <div
      className="flex h-full flex-col rounded-4 border p-4"
      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
    >
      <h2 className="mb-1 fs-5 fw-bold" style={{ color: COLORS.text }}>
        Student Registration
      </h2>
      <p className="mb-3 small" style={{ color: COLORS.textMuted }}>
        Enter the student's information below.
      </p>

      {statusMessage && (
        <Alert variant={statusMessage.type} className="mb-3 py-2">
          {statusMessage.text}
        </Alert>
      )}

      <Form noValidate onSubmit={handleSubmit} className="flex-grow-1">
        <div className="flex gap-3">
          <div className="flex-1">
            <Field label="First Name" controlId="firstname" error={errors.firstname}>
              <Form.Control
                type="text"
                name="firstname"
                value={formData.firstname}
                onChange={handleChange}
                isInvalid={!!errors.firstname}
                maxLength={MAX_NAME_LENGTH}
                placeholder="Juan"
                className={FIELD_CLASSNAME}
                style={FIELD_STYLE}
              />
            </Field>
          </div>

          <div className="flex-1">
            <Field label="Last Name" controlId="lastname" error={errors.lastname}>
              <Form.Control
                type="text"
                name="lastname"
                value={formData.lastname}
                onChange={handleChange}
                isInvalid={!!errors.lastname}
                maxLength={MAX_NAME_LENGTH}
                placeholder="Dela Cruz"
                className={FIELD_CLASSNAME}
                style={FIELD_STYLE}
              />
            </Field>
          </div>
        </div>

        <Field label="Course" controlId="course" error={errors.course}>
          <Form.Select
            name="course"
            value={formData.course}
            onChange={handleChange}
            isInvalid={!!errors.course}
            className={FIELD_CLASSNAME}
            style={FIELD_STYLE}
          >
            <option value="">Select course</option>
            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </Form.Select>
        </Field>

        <Field label="Email" controlId="email" error={errors.email}>
          <Form.Control
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            isInvalid={!!errors.email}
            placeholder="juan@example.com"
            className={FIELD_CLASSNAME}
            style={FIELD_STYLE}
          />
        </Field>

        <Field label="Address" controlId="address" error={errors.address}>
          <Form.Control
            as="textarea"
            rows={2}
            name="address"
            value={formData.address}
            onChange={handleChange}
            isInvalid={!!errors.address}
            maxLength={MAX_ADDRESS_LENGTH}
            placeholder="Pasay City, Metro Manila"
            className={FIELD_CLASSNAME}
            style={FIELD_STYLE}
          />
        </Field>

        <Button
          type="submit"
          disabled={isLocating}
          className="w-100 rounded-3 py-2 fw-semibold border-0 mt-1"
          style={{ backgroundColor: COLORS.accent }}
        >
          {isLocating ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
                className="me-2"
              />
              Locating Address...
            </>
          ) : (
            'Register'
          )}
        </Button>
      </Form>
    </div>
  );
}

export default StudentForm;
