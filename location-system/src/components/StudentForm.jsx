import { useState } from 'react';
import { Form, Button, Spinner, Alert } from 'react-bootstrap';
import { COLORS, FIELD_CLASSNAME, FIELD_STYLE } from '../theme';

const MAX_NAME_LENGTH = 50;
const MIN_ADDRESS_LENGTH = 5;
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

// Letters (incl. common accents) with optional single space/hyphen/apostrophe
// between letter groups. Rejects digits and stray symbols, but still allows
// names like "Dela Cruz", "Anne-Marie", or "D'Angelo".
const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[ '-][A-Za-zÀ-ÖØ-öø-ÿ]+)*$/;

// Trims and collapses repeated internal whitespace, e.g. "  Aya   Reyes " -> "Aya Reyes".
const normalizeWhitespace = (value) => value.trim().replace(/\s+/g, ' ');

const isValidCoordinate = (latitude, longitude) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180;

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
    const firstname = normalizeWhitespace(formData.firstname);
    const lastname = normalizeWhitespace(formData.lastname);
    const course = formData.course;
    const email = formData.email.trim();
    const address = normalizeWhitespace(formData.address);

    if (!firstname) {
      newErrors.firstname = 'Firstname is required.';
    } else if (firstname.length > MAX_NAME_LENGTH) {
      newErrors.firstname = `Firstname must be at most ${MAX_NAME_LENGTH} characters.`;
    } else if (!NAME_REGEX.test(firstname)) {
      newErrors.firstname = 'Firstname may only contain letters, spaces, hyphens, and apostrophes.';
    }

    if (!lastname) {
      newErrors.lastname = 'Lastname is required.';
    } else if (lastname.length > MAX_NAME_LENGTH) {
      newErrors.lastname = `Lastname must be at most ${MAX_NAME_LENGTH} characters.`;
    } else if (!NAME_REGEX.test(lastname)) {
      newErrors.lastname = 'Lastname may only contain letters, spaces, hyphens, and apostrophes.';
    }

    if (!course) {
      newErrors.course = 'Please select a course.';
    } else if (!courses.includes(course)) {
      newErrors.course = 'Please select a valid course.';
    }

    if (!email) {
      newErrors.email = 'Email is required.';
    } else if (/\s/.test(email)) {
      newErrors.email = 'Email cannot contain spaces.';
    } else if (!EMAIL_REGEX.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    } else if (existingEmails.includes(email.toLowerCase())) {
      newErrors.email = 'This email is already registered.';
    }

    if (!address) {
      newErrors.address = 'Address is required.';
    } else if (address.length < MIN_ADDRESS_LENGTH) {
      newErrors.address = 'Please enter a more complete address.';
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

    // Defensive check: never trust a geocoding response blindly, even from a
    // service we control the request to.
    if (!isValidCoordinate(latitude, longitude)) {
      return null;
    }

    return { latitude, longitude };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLocating) return; // prevent duplicate submissions

    setStatusMessage(null);

    if (!validateForm()) {
      return;
    }

    const firstname = normalizeWhitespace(formData.firstname);
    const lastname = normalizeWhitespace(formData.lastname);
    const email = formData.email.trim();
    const address = normalizeWhitespace(formData.address);

    setIsLocating(true);

    try {
      const coords = await geocodeAddress(address);

      if (!coords) {
        setStatusMessage({
          type: 'danger',
          text: "We couldn't locate this address. Please check it and try again.",
        });
        return;
      }

      const newStudent = {
        id: Date.now(),
        firstname,
        lastname,
        course: formData.course,
        email,
        address,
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
