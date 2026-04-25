import React from "react";
import ShiftRow from "./ShiftRow";
import Select from "react-select";
import { get, post, put } from "../api";


function Shifts({ shifts }) {
  const [currentShifts, setCurrentShifts] = React.useState(shifts || []);

  return (
    <>
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Today's Shifts</h5>
            <table className="table table-striped">
              <thead>
                <tr style={{ fontSize: '0.9rem' }}>
                  <th>Employee</th>
                  <th>Start Time</th>
                  <th>Status</th>
                  <th>&nbsp;</th>
                </tr>
              </thead>
              <tbody>
                {currentShifts.map((shift) => (
                  <ShiftRow
                    key={`shift-${shift.data.id}`}
                    shift={shift}
                  />
                ))}
              </tbody>
            </table>
        </div>
      </div>
    </>
  );
}

export default Shifts;