class PayrollsController < ApplicationController
  before_action :check_login

  def employee_form
    authorize! :employee_form, :payrolls_controller
    @employees = Employee.active.alphabetical.to_a
  end

  # def store_form
  #   authorize! :store_form, :payrolls_controller
  # end

  def employee_report
    authorize! :employee_report, :payrolls_controller
    @employee = Employee.find(params["employee_id"])
    @dates = DateRange.new(params["start_date"].to_date, params["end_date"].to_date)
    calculator = PayrollCalculator.new(@dates)
    @employee_payroll = calculator.create_payroll_record_for(@employee)
  end

  # def store_report
  #   authorize! :store_report, :payrolls_controller
  #   if current_user.manager_role?
  #     @store = Store.find(current_user.current_assignment.store.id)
  #   else
  #     @store = Store.find(params["store_id"])
  #   end
  #   @dates = DateRange.new(params["start_date"].to_date, params["end_date"].to_date)
  #   calculator = PayrollCalculator.new(@dates)
  #   @store_payroll = calculator.create_payrolls_for(@store)
  # end

end