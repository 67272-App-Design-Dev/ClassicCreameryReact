import React from "react";
import { get } from "../api";
import EmployeeOverview from "./EmployeeOverview";
import EmployeeAssignments from "./EmployeeAssignments";
import EmployeeShifts from "./EmployeeShifts";

// Container component: fetches one employee's data and hands slices of it
// to three presentational children. Renders almost no UI of its own.
function Employee({ employeeId }) {
  // Three pieces of state, each with its own setter.
  // `employee` starts as null because the data isn't here until the fetch resolves.
  const [employee, setEmployee] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  
  // Now we go get the data for this container with a call to our API. Note
  // that this API call with get all the data needed for all three components 
  // in one efficient call: Overview, Assignments, and Shifts.  Also note that 
  // useEffect runs AFTER the component renders. The [employeeId] dependency
  // array means: run once on mount, and run again any time employeeId changes.
  React.useEffect(() => {
    get(`/v1/spotlight/${employeeId}`)
      .then((response) => {
        setEmployee(response);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load employee data.");
        // Flip loading off even on failure — otherwise the user is stuck on "Loading..."
        setLoading(false);
      });
  }, [employeeId]);

  // Early returns: guard against rendering the real UI before the data arrives.
  // Without these, `employee.data.attributes` below would crash while employee is null.
  if (loading) return <div>Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  // Alias to save typing in the JSX below. The API returns a JSON:API payload
  // shaped like { data: { id, attributes: {...} } }.
  const employeeData = employee.data.attributes;

  return (
    // <> ... </> is a React fragment — lets us return multiple elements
    // without wrapping them in an extra <div>.
    <>
      <h4>
        Employee #{employee.data.id}: {employeeData.name}
      </h4>

      {/* Bootstrap 2-column grid. On small screens the columns stack (col-12);
          on large screens they sit side-by-side (col-lg-6 = half width). */}
      <div className="row mt-3">
        <div className="col-12 col-lg-6">
          <div className="mt-2">
            {/* Each child gets only the slice of data it needs. */}
            <EmployeeOverview employee={employee} />
          </div>
          <div className="mt-2">
            <EmployeeAssignments assignments={employeeData.assignment_history} />
          </div>
        </div>
        <div className="col-12 col-lg-6 mt-2">
          {/* EmployeeShifts is interactive (add/delete). It needs the id to POST
              new shifts, and the initial shift list to seed its own state. */}
          <EmployeeShifts employeeId={employee.data.id} shifts={employeeData.shifts_at_current_assignment} />
        </div>
      </div>
    </>
  );
}

export default Employee;
