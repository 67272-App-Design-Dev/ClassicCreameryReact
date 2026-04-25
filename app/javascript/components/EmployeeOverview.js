import React from "react";

// Purely presentational: no state, no effects, no event handlers.
// Data in, markup out. Easy to test, easy to reuse.
function EmployeeOverview({ employee }) {
  const data = employee.data.attributes;

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Employee Overview</h5>
        <p><b>Phone:</b> {data.phone}</p>
        <p><b>Date of Birth:</b> {data.date_of_birth}</p>
        <p><b>Role:</b> {data.role}</p>
        <p><b>Current Store:</b> {data.current_store}</p>
        {/* Inline ternary turns a boolean from the API into human-readable text. */}
        <p><b>Status:</b> {data.active ? "Active" : "Inactive"}</p>
      </div>
    </div>
  );
}

export default EmployeeOverview;
