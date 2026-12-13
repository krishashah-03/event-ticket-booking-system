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

  describe 'duplicate event codes' do
    let!(:existing_event) { Event.create!(event_attributes) }

    it 'returns a clear 422 when creating an event with a code that already exists' do
      expect {
        post '/api/events',
             params: event_attributes.merge(name: 'Another Conference'),
             headers: auth_headers_for(admin),
             as: :json
      }.not_to change(Event, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(json_body['errors']).to include('Event code has already been taken')
    end

    it 'returns a clear 422 when updating an event to a code that already exists' do
      other_event = Event.create!(event_attributes.merge(event_code: 'EVT999', name: 'Other Conference'))

      put "/api/events/#{other_event.id}",
          params: { event_code: 'EVT101' },
          headers: auth_headers_for(admin),
          as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json_body['errors']).to include('Event code has already been taken')
      expect(other_event.reload.event_code).to eq('EVT999')
    end

    it 'returns the same 422 when the database rejects a concurrent duplicate' do
      allow_any_instance_of(Event).to receive(:save).and_raise(ActiveRecord::RecordNotUnique)

      post '/api/events',
           params: event_attributes.merge(event_code: 'EVT555'),
           headers: auth_headers_for(admin),
           as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json_body['errors']).to include('Event code has already been taken')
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

  describe 'POST /api/events/:id/add-seats' do
    let!(:event) { Event.create!(event_attributes) }

    it 'allows an admin to add seats to an event' do
      post "/api/events/#{event.id}/add-seats",
            params: { seats: 20 },
            headers: auth_headers_for(admin),
            as: :json

      expect(response).to have_http_status(:ok)
      expect(json_body['available_seats']).to eq(70)
      expect(event.reload.available_seats).to eq(70)
    end

    it 'forbids a regular user from adding seats to an event' do
      post "/api/events/#{event.id}/add-seats",
            params: { seats: 20 },
            headers: auth_headers_for(regular_user),
            as: :json

      expect(response).to have_http_status(:forbidden)
      expect(event.reload.available_seats).to eq(50)
    end
  end

  describe 'POST /api/events/:id/add-seats (invalid values)' do
    let!(:event) { Event.create!(event_attributes) }

    ['abc', 2.5, '2.5', 0, -5].each do |invalid|
      it "rejects seats=#{invalid.inspect} without changing available seats" do
        post "/api/events/#{event.id}/add-seats",
             params: { seats: invalid },
             headers: auth_headers_for(admin),
             as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(json_body['errors']).to be_present
        expect(event.reload.available_seats).to eq(50)
      end
    end
  end

  describe 'GET /api/events/search' do
    let!(:rock_show) do
      Event.create!(event_attributes.merge(event_code: 'EVT301', name: 'Rock Show', category: 'Music', venue: 'Arena',
                                           ticket_price: 80, event_date_time: Time.zone.parse('2027-03-10 20:00')))
    end
    let!(:jazz_night) do
      Event.create!(event_attributes.merge(event_code: 'EVT302', name: 'Jazz Night', category: 'Music', venue: 'Club',
                                           ticket_price: 30, event_date_time: Time.zone.parse('2027-04-10 20:00')))
    end
    let!(:tech_talk) do
      Event.create!(event_attributes.merge(event_code: 'EVT303', name: 'Tech Talk', category: 'Conference', venue: 'Arena',
                                           ticket_price: 10, event_date_time: Time.zone.parse('2027-05-10 09:00')))
    end

    def search(params)
      get '/api/events/search', params: params, headers: auth_headers_for(regular_user)
      json_body.map { |event| event['event_code'] }
    end

    it 'searches by venue and by category' do
      expect(search(venue: 'arena')).to contain_exactly('EVT301', 'EVT303')
      expect(search(category: 'music')).to contain_exactly('EVT301', 'EVT302')
    end

    it 'searches by date range and by price range' do
      expect(search(start_date: '2027-04-01', end_date: '2027-04-30')).to contain_exactly('EVT302')
      expect(search(min_price: 20, max_price: 90)).to contain_exactly('EVT301', 'EVT302')
    end

    it 'combines multiple filters' do
      expect(search(category: 'Music', venue: 'Arena', max_price: 100)).to contain_exactly('EVT301')
      expect(search(category: 'Music', max_price: 50, start_date: '2027-03-01')).to contain_exactly('EVT302')
    end

    it 'rejects an invalid date and an unauthenticated request' do
      get '/api/events/search', params: { start_date: 'not-a-date' }, headers: auth_headers_for(regular_user)
      expect(response).to have_http_status(:unprocessable_content)

      get '/api/events/search'
      expect(response).to have_http_status(:unauthorized)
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
