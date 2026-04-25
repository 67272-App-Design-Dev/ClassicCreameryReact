class ShiftsController < ApplicationController

  before_action :set_shift, only: [:show, :edit, :update, :destroy]
  before_action :check_login
  authorize_resource

  def index
    # get data on all shifts and paginate the output to 10 per page
    @upcoming_shifts = Shift.upcoming.chronological.paginate(page: params[:page]).per_page(10)
    @past_shifts = Shift.past.chronological.paginate(page: params[:page]).per_page(10)
  end

  def show
    @employee = @shift.employee
    @store = @shift.store
    @shift_jobs = @shift.shift_jobs.alphabetical
  end

  def new
    @shift = Shift.new
  end

  def edit
  end

  def create
    @shift = Shift.new(shift_params)
    if @shift.save
      redirect_to @shift, notice: "Successfully added shift to the system."
    else
      render action: 'new'
    end
  end

  def update
    if @shift.update(shift_params)
      redirect_to @shift, notice: "Updated shift information."
    else
      render action: 'edit'
    end
  end

  def destroy
    if @shift.destroy
      redirect_to shifts_path, notice: "Removed shift from the system"
    else
      @shift_jobs = @shift.shift_jobs.alphabetical
      render action: 'show'
    end
  end

  # TIME CLOCK ACTIONS (traditional HTML)
  # def time_clock
  #   # React component handles fetching and displaying shift data
  # end

  # def time_in
  #   get_shift_for_today
  #   redirect_if_no_shift_today if @shift_today.nil?
  #   if @shift_today
  #     clock = TimeClock.new(@shift_today)
  #     if clock.start_shift_at()
  #       redirect_to home_path, notice: "Your shift has started."
  #     end
  #   end
  # end

  # def time_out
  #   get_shift_for_today
  #   redirect_if_no_shift_today if @shift_today.nil?
  #   if @shift_today
  #     clock = TimeClock.new(@shift_today)
  #     if clock.end_shift_at()
  #       redirect_to home_path, notice: "Your shift has ended."
  #     end
  #   end
  # end

  private
  def set_shift
    @shift = Shift.find(params[:id])
  end

  # def get_shift_for_today
  #   for_today = DateRange.new(Date.current)
  #   @shift_today = current_user.shifts.for_dates(for_today).first
  # end

  # def redirect_if_no_shift_today
  #   if @shift_today.nil?
  #     redirect_to home_path, notice: "You do not have any shifts today"
  #   end
  # end

  def shift_params
    params.require(:shift).permit(:assignment_id, :date, :start_time, :end_time, :notes, :status)
  end

end

