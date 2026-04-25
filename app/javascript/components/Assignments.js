import React from "react";
import FormattedDate from "./FormattedDate";
import AssignmentRow from "./AssignmentRow"
import { get, post, put } from "../api";
import AsyncSelect from "react-select/async";
import Select from "react-select";

// create the editor component (not exported)
function AssignmentEditor({ onSave, close, currentAssignments }) {
  const [employeeId, setEmployeeId] = React.useState();
  const [payGradeId, setPayGradeId] = React.useState();
  const [levelOptions, setLevelOptions] = React.useState([]);

  React.useEffect(() => {
    get(`/v1/pay_grades`).then((response) => {
      setLevelOptions(
        response.data.map((pay_grade) => {
          const level = pay_grade.attributes.level;
          return {
            value: pay_grade.id,
            label: `${level}`,
          };
        })
      );
    });
  }, []);

  function loadEmployeeOptions(string, callback) {
    if (!string || string.length < 2) {
      callback([]);
      return;
    }

    get(`/v1/employees_search?text=${string}`).then((response) => {
      callback(
        response.employees.map((employee) => {
          const employeeData = employee.data.attributes;
          return {
            value: employee.data.id,
            label: employeeData.name,
          };
        })
      );
    });
  }

  return (
    <div className="mt-3">
      <div className="mb-3">
        <label className="form-label">Select Employee:</label>
        <AsyncSelect
          cacheOptions
          defaultOptions
          loadOptions={loadEmployeeOptions}
          onChange={({ value }) => setEmployeeId(value)}
          placeholder="Type to search employees..."
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Select Pay Grade Level:</label>
        <Select
          options={levelOptions}
          onChange={({ value }) => setPayGradeId(value)}
          placeholder="Select level..."
        />
      </div>

      <div>
        <button className="btn btn-primary" onClick={() => onSave(employeeId, payGradeId)}>
          Save
        </button>
        <button className="btn btn-secondary ms-2" onClick={close}>Cancel</button>
      </div>
    </div>
  );
}

function Assignments({ assignments, storeId }) {
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [currentAssignments, setCurrentAssignments] = React.useState(assignments);

  function handleTerminateAssignment(assignmentId) {
    // Call API to end the assignment
    put(`/v1/end_assignment/${assignmentId}`, {}).then(() => {
      // Remove the assignment from the list
      setCurrentAssignments(
        currentAssignments.filter((assignment) => assignment.data.id !== assignmentId)
      );
    });
  };

  function onSave(employeeId, payGradeId) {
    console.log("Saving assignment:", { employeeId, payGradeId, storeId });

    post(`/v1/stores/${storeId}/add_assignment`, {
      assignment: {
        employee_id: employeeId,
        pay_grade_id: payGradeId,
      }
    })
      .then((response) => {
        console.log("Save successful:", response);
        setEditorOpen(false);

        // Add new assignment and sort alphabetically by employee name
        const newAssignments = [response].concat(currentAssignments);
        const sortedAssignments = newAssignments.sort((a, b) => {
          const nameA = a.data.attributes.employee.toLowerCase();
          const nameB = b.data.attributes.employee.toLowerCase();
          return nameA.localeCompare(nameB);
        });

        setCurrentAssignments(sortedAssignments);
      })
      .catch((error) => {
        console.error("Save failed:", error);
      });
  }

  return (
    <>
      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Current Employees</h5>
            <table className="table table-striped">
              <thead>
                <tr style={{ fontSize: '0.9rem' }}>
                  <th>Employee</th>
                  <th>Level</th>
                  <th>Start Date</th>
                  <th>&nbsp;</th>
                </tr>
              </thead>
              <tbody>
              {currentAssignments.map((assignment) => (
                <AssignmentRow
                  key={`assignment-${assignment.data.id}`}
                  assignment={assignment}
                  onTerminate={handleTerminateAssignment}
                />
              ))}
              </tbody>
            </table>

            {editorOpen ? (
              <AssignmentEditor
                onSave={onSave}
                close={() => setEditorOpen(false)}
                currentAssignments={currentAssignments}
              />
            ) : (
              <button
                className="btn btn-primary mt-3"
                onClick={() => setEditorOpen(true)}
              >
                Add Assignment
              </button>
            )}
        </div>
      </div>
    </>
  );
}

export default Assignments;