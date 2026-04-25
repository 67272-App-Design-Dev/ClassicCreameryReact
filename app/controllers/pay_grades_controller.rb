class PayGradesController < ApplicationController
  before_action :set_pay_grade, only: [:show, :edit, :update, :destroy]
  before_action :check_login
  authorize_resource

  def index
    # get data on all pay_grades, active and inactive
    @active_pay_grades = PayGrade.active.alphabetical.to_a
    @inactive_pay_grades = PayGrade.inactive.alphabetical.to_a
  end

  def show
    @pay_grade_rate_history = @pay_grade.pay_grade_rates.chronological
  end

  def new
    @pay_grade = PayGrade.new
  end

  def edit
  end

  def create
    @pay_grade = PayGrade.new(pay_grade_params)
    if @pay_grade.save
      redirect_to pay_grades_path, notice: "Successfully added new pay grade to the system."
    else
      render action: 'new'
    end
  end

  def update
    if @pay_grade.update(pay_grade_params)
      redirect_to pay_grades_path, notice: "Updated pay grade information."
    else
      render action: 'edit'
    end
  end

  private
  def set_pay_grade
    @pay_grade = PayGrade.find(params[:id])
  end

  # Never trust parameters from the scary internet, only allow the white list through.
  def pay_grade_params
    params.require(:pay_grade).permit(:level, :active)
  end
end
