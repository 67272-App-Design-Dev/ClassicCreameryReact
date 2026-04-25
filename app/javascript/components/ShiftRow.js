import React from "react";
import Select from "react-select";
import { get, post } from "../api";

function ShiftRow({ shift }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [jobs, setJobs] = React.useState([]);
  const [allJobs, setAllJobs] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const { employee, start_time, status } = shift.data.attributes;
  const employeeName = employee.data.attributes.name;
  const canAddJobs = status === "finished";

  const handlePlusClick = (e) => {
    e.stopPropagation();
    if (!isExpanded) {
      setLoading(true);
      Promise.all([
        get(`/v1/shifts/${shift.data.id}/jobs_list`),
        get(`/v1/jobs`)
      ])
        .then(([jobsResponse, allJobsResponse]) => {
          setJobs(jobsResponse.data);
          setAllJobs(allJobsResponse.data);
          setIsExpanded(true);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load jobs:", err);
          setLoading(false);
        });
    } else {
      setIsExpanded(false);
    }
  };

  const handleAddJob = (selectedOption) => {
    if (!selectedOption) return;
    setError(null);
    post(`/v1/shifts/${shift.data.id}/add_job`, {
      shift_job: { job_id: selectedOption.value }
    })
      .then(() => get(`/v1/shifts/${shift.data.id}/jobs_list`))
      .then((jobsResponse) => {
        setJobs(jobsResponse.data);
        setError(null);
      })
      .catch((err) => {
        console.error("Failed to add job:", err);
        if (err.errors && Array.isArray(err.errors)) {
          setError(err.errors.join(", "));
        } else if (err.message) {
          setError(err.message);
        } else {
          setError("Failed to add job. Please try again.");
        }
      });
  };

  const statusLabel = status ? status.charAt(0).toUpperCase() + status.slice(1) : "";

  return (
    <>
      <tr>
        <td>{employeeName}</td>
        <td>{start_time}</td>
        <td>{statusLabel}</td>
        <td>
          {canAddJobs && (
            <button
              className="btn btn-sm p-0 border-0 bg-transparent"
              onClick={handlePlusClick}
              title="Add jobs to this shift"
            >
              <i className="bi bi-plus-circle-fill" style={{ color: '#4caf50', fontSize: '1.2rem' }}></i>
            </button>
          )}
        </td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan="4" style={{ backgroundColor: '#f8f9fa', padding: '15px' }}>
            <strong>Jobs Completed:</strong>
            {loading ? (
              <span> Loading...</span>
            ) : jobs.length > 0 ? (
              <ul style={{ marginBottom: '15px', marginTop: '10px' }}>
                {jobs.map((job) => (
                  <li key={job.id}>{job.attributes.jobs}</li>
                ))}
              </ul>
            ) : (
              <div style={{ marginBottom: '15px' }}> No jobs completed yet.</div>
            )}
            {!loading && (
              <div style={{ marginTop: '15px' }}>
                <label className="form-label" style={{ marginBottom: '5px', display: 'block' }}>
                  Add Job:
                </label>
                <Select
                  options={allJobs
                    .filter((job) => !jobs.some((completedJob) => completedJob.attributes.jobs === job.attributes.name))
                    .map((job) => ({ value: job.id, label: job.attributes.name }))}
                  onChange={handleAddJob}
                  placeholder="Select a job to add..."
                  isClearable
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />
                {error && (
                  <div style={{ color: '#ff4757', marginTop: '10px', fontSize: '0.9rem' }}>
                    <strong>Error:</strong> {error}
                  </div>
                )}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

export default ShiftRow;
