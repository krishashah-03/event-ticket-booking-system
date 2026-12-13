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

  describe 'POST /api/events/:id/book' do
    it 'lets a logged-in user book tickets for an upcoming event' do
      expect {
        post "/api/events/#{event.id}/book",
             params: { tickets: 3 },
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
        post "/api/events/#{event.id}/book",
             params: { tickets: 11 },
             headers: auth_headers_for(user),
             as: :json
      }.not_to change(Booking, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(JSON.parse(response.body)['errors']).to be_present
      expect(event.reload.available_seats).to eq(10)
    end

    [0, -2, 1.5, 'abc', nil].each do |invalid|
      it "rejects tickets=#{invalid.inspect} without changing seats" do
        expect {
          post "/api/events/#{event.id}/book",
               params: { tickets: invalid },
               headers: auth_headers_for(user),
               as: :json
        }.not_to change(Booking, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(event.reload.available_seats).to eq(10)
      end
    end

    it 'rejects a booking for an event that has already started' do
      event.update_columns(event_date_time: 1.hour.ago)

      post "/api/events/#{event.id}/book",
           params: { tickets: 1 },
           headers: auth_headers_for(user),
           as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(event.reload.available_seats).to eq(10)
    end

    it 'requires authentication' do
      post "/api/events/#{event.id}/book", params: { tickets: 1 }, as: :json

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe 'GET /api/bookings/me' do
    it "returns only the authenticated user's bookings" do
      other_user = User.create!(email_address: 'other@example.com', password: 'password123')
      mine = Booking.create!(user: user, event: event, quantity: 1)
      Booking.create!(user: other_user, event: event, quantity: 2)

      get '/api/bookings/me', headers: auth_headers_for(user)

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body).map { |b| b['id'] }).to eq([mine.id])
    end
  end

  describe 'GET /api/bookings/me (details and ordering)' do
    def second_event(code, date_time)
      Event.create!(
        event_code: code, name: "Event #{code}", category: 'Concert', venue: 'Arena',
        event_date_time: date_time, ticket_price: 40, available_seats: 5
      )
    end

    it 'includes the event name, venue, date and ticket price' do
      Booking.create!(user: user, event: event, quantity: 1)

      get '/api/bookings/me', headers: auth_headers_for(user)

      booking_json = JSON.parse(response.body).first
      expect(booking_json['event']).to include(
        'name' => 'Tech Conference',
        'venue' => 'City Hall'
      )
      expect(booking_json['event']['event_date_time'].to_time).to be_within(1.second).of(event.event_date_time)
      expect(booking_json['event']['ticket_price'].to_d).to eq(25.50)
    end

    it 'returns the newest bookings first' do
      older = Booking.create!(user: user, event: event, quantity: 1)
      older.update_columns(created_at: 2.days.ago)
      newer = Booking.create!(user: user, event: second_event('EVT102', 2.weeks.from_now), quantity: 1)

      get '/api/bookings/me', headers: auth_headers_for(user)

      expect(JSON.parse(response.body).map { |b| b['id'] }).to eq([newer.id, older.id])
    end

    it 'marks only confirmed bookings for events that have not started as cancellable' do
      cancellable = Booking.create!(user: user, event: event, quantity: 1)
      cancelled = Booking.create!(user: user, event: second_event('EVT102', 2.weeks.from_now), quantity: 1)
      cancelled.update!(status: 'cancelled')
      started = Booking.create!(user: user, event: second_event('EVT103', 3.weeks.from_now), quantity: 1)
      started.event.update_columns(event_date_time: 1.hour.ago)

      get '/api/bookings/me', headers: auth_headers_for(user)

      flags = JSON.parse(response.body).to_h { |b| [b['id'], b['cancellable']] }
      expect(flags).to eq(cancellable.id => true, cancelled.id => false, started.id => false)
    end

    it 'also includes the event details and cancellable flag when a booking is created' do
      post "/api/events/#{event.id}/book", params: { tickets: 1 }, headers: auth_headers_for(user), as: :json

      body = JSON.parse(response.body)
      expect(body['event']['name']).to eq('Tech Conference')
      expect(body['cancellable']).to be(true)
    end
  end

  describe 'POST /api/bookings/:id/cancel' do
    let(:other_user) { User.create!(email_address: 'other@example.com', password: 'password123') }

    let!(:booking) do
      event.update!(available_seats: 7)
      Booking.create!(user: user, event: event, quantity: 3)
    end

    it 'lets a user cancel their own booking before the event starts' do
      post "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(user)

      expect(response).to have_http_status(:ok)
      expect(booking.reload.status).to eq('cancelled')
      expect(JSON.parse(response.body)['status']).to eq('cancelled')
      expect(event.reload.available_seats).to eq(10)
    end

    it 'does not let another user cancel the booking' do
      post "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(other_user)

      expect(response).to have_http_status(:forbidden)
      expect(booking.reload.status).not_to eq('cancelled')
      expect(event.reload.available_seats).to eq(7)
    end

    it 'rejects cancelling an already cancelled booking and restores seats only once' do
      post "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(user)
      post "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(user)

      expect(response).to have_http_status(:unprocessable_content)
      expect(event.reload.available_seats).to eq(10)
    end

    it 'rejects cancelling once the event has started' do
      event.update_columns(event_date_time: 1.hour.ago)

      post "/api/bookings/#{booking.id}/cancel", headers: auth_headers_for(user)

      expect(response).to have_http_status(:unprocessable_content)
      expect(booking.reload.status).not_to eq('cancelled')
      expect(event.reload.available_seats).to eq(7)
    end
  end
end
