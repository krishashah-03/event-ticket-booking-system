require 'rails_helper'

RSpec.describe Booking, type: :model do
  let(:user) { User.create!(email_address: 'user@example.com', password: 'password123') }
  let(:event) do
    Event.create!(
      event_code: 'EVT101',
      name: 'Tech Conference',
      category: 'Conference',
      venue: 'City Hall',
      event_date_time: 1.week.from_now,
      ticket_price: 25.50,
      available_seats: 10
    )
  end

  describe 'quantity validation' do
    it 'is valid with a positive whole quantity' do
      booking = Booking.new(user: user, event: event, quantity: 2)

      expect(booking).to be_valid
    end

    it 'is invalid without a quantity' do
      booking = Booking.new(user: user, event: event, quantity: nil)

      expect(booking).not_to be_valid
      expect(booking.errors[:quantity]).to include('is not a number')
    end

    it 'is invalid with a quantity of zero' do
      booking = Booking.new(user: user, event: event, quantity: 0)

      expect(booking).not_to be_valid
      expect(booking.errors[:quantity]).to include('must be greater than 0')
    end

    it 'is invalid with a negative quantity' do
      booking = Booking.new(user: user, event: event, quantity: -1)

      expect(booking).not_to be_valid
      expect(booking.errors[:quantity]).to include('must be greater than 0')
    end

    it 'is invalid with a non-integer quantity' do
      booking = Booking.new(user: user, event: event, quantity: 1.5)

      expect(booking).not_to be_valid
      expect(booking.errors[:quantity]).to include('must be an integer')
    end
  end

  describe 'total price' do
    it 'is calculated as the ticket price multiplied by the quantity' do
      booking = Booking.create!(user: user, event: event, quantity: 3)

      expect(booking.total_price).to eq(76.50)
    end

    it 'keeps the original total price when the event ticket price changes later' do
      booking = Booking.create!(user: user, event: event, quantity: 3)

      event.update!(ticket_price: 50)
      booking.update!(status: 'cancelled')

      expect(booking.reload.total_price).to eq(76.50)
    end
  end

  describe '#cancellable?' do
    it 'is true for a confirmed booking on an event that has not started' do
      booking = Booking.create!(user: user, event: event, quantity: 1)

      expect(booking).to be_cancellable
    end

    it 'is false for a cancelled booking' do
      booking = Booking.create!(user: user, event: event, quantity: 1)
      booking.update!(status: 'cancelled')

      expect(booking).not_to be_cancellable
    end

    it 'is false once the event has started' do
      booking = Booking.create!(user: user, event: event, quantity: 1)
      event.update_columns(event_date_time: 1.hour.ago)

      expect(booking.reload).not_to be_cancellable
    end
  end
end
