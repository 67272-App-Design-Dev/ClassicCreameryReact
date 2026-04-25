import React from "react";
import { post, destroy } from "../api";
import FormattedDate from "./FormattedDate";

// Interactive child: owns its own state and talks to the server directly.
// The parent (Employee) hands over the initial data and then stays out of the way.
function EmployeeShifts({ employeeId, shifts }) {
  // `shifts` prop seeds the initial state, then `shiftList` takes over as the
  // source of truth. Adds and deletes update `shiftList`, not the original prop.
  const [shiftList, setShiftList] = React.useState(shifts);

  // UI state for the add-shift form.
  const [showForm, setShowForm] = React.useState(false);
  // `date` and `startTime` back the controlled inputs in the form below.
  const [date, setDate] = React.useState("");
  const [startTime, setStartTime] = React.useState("09:00");
  // `saving` disables the submit button while a POST is in flight (prevents double-clicks).
  const [saving, setSaving] = React.useState(false);
  const [formError, setFormError] = React.useState(null);

  // Grab the last 10 shifts and show newest first. Recomputed on every render,
  // which is cheap for a small array.
  const recentShifts = shiftList.slice(-10).reverse();

  function handleSubmit(e) {
    // Stop the browser's default form submission (which would reload the page).
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    post(`/v1/employees/${employeeId}/add_shift`, {
      shift: { date, start_time: startTime },
    })
      .then((newShift) => {
        // Immutable update: build a NEW array with the new shift appended.
        // Never do shiftList.push(...) — React compares references to detect
        // changes, and mutating in place won't trigger a re-render.
        setShiftList([...shiftList, newShift]);
        // Reset the form and close it on success.
        setShowForm(false);
        setDate("");
        setStartTime("09:00");
        setSaving(false);
      })
      .catch((err) => {
        // Show server validation errors if present, otherwise a generic message.
        setFormError(
          err.errors ? err.errors.join(", ") : "Failed to create shift."
        );
        setSaving(false);
      });
  }

  function handleDelete(shiftId) {
    destroy(`/v1/shifts/${shiftId}`)
      .then(() => {
        // Another immutable update: .filter() returns a new array without the deleted shift.
        setShiftList(shiftList.filter((s) => s.data.id !== shiftId));
      })
      .catch(() => {});
  }

  function handleCancel() {
    setShowForm(false);
    setFormError(null);
    setDate("");
    setStartTime("09:00");
  }

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Recent Shifts</h5>

        {recentShifts.length === 0 ? (
          <p className="text-muted">No shifts at current assignment.</p>
        ) : (
          <table className="table table-striped">
            <thead>
              <tr style={{ fontSize: "0.85rem" }}>
                <th>Date</th>
                <th>Start</th>
                <th>End</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentShifts.map((shift) => {
                const attr = shift.data.attributes;
                return (
                  // `key` must be unique and stable across renders.
                  <tr key={`shift-${shift.data.id}`}>
                    <td>{FormattedDate(attr.date)}</td>
                    <td>{attr.start_time}</td>
                    {/* `||` falls back to "—" when end_time is null (shift not finished). */}
                    <td>{attr.end_time || "—"}</td>
                    <td style={{ textTransform: "capitalize" }}>{attr.status}</td>
                    <td style={{ width: "1rem" }}>
                      {/* Only pending shifts are deletable. `&&` renders the button only when
                          the condition is true; when false, React renders nothing. */}
                      {attr.status === "pending" && (
                        <button
                          className="btn btn-sm p-0 border-0 bg-transparent"
                          style={{ color: "#c62828", lineHeight: 1 }}
                          title="Remove shift"
                          // Wrap in an arrow function so handleDelete runs on CLICK,
                          // not during render. Writing onClick={handleDelete(id)} would
                          // call it immediately — a very common React mistake.
                          onClick={() => handleDelete(shift.data.id)}
                        >
                          <i className="bi bi-x-circle"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Ternary toggles between the open form and the single "Add Shift" button. */}
        {showForm ? (
          <div
            className="mt-3 p-3 rounded"
            style={{
              background: "#f8f5f2",
              border: "1px solid #e8e0d8",
            }}
          >
            {/* Render the error banner only when formError is truthy. */}
            {formError && (
              <div className="alert alert-danger py-2 mb-2" style={{ fontSize: "0.85rem" }}>
                {formError}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="row g-2 align-items-end">
                <div className="col-auto">
                  <label
                    className="form-label mb-1"
                    style={{ fontSize: "0.8rem", fontWeight: 600 }}
                  >
                    Date
                  </label>
                  {/* Controlled input: React state (`date`) drives `value`, and every
                      keystroke fires onChange to update that state. The input on screen
                      is always whatever `date` says it is. */}
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="col-auto">
                  <label
                    className="form-label mb-1"
                    style={{ fontSize: "0.8rem", fontWeight: 600 }}
                  >
                    Start Time
                  </label>
                  <input
                    type="time"
                    step="900"
                    className="form-control form-control-sm"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div className="col-auto d-flex gap-2 align-items-center">
                  {/* Disabled while a POST is in flight; label swaps to give feedback. */}
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={saving}
                  >
                    {saving ? "Saving…" : "Save Shift"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: "none",
                      border: "none",
                      color: "#888",
                      padding: "0.3rem 0.25rem",
                      fontSize: "0.85rem",
                    }}
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-2">
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setShowForm(true)}
            >
              <i className="bi bi-plus-circle me-1"></i>Add Shift
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployeeShifts;
