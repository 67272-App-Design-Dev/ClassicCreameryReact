class EmployeesController < ApplicationController
  before_action :set_employee, only: [:show, :edit, :update, :destroy]
  before_action :check_login
  authorize_resource

  def index
    # get data on all employees and paginate the output to 10 per page
    if current_user.admin_role?
      @active_employees = Employee.active.alphabetical.to_a #.paginate(page: params[:page]).per_page(10)
      @inactive_employees = Employee.inactive.alphabetical.to_a #.paginate(page: params[:page]).per_page(10)
    else
      # is a manager (...since employees don't have access to this action in ability.rb)
      store = current_user.current_assignment.store
      @active_employees = store.employees.alphabetical.to_a.uniq #.paginate(page: params[:page]).per_page(10)
      @inactive_employees = []  # managers should only see active employees
    end
  end

  def show
    retrieve_employee_assignments
    retrieve_employee_shifts  
  end

  def new
    @employee = Employee.new
  end

  def edit
  end

  def create
    @employee = Employee.new(employee_params)
    if @employee.save
      redirect_to @employee, notice: "Successfully added #{@employee.proper_name} as an employee."
    else
      render action: 'new'
    end
  end

  def update
    if @employee.update(employee_params)
      redirect_to @employee, notice: "Updated #{@employee.proper_name}'s information."
    else
      render action: 'edit'
    end
  end

  def destroy
    if @employee.destroy
      redirect_to employees_path, notice: "Removed #{@employee.proper_name} from the system."
    else
      retrieve_employee_assignments
      retrieve_employee_shifts
      render action: 'show'
    end
  end

  private
  # Use callbacks to share common setup or constraints between actions.
  def set_employee
    @employee = Employee.find(params[:id])
  end

  # Never trust parameters from the scary internet, only allow the white list through.
  def employee_params
    params.require(:employee).permit(:first_name, :last_name, :ssn, :phone, :date_of_birth, :role, :username, :password, :password_confirmation, :active)
  end

  def retrieve_employee_assignments
    @current_assignment = @employee.current_assignment
    @other_assignments = @employee.assignments.to_a - [@current_assignment]
  end

  def retrieve_employee_shifts
    @upcoming_shifts = @employee.shifts.upcoming.chronological.for_next_days(7)
    @past_shifts = @employee.shifts.upcoming.past.for_past_days(7)
  end

end
