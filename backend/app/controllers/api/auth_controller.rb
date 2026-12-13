module Api
  class AuthController < ApplicationController
    skip_before_action :authenticate_user!

    def register
      user = User.new(credentials)

      if user.save
        render json: { token: token_for(user) }, status: :created
      else
        render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def login
      user = User.find_by(email_address: params[:email_address].to_s)

      if user&.authenticate(params[:password].to_s)
        render json: { token: token_for(user) }, status: :ok
      else
        render json: { error: "Invalid email or password" }, status: :unauthorized
      end
    end

    private

    def credentials
      params.permit(:email_address, :password)
    end

    def token_for(user)
      JsonWebToken.encode({ user_id: user.id })
    end
  end
end
