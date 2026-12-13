require 'rails_helper'

RSpec.describe Event, type: :model do
  describe 'validations' do
    let(:valid_attributes) do
      {
        event_code: 'EVT101',
        name: 'Tech Conference',
        category: 'Conference',
        venue: 'City Hall',
        event_date_time: Time.zone.parse('2027-01-15 10:00'),
        ticket_price: 100,
        available_seats: 50
      }
    end

    it 'is invalid without an event_code' do
      event = Event.new(event_code: nil)

      expect(event).not_to be_valid
      expect(event.errors[:event_code]).to include("can't be blank")
    end

    it 'is invalid when the event_code is already used by another event' do
      Event.create!(valid_attributes)
      duplicate = Event.new(valid_attributes.merge(name: 'Another Conference'))

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:event_code]).to include('has already been taken')
    end

    it 'is invalid without a name' do
      event = Event.new(event_code: 'EVT101', name: nil)

      expect(event).not_to be_valid
      expect(event.errors[:name]).to include("can't be blank")
    end

    it 'is invalid without a category' do
      event = Event.new(event_code: 'EVT101', name: 'Tech Conference', category: nil)

      expect(event).not_to be_valid
      expect(event.errors[:category]).to include("can't be blank")
    end

    context 'with the remaining required attributes' do
      it 'is invalid without a venue' do
        event = Event.new(valid_attributes.merge(venue: nil))

        expect(event).not_to be_valid
        expect(event.errors[:venue]).to include("can't be blank")
      end

      it 'is invalid without an event date/time' do
        event = Event.new(valid_attributes.merge(event_date_time: nil))

        expect(event).not_to be_valid
        expect(event.errors[:event_date_time]).to include("can't be blank")
      end

      it 'is invalid with a negative ticket price' do
        event = Event.new(valid_attributes.merge(ticket_price: -1))

        expect(event).not_to be_valid
        expect(event.errors[:ticket_price]).to include('must be greater than or equal to 0')
      end

      it 'is invalid with negative available seats' do
        event = Event.new(valid_attributes.merge(available_seats: -1))

        expect(event).not_to be_valid
        expect(event.errors[:available_seats]).to include('must be greater than or equal to 0')
      end
    end
  end

  describe 'database constraints' do
    it 'enforces a unique event_code even when validations are skipped' do
      attributes = {
        event_code: 'EVT101',
        name: 'Tech Conference',
        category: 'Conference',
        venue: 'City Hall',
        event_date_time: Time.zone.parse('2027-01-15 10:00'),
        ticket_price: 100,
        available_seats: 50
      }
      Event.create!(attributes)

      expect {
        Event.new(attributes.merge(name: 'Another Conference')).save!(validate: false)
      }.to raise_error(ActiveRecord::RecordNotUnique)
    end
  end
end
