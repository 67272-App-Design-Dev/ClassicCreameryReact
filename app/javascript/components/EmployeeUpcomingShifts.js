import React from "react";
import FormattedDate from "./FormattedDate";

function EmployeeUpcomingShifts({ shifts }) {
  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Upcoming Shifts</h5>
        {shifts.length === 0 ? (
          <p className="text-muted">No upcoming shifts scheduled.</p>
        ) : (
          <table className="table table-striped" style={{ fontSize: '0.9rem' }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Store</th>
                <th>Start Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shifts.map((shift) => {
                const attr = shift.attributes;
                const statusLabel = attr.status
                  ? attr.status.charAt(0).toUpperCase() + attr.status.slice(1)
                  : "";
                return (
                  <tr key={shift.id}>
                    <td>{FormattedDate(attr.date)}</td>
                    <td>{attr.store}</td>
                    <td>{attr.start_time}</td>
                    <td>{statusLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default EmployeeUpcomingShifts;
