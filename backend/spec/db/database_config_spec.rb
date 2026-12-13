require 'rails_helper'

RSpec.describe 'Database configuration' do
  it 'gives the test environment its own database' do
    test_config = ActiveRecord::Base.configurations.configs_for(env_name: 'test').first
    development_config = ActiveRecord::Base.configurations.configs_for(env_name: 'development').first

    expect(test_config.database).to eq('event_booking_test')
    expect(test_config.database).not_to eq(development_config.database)
  end

  describe 'production' do
    around do |example|
      original = ENV['DATABASE_URL']
      ENV['DATABASE_URL'] = 'postgres://render_user:secret@db.example.com:5432/render_db'
      example.run
    ensure
      original ? ENV['DATABASE_URL'] = original : ENV.delete('DATABASE_URL')
    end

    let(:configs) do
      ActiveRecord::DatabaseConfigurations.new(
        Rails.application.config.database_configuration
      ).configs_for(env_name: 'production')
    end

    it 'connects through DATABASE_URL (as on Render)' do
      primary = configs.first

      expect(primary.database).to eq('render_db')
      expect(primary.configuration_hash[:host]).to eq('db.example.com')
      expect(primary.configuration_hash[:username]).to eq('render_user')
    end

    it 'uses a single database, since only one is provisioned' do
      expect(configs.size).to eq(1)
    end
  end
end
