module Authenticatable
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_user!
    attr_reader :current_user
  end

  private

  def authenticate_user!
    payload = JsonWebToken.decode(bearer_token)
    @current_user = User.find_by(id: payload[:user_id])
    render_unauthorized unless @current_user
  rescue JsonWebToken::DecodeError
    render_unauthorized
  end

  def bearer_token
    request.headers["Authorization"].to_s[/\ABearer (.+)\z/, 1]
  end

  def render_unauthorized
    render json: { error: "Unauthorized" }, status: :unauthorized
  end
end
