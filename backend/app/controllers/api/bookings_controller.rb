module Api
  class BookingsController < ApplicationController
    def create
      tickets = params[:tickets]
      unless tickets.is_a?(Integer) ? tickets >= 1 : tickets.to_s.match?(/\A[1-9]\d*\z/)
        return render json: { errors: ["Tickets must be an integer greater than or equal to 1"] },
                      status: :unprocessable_content
      end
      quantity = tickets.to_i

      booking = nil
      error = nil

      Booking.transaction do
        event = Event.lock.find(params[:id])

        if event.event_date_time <= Time.current
          error = "Event has already taken place"
        elsif quantity > event.available_seats
          error = "Not enough seats available"
        else
          booking = current_user.bookings.build(event: event, quantity: quantity)
          if booking.save
            event.decrement!(:available_seats, quantity)
          else
            error = booking.errors.full_messages
          end
        end
      end

      if error
        render json: { errors: Array(error) }, status: :unprocessable_content
      else
        render json: booking, status: :created
      end
    end

    def me
      render json: current_user.bookings.includes(:event).order(created_at: :desc, id: :desc)
    end

    def cancel
      booking = Booking.find(params[:id])
      return head :forbidden unless booking.user_id == current_user.id

      Booking.transaction do
        booking.lock!
        event = Event.lock.find(booking.event_id)

        if booking.status == "cancelled" || event.event_date_time <= Time.current
          render json: { errors: ["Booking cannot be cancelled"] }, status: :unprocessable_content
        else
          booking.update!(status: "cancelled")
          event.increment!(:available_seats, booking.quantity)
          render json: booking, status: :ok
        end
      end
    end
  end
end
