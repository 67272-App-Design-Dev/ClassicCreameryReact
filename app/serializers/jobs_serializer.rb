class JobsSerializer
  include FastJsonapi::ObjectSerializer
  attributes :name, :description
end