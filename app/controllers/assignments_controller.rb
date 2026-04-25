class AssignmentsController < ApplicationController
  before_action :set_assignment, only: [:show, :edit, :update, :destroy]
  before_action :check_login
  authorize_resource

  def index
      @current_assignments = Assignment.current.chronological.to_a #.paginate(page: params[:page]).per_page(10)
      @past_assignments = Assignment.past.chronological.to_a #.paginate(page: params[:page]).per_page(10)

      # for phase 4 only...
      if current_user.employee_role?
        @current_assignments = [current_user.current_assignment]
        @past_assignments = current_user.assignments.past.chronological.to_a
      else
      # is a manager or admin
        @current_assignments = Assignment.current.chronological.to_a #.paginate(page: params[:page]).per_page(10)
        @past_assignments = Assignment.past.chronological.to_a #.paginate(page: params[:page]).per_page(10)
      end
  end

  def show
    @upcoming_shifts = @assignment.shifts.upcoming.chronological
    @past_shifts = @assignment.shifts.past.chronological.paginate(page: params[:page]).per_page(10)
    @store = @assignment.store
    @employee = @assignment.employee
  end

  def new
    @assignment = Assignment.new
  end

  def edit
  end

  def create
    @assignment = Assignment.new(assignment_params)
    @assignment.start_date = Date.current
    if @assignment.save
      redirect_to assignments_path, notice: "Successfully added the assignment."
    else
      render action: 'new'
    end
  end

  def update
    if @assignment.update(assignment_params)
      redirect_to assignments_path, notice: "Updated assignment information."
    else
      render action: 'edit'
    end
  end

  def destroy
    if @assignment.destroy
      redirect_to assignments_path, notice: "Removed assignment from the system."
    else
      @store = @assignment.store
      @employee = @assignment.employee
      render action: 'show'
    end
  end

  private
  # Use callbacks to share common setup or constraints between actions.
  def set_assignment
    @assignment = Assignment.find(params[:id])
  end

  # Never trust parameters from the scary internet, only allow the white list through.
  def assignment_params
    params.require(:assignment).permit(:store_id, :employee_id, :start_date, :end_date, :pay_grade_id)
  end

end

