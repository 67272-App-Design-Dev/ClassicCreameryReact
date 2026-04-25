module Api::V1
  class EmployeesController < ApiController

    def index
      @employees = Employee.active.alphabetical.all
      render json: EmployeeSerializer.new(@employees)
    end

    def spotlight
      @employee = Employee.find(params[:id])
      render json: EmployeeSpotlightSerializer.new(@employee)
    end

    def employees_search
      text = params[:text]
      render json: { employees: Employee.search(text).map {|employee| EmployeeSerializer.new(employee)} }
    end
  end

end