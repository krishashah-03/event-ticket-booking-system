module Api
  class EventsController < ApplicationController
    before_action :require_admin!, except: %i[index search]
    before_action :set_event, only: %i[update destroy add_seats]

    rescue_from ActiveRecord::RecordNotUnique do
      render json: { errors: ["Event code has already been taken"] }, status: :unprocessable_content
    end

    rescue_from Date::Error do
      render json: { errors: ["Dates must be in YYYY-MM-DD format"] }, status: :unprocessable_content
    end

    def index
      render json: filter_events(Event.upcoming)
    end

    def search
      scope = date_range_given? ? Event.all : Event.upcoming
      render json: filter_events(scope)
    end

    def create
      event = Event.new(event_params)

      if event.save
        render json: event, status: :created
      else
        render json: { errors: event.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def update
      if @event.update(event_params)
        render json: @event, status: :ok
      else
        render json: { errors: @event.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def add_seats
      seats = params[:seats]
      valid = seats.is_a?(Integer) ? seats.positive? : seats.to_s.match?(/\A[1-9]\d*\z/)

      if valid
        @event.increment!(:available_seats, seats.to_i)
        render json: @event, status: :ok
      else
        render json: { errors: ["Seats must be a positive whole number"] }, status: :unprocessable_content
      end
    end

    def destroy
      if @event.destroy
        head :no_content
      else
        render json: { errors: ["Event cannot be deleted because it has bookings"] }, status: :unprocessable_content
      end
    end

    private

    def require_admin!
      head :forbidden unless current_user.admin?
    end

    def filter_events(events)
      events = events.search_by_name(params[:name]) if params[:name].present?
      events = events.search_by_venue(params[:venue]) if params[:venue].present?
      events = events.search_by_category(params[:category]) if params[:category].present?
      events = events.starting_from(Date.iso8601(params[:start_date]).beginning_of_day) if params[:start_date].present?
      events = events.starting_until(Date.iso8601(params[:end_date]).end_of_day) if params[:end_date].present?
      events = events.priced_at_least(params[:min_price]) if params[:min_price].present?
      events = events.priced_at_most(params[:max_price]) if params[:max_price].present?
      events.order(:event_date_time)
    end

    def date_range_given?
      params[:start_date].present? || params[:end_date].present?
    end

    def set_event
      @event = Event.find(params[:id])
    end

    def event_params
      params.permit(:event_code, :name, :category, :venue, :event_date_time, :ticket_price, :available_seats)
    end
  end
end
