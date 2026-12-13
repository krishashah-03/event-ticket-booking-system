require 'rails_helper'

RSpec.describe 'Database configuration' do
  it 'gives the test environment its own database' do
    test_config = ActiveRecord::Base.configurations.configs_for(env_name: 'test').first
    development_config = ActiveRecord::Base.configurations.configs_for(env_name: 'development').first

    expect(test_config.database).to eq('event_booking_test')
    expect(test_config.database).not_to eq(development_config.database)
  end
end
