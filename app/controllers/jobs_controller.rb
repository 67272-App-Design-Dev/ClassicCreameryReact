class JobsController < ApplicationController
  before_action :set_job, only: [:edit, :update, :destroy]
  before_action :check_login
  authorize_resource

  def index
    # get data on all jobs, active and inactive
    @active_jobs = Job.active.alphabetical.to_a
    @inactive_jobs = Job.inactive.alphabetical.to_a
  end

  def new
    @job = Job.new
  end

  def edit
  end

  def create
    @job = Job.new(job_params)
    if @job.save
      redirect_to jobs_path, notice: "Successfully added #{@job.name} to the system."
    else
      render action: 'new'
    end
  end

  def update
    if @job.update(job_params)
      redirect_to jobs_path, notice: "Updated job information."
    else
      render action: 'edit'
    end
  end

  def destroy
    if @job.destroy
      redirect_to jobs_path, notice: "Removed #{@job.name} from the system"
    else
      @active_jobs = Job.active.alphabetical.to_a
      @inactive_jobs = Job.inactive.alphabetical.to_a
      render action: 'index'
    end
  end

  private
  def set_job
    @job = Job.find(params[:id])
  end

  # Never trust parameters from the scary internet, only allow the white list through.
  def job_params
    params.require(:job).permit(:name, :description, :active)
  end
end
