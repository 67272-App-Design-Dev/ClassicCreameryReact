class StoreSerializer
  include FastJsonapi::ObjectSerializer
  attributes :name, :active
  attribute :address do |object|
    "#{object.street}, #{object.city}, #{object.state} #{object.zip}"
  end
  
  attribute :num_current_employees do |object|
    object.assignments.current.count
  end

  attribute :current_manager do |object|
    object.assignments.current.select{|a| a.employee.manager_role?}.first.employee.name
  end

  attribute :list_current_assignments do |object|
    object.assignments.current.by_employee.select{|a| a.employee.employee_role?}.map do |assignment|
      StoreAssignmentSerializer.new(assignment).serializable_hash
    end
  end

  attribute :shifts_today do |object|
    object.shifts.for_dates(DateRange.new(Date.current)).map do |shift|
      ShiftSerializer.new(shift).serializable_hash
    end
  end
end
