require 'rails_helper'

RSpec.describe 'CORS', type: :request do
  let(:allowed_origin) { ENV.fetch('FRONTEND_ORIGIN', 'http://localhost:5173').split(',').first.strip }

  it 'answers a preflight request from the frontend origin' do
    options '/api/auth/login', headers: {
      'Origin' => allowed_origin,
      'Access-Control-Request-Method' => 'POST',
      'Access-Control-Request-Headers' => 'authorization,content-type'
    }

    expect(response).to have_http_status(:ok)
    expect(response.headers['Access-Control-Allow-Origin']).to eq(allowed_origin)
    expect(response.headers['Access-Control-Allow-Headers'].to_s.downcase).to include('authorization')
  end

  it 'adds the CORS header to real API responses for the frontend origin' do
    post '/api/auth/login',
         params: { email_address: 'nobody@example.com', password: 'wrong' },
         headers: { 'Origin' => allowed_origin },
         as: :json

    expect(response.headers['Access-Control-Allow-Origin']).to eq(allowed_origin)
  end

  it 'does not allow other origins' do
    options '/api/auth/login', headers: {
      'Origin' => 'https://other-site.example.com',
      'Access-Control-Request-Method' => 'POST'
    }

    expect(response.headers['Access-Control-Allow-Origin']).to be_nil
  end
end
