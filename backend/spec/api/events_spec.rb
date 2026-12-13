require 'rails_helper'

RSpec.describe 'Events API (admin actions)', type: :request do
  let(:admin) { User.create!(email_address: 'admin@example.com', password: 'password123', role: 'admin') }
  let(:regular_user) { User.create!(email_address: 'user@example.com', password: 'password123', role: 'user') }

  let(:event_attributes) do
    {
      event_code: 'EVT101',
      name: 'Tech Conference',
      category: 'Conference',
      venue: 'City Hall',
      event_date_time: '2027-01-15T10:00:00Z',
      ticket_price: 100,
      available_seats: 50
    }
  end

  def auth_headers_for(user)
    { 'Authorization' => "Bearer #{JsonWebToken.encode({ user_id: user.id })}" }
  end

  def json_body
    JSON.parse(response.body)
  end

  describe 'POST /api/events' do
    it 'allows an admin to create an event' do
      expect {
        post '/api/events', params: event_attributes, headers: auth_headers_for(admin), as: :json
      }.to change(Event, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(json_body['event_code']).to eq('EVT101')
    end

    it 'forbids a regular user from creating an event' do
      expect {
        post '/api/events', params: event_attributes, headers: auth_headers_for(regular_user), as: :json
      }.not_to change(Event, :count)

      expect(response).to have_http_status(:forbidden)
    end
  end

  describe 'PATCH /api/events/:id' do
    let!(:event) { Event.create!(event_attributes) }

    it 'allows an admin to update an event' do
      patch "/api/events/#{event.id}",
            params: { name: 'Updated Conference' },
            headers: auth_headers_for(admin),
            as: :json

      expect(response).to have_http_status(:ok)
      expect(json_body['name']).to eq('Updated Conference')
      expect(event.reload.name).to eq('Updated Conference')
    end

    it 'forbids a regular user from updating an event' do
      patch "/api/events/#{event.id}",
            params: { name: 'Updated Conference' },
            headers: auth_headers_for(regular_user),
            as: :json

      expect(response).to have_http_status(:forbidden)
      expect(event.reload.name).to eq('Tech Conference')
    end
  end

  describe 'DELETE /api/events/:id' do
    let!(:event) { Event.create!(event_attributes) }

    it 'allows an admin to delete an event' do
      expect {
        delete "/api/events/#{event.id}", headers: auth_headers_for(admin)
      }.to change(Event, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'forbids a regular user from deleting an event' do
      expect {
        delete "/api/events/#{event.id}", headers: auth_headers_for(regular_user)
      }.not_to change(Event, :count)

      expect(response).to have_http_status(:forbidden)
    end
  end

  describe 'DELETE /api/events/:id (event with bookings)' do
    let!(:event) { Event.create!(event_attributes) }
    let!(:booking) { Booking.create!(user: regular_user, event: event, quantity: 2) }

    it 'rejects deleting an event that has bookings with a clear 422 error' do
      expect {
        delete "/api/events/#{event.id}", headers: auth_headers_for(admin)
      }.not_to change(Event, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(json_body['errors']).to include('Event cannot be deleted because it has bookings')
      expect(Booking.exists?(booking.id)).to be(true)
    end
  end

  describe 'PATCH /api/events/:id/add_seats' do
    let!(:event) { Event.create!(event_attributes) }

    it 'allows an admin to add seats to an event' do
      patch "/api/events/#{event.id}/add_seats",
            params: { seats: 20 },
            headers: auth_headers_for(admin),
            as: :json

      expect(response).to have_http_status(:ok)
      expect(json_body['available_seats']).to eq(70)
      expect(event.reload.available_seats).to eq(70)
    end

    it 'forbids a regular user from adding seats to an event' do
      patch "/api/events/#{event.id}/add_seats",
            params: { seats: 20 },
            headers: auth_headers_for(regular_user),
            as: :json

      expect(response).to have_http_status(:forbidden)
      expect(event.reload.available_seats).to eq(50)
    end
  end

  describe 'GET /api/events (viewing and searching)' do
    let!(:upcoming_event) do
      Event.create!(event_attributes.merge(event_code: 'EVT201', name: 'Ruby Conference', event_date_time: 1.week.from_now))
    end
    let!(:past_event) do
      Event.create!(event_attributes.merge(event_code: 'EVT202', name: 'Old Meetup', event_date_time: 1.week.ago))
    end
    let!(:other_upcoming_event) do
      Event.create!(event_attributes.merge(event_code: 'EVT203', name: 'Jazz Night', event_date_time: 2.weeks.from_now))
    end

    def event_codes
      json_body.map { |event| event['event_code'] }
    end

    it 'lets an authenticated user view upcoming events only' do
      get '/api/events', params: { upcoming: true }, headers: auth_headers_for(regular_user)

      expect(response).to have_http_status(:ok)
      expect(event_codes).to contain_exactly('EVT201', 'EVT203')
    end

    it 'lets an authenticated user search events by name' do
      get '/api/events', params: { name: 'conference' }, headers: auth_headers_for(regular_user)

      expect(response).to have_http_status(:ok)
      expect(event_codes).to contain_exactly('EVT201')
    end

    it 'returns an empty list when no event name matches the search' do
      get '/api/events', params: { name: 'no-such-event' }, headers: auth_headers_for(regular_user)

      expect(response).to have_http_status(:ok)
      expect(json_body).to eq([])
    end

    it 'rejects an unauthenticated request to view or search events' do
      get '/api/events', params: { name: 'conference' }

      expect(response).to have_http_status(:unauthorized)
    end
  end
end
