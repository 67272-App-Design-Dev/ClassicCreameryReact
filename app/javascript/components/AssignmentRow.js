import React from "react";
import FormattedDate from "./FormattedDate";
import { get, post, put } from "../api";

function AssignmentRow({ assignment, onTerminate }) {
  const { start_date, employee, level } = assignment.data.attributes;

  const handleClick = () => {
    onTerminate(assignment.data.id);
  };

  return (
    <tr>
      <td>{employee}</td>
      <td>{level}</td>
      <td>{FormattedDate(start_date)}</td>
      <td>
        <i
          className="bi bi-x-square-fill"
          onClick={handleClick}
          style={{ cursor: 'pointer', color: '#ff4757' }}
        ></i>
      </td>
    </tr>
  );
}

export default AssignmentRow;