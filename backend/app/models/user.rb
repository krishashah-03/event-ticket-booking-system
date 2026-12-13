class User < ApplicationRecord
  has_secure_password

  has_many :bookings, dependent: :destroy

  normalizes :email_address, with: ->(email) { email.strip.downcase }

  validates :email_address, presence: true, uniqueness: true

  def admin?
    role == "admin"
  end
end
