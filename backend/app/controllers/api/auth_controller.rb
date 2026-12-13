module Api
  class AuthController < ApplicationController
    skip_before_action :authenticate_user!, except: :me

    def register
      user = User.new(credentials)

      if user.save
        render json: auth_response(user), status: :created
      else
        render json: { errors: user.errors.full_messages }, status: :unprocessable_content
      end
    end

    def login
      user = User.find_by(email_address: params[:email_address].to_s)

      if user&.authenticate(params[:password].to_s)
        render json: auth_response(user), status: :ok
      else
        render json: { error: "Invalid email or password" }, status: :unauthorized
      end
    end

    def me
      render json: { user: user_payload(current_user) }, status: :ok
    end

    private

    def credentials
      params.permit(:email_address, :password)
    end

    def auth_response(user)
      { token: token_for(user), user: user_payload(user) }
    end

    def user_payload(user)
      user.slice(:id, :email_address, :role)
    end

    def token_for(user)
      JsonWebToken.encode({ user_id: user.id })
    end
  end
end
