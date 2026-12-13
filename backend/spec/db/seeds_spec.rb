require 'rails_helper'

RSpec.describe 'db/seeds.rb' do
  def run_seeds
    load Rails.root.join('db/seeds.rb')
  end

  it 'creates an admin and a normal user who can log in' do
    run_seeds

    admin = User.find_by!(email_address: 'admin@example.com')
    user = User.find_by!(email_address: 'user@example.com')

    expect(admin).to be_admin
    expect(admin.authenticate('Admin@123')).to be_truthy
    expect(user).not_to be_admin
    expect(user.authenticate('User@123')).to be_truthy
  end

  it 'creates about eight upcoming bookable events across the four categories' do
    run_seeds

    bookable = Event.upcoming.where('available_seats > 0')
    expect(bookable.count).to eq(8)
    expect(bookable.pluck(:category).uniq).to match_array(%w[Concert Conference Sports Theatre])
  end

  it 'creates one past event and one sold-out upcoming event' do
    run_seeds

    expect(Event.where('event_date_time <= ?', Time.current).count).to eq(1)
    expect(Event.upcoming.where(available_seats: 0).count).to eq(1)
  end

  it 'does not create duplicates when run twice' do
    run_seeds
    counts = [User.count, Event.count]

    run_seeds

    expect([User.count, Event.count]).to eq(counts)
  end
end
