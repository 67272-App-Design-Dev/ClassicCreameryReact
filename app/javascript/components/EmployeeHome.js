import React from "react";
import { get } from "../api";
import EmployeeOverview from "./EmployeeOverview";
import EmployeeUpcomingShifts from "./EmployeeUpcomingShifts";
import TimeClock from "./TimeClock";

function EmployeeHome({ employeeId }) {
  const [employee, setEmployee] = React.useState(null);
  const [upcomingShifts, setUpcomingShifts] = React.useState([]);
  const [currentShift, setCurrentShift] = React.useState(undefined);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    Promise.all([
      get(`/v1/spotlight/${employeeId}`),
      get("/v1/my_upcoming_shifts"),
      get("/v1/current_shift"),
    ])
      .then(([empResponse, shiftsResponse, clockResponse]) => {
        setEmployee(empResponse);
        setUpcomingShifts(shiftsResponse.data || []);
        setCurrentShift(clockResponse.data || null);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load home page data.");
        setLoading(false);
      });
  }, [employeeId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  function handleShiftUpdate(updatedShift) {
    setUpcomingShifts((prev) =>
      prev.map((s) => (s.id === updatedShift.id ? updatedShift : s))
    );
  }

  const showTimeClock =
    currentShift &&
    currentShift.attributes.status !== "finished";

  return (
    <div className="row gx-3">
      <div className="col-12 col-lg-8">
        <EmployeeOverview employee={employee} />
        <div className="mt-3">
          <EmployeeUpcomingShifts shifts={upcomingShifts} />
        </div>
      </div>
      <div className="col-12 col-lg-4 mt-2 mt-lg-0">
        {showTimeClock && <TimeClock compact={true} onShiftUpdate={handleShiftUpdate} />}
      </div>
    </div>
  );
}

export default EmployeeHome;
