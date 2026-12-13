module Api
  class EventsController < ApplicationController
    before_action :require_admin!, except: :index
    before_action :set_event, only: %i[update destroy add_seats]

    def index
      events = Event.all
      events = events.upcoming if params[:upcoming].to_s == "true"
      events = events.search_by_name(params[:name]) if params[:name].present?
      render json: events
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
      seats = params[:seats].to_i

      if seats.positive?
        @event.increment!(:available_seats, seats)
        render json: @event, status: :ok
      else
        render json: { errors: ["Seats must be a positive number"] }, status: :unprocessable_content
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

    def set_event
      @event = Event.find(params[:id])
    end

    def event_params
      params.permit(:event_code, :name, :category, :venue, :event_date_time, :ticket_price, :available_seats)
    end
  end
end
