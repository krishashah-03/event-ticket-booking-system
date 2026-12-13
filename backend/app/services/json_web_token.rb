class JsonWebToken
  class DecodeError < StandardError; end

  ALGORITHM = "HS256".freeze
  DEFAULT_EXPIRY = 24.hours

  def self.encode(payload, expires_in: DEFAULT_EXPIRY)
    JWT.encode(payload.merge(exp: expires_in.from_now.to_i), secret, ALGORITHM)
  end

  def self.decode(token)
    decoded, = JWT.decode(token, secret, true, algorithm: ALGORITHM)
    decoded.with_indifferent_access
  rescue JWT::DecodeError => e
    raise DecodeError, e.message
  end

  def self.secret
    Rails.application.secret_key_base
  end
  private_class_method :secret
end
