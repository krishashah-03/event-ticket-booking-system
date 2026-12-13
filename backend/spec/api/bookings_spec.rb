require 'rails_helper'

RSpec.describe 'Bookings API', type: :request do
  let(:user) { User.create!(email_address: 'user@example.com', password: 'password123') }

  let!(:event) do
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

  def auth_headers_for(user)
    { 'Authorization' => "Bearer #{JsonWebToken.encode({ user_id: user.id })}" }
  end

  describe 'POST /api/bookings' do
    it 'lets a logged-in user book tickets for an upcoming event' do
      expect {
        post '/api/bookings',
             params: { event_id: event.id, quantity: 3 },
             headers: auth_headers_for(user),
             as: :json
      }.to change(Booking, :count).by(1)

      expect(response).to have_http_status(:created)

      booking = Booking.last
      expect(booking.user).to eq(user)
      expect(booking.event).to eq(event)
      expect(booking.quantity).to eq(3)
      expect(booking.total_price).to eq(76.50)

      expect(JSON.parse(response.body)['total_price'].to_d).to eq(76.50)
      expect(event.reload.available_seats).to eq(7)
    end

    it 'rejects a booking for more tickets than the event has available' do
      expect {
        post '/api/bookings',
             params: { event_id: event.id, quantity: 11 },
             headers: auth_headers_for(user),
             as: :json
      }.not_to change(Booking, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(JSON.parse(response.body)['errors']).to be_present
      expect(event.reload.available_seats).to eq(10)
    end
  end

  describe 'PATCH /api/bookings/:id/cancel' do
    let(:other_user) { User.create!(email_address: 'other@example.com', password: 'password123') }

    let!(:booking) do
      event.update!(available_seats: 7)
      Booking.create!(user: user, event: event, quantity: 3)
    end

    it 'lets a user cancel their own booking before the event starts' do
      patch "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(user)

      expect(response).to have_http_status(:ok)
      expect(booking.reload.status).to eq('cancelled')
      expect(JSON.parse(response.body)['status']).to eq('cancelled')
      expect(event.reload.available_seats).to eq(10)
    end

    it 'does not let another user cancel the booking' do
      patch "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(other_user)

      expect(response).to have_http_status(:forbidden)
      expect(booking.reload.status).not_to eq('cancelled')
      expect(event.reload.available_seats).to eq(7)
    end
  end
end
