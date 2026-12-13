require 'rails_helper'

RSpec.describe 'Authentication API', type: :request do
  let(:email) { 'user@example.com' }
  let(:password) { 'password123' }

  def json_body
    JSON.parse(response.body)
  end

  describe 'POST /api/auth/register' do
    it 'creates a user and returns an authentication token for valid details' do
      expect {
        post '/api/auth/register',
             params: { email_address: email, password: password },
             as: :json
      }.to change(User, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(json_body['token']).to be_present
    end

    it 'rejects an email that is already in use with an error response' do
      User.create!(email_address: email, password: password)

      expect {
        post '/api/auth/register',
             params: { email_address: email, password: 'another-password' },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_entity)
      expect(json_body['errors']).to include(a_string_matching(/email.*already been taken/i))
      expect(json_body).not_to have_key('token')
    end

    it 'does not let a user assign themselves the admin role' do
      post '/api/auth/register',
           params: { email_address: email, password: password, role: 'admin' },
           as: :json

      expect(response).to have_http_status(:created)
      expect(User.find_by(email_address: email)).not_to be_admin
      expect(User.find_by(email_address: email).role).to eq('user')
    end
  end

  describe 'POST /api/auth/login' do
    before { User.create!(email_address: email, password: password) }

    it 'returns an authentication token for the correct email and password' do
      post '/api/auth/login',
           params: { email_address: email, password: password },
           as: :json

      expect(response).to have_http_status(:ok)
      expect(json_body['token']).to be_present
    end

    it 'rejects incorrect credentials and returns no token' do
      post '/api/auth/login',
           params: { email_address: email, password: 'wrong-password' },
           as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(json_body['error']).to be_present
      expect(json_body).not_to have_key('token')
    end
  end

  describe 'user details in auth responses' do
    it 'returns the new user id, email and role with the token on register' do
      post '/api/auth/register',
           params: { email_address: email, password: password },
           as: :json

      user = User.find_by!(email_address: email)
      expect(json_body['token']).to be_present
      expect(json_body['user']).to eq(
        'id' => user.id, 'email_address' => email, 'role' => 'user'
      )
      expect(json_body['user']).not_to have_key('password_digest')
    end

    it 'returns the user id, email and role with the token on login' do
      user = User.create!(email_address: email, password: password, role: 'admin')

      post '/api/auth/login',
           params: { email_address: email, password: password },
           as: :json

      expect(json_body['token']).to be_present
      expect(json_body['user']).to eq(
        'id' => user.id, 'email_address' => email, 'role' => 'admin'
      )
    end
  end

  describe 'GET /api/auth/me' do
    it 'returns the logged-in user' do
      user = User.create!(email_address: email, password: password)

      get '/api/auth/me', headers: { 'Authorization' => "Bearer #{JsonWebToken.encode({ user_id: user.id })}" }

      expect(response).to have_http_status(:ok)
      expect(json_body['user']).to eq('id' => user.id, 'email_address' => email, 'role' => 'user')
    end

    it 'rejects a request without a token' do
      get '/api/auth/me'

      expect(response).to have_http_status(:unauthorized)
    end

    it 'rejects a request with an invalid token' do
      get '/api/auth/me', headers: { 'Authorization' => 'Bearer not-a-valid-token' }

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe 'protected endpoint (GET /api/events)' do
    def login_token
      User.create!(email_address: email, password: password)
      post '/api/auth/login',
           params: { email_address: email, password: password },
           as: :json
      json_body['token']
    end

    it 'accepts a request with a valid authentication token' do
      token = login_token

      get '/api/events', headers: { 'Authorization' => "Bearer #{token}" }

      expect(response).to have_http_status(:ok)
    end

    it 'rejects a request without a token' do
      get '/api/events'

      expect(response).to have_http_status(:unauthorized)
    end

    it 'rejects a request with an invalid token' do
      get '/api/events', headers: { 'Authorization' => 'Bearer not-a-valid-token' }

      expect(response).to have_http_status(:unauthorized)
    end
  end
end
