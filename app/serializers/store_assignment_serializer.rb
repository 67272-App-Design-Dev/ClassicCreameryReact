class StoreAssignmentSerializer
  include FastJsonapi::ObjectSerializer
  set_type :assignment
  attributes :start_date
  attribute :employee do |object|
    object.employee.name
  end 
  attribute :level do |object|
    object.pay_grade.level
  end
end
