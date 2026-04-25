import React from "react";
import FormattedDate from "./FormattedDate";

// Also presentational — takes an array of assignments and renders a table.
function EmployeeAssignments({ assignments }) {
  // Empty-state early return: new employees may have no history yet.
  // Returning here keeps the main table code below free of if/else nesting.
  if (assignments.length === 0) {
    return (
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Assignment History</h5>
          <p>No assignment history.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Assignment History</h5>
        <table className="table table-striped">
          <thead>
            <tr style={{ fontSize: "0.9rem" }}>
              <th>Store</th>
              <th>Level</th>
              <th>Start</th>
              <th>End</th>
            </tr>
          </thead>
          <tbody>
            {/* .map() is React's standard pattern for rendering a list:
                one element in, one element out. */}
            {assignments.map((assignment) => {
              const attr = assignment.data.attributes;
              return (
                // `key` is required when rendering lists — React uses it to
                // track which row is which across re-renders. Must be unique.
                <tr key={`assignment-${assignment.data.id}`}>
                  <td>{attr.store}</td>
                  <td>{attr.pay_grade}</td>
                  <td>{FormattedDate(attr.start_date)}</td>
                  {/* If end_date is null, the assignment is ongoing — show "Current". */}
                  <td>{attr.end_date ? FormattedDate(attr.end_date) : "Current"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EmployeeAssignments;
