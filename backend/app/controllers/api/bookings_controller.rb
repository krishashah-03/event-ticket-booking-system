module Api
  class BookingsController < ApplicationController
    def create
      booking = nil
      error = nil

      Booking.transaction do
        event = Event.lock.find(params[:event_id])
        quantity = params[:quantity].to_i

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

    def cancel
      booking = Booking.find(params[:id])
      return head :forbidden unless booking.user_id == current_user.id

      Booking.transaction do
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
