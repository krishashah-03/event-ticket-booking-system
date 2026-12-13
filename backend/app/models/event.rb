class Event < ApplicationRecord
  has_many :bookings, dependent: :restrict_with_error

  validates :event_code, presence: true, uniqueness: true
  validates :name, presence: true
  validates :category, presence: true
  validates :venue, presence: true
  validates :event_date_time, presence: true
  validates :ticket_price, numericality: { greater_than_or_equal_to: 0 }
  validates :available_seats, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  scope :upcoming, -> { where("event_date_time > ?", Time.current) }
  scope :search_by_name, ->(term) { where("name ILIKE ?", "%#{sanitize_sql_like(term)}%") }
  scope :search_by_venue, ->(term) { where("venue ILIKE ?", "%#{sanitize_sql_like(term)}%") }
  scope :search_by_category, ->(term) { where("category ILIKE ?", "%#{sanitize_sql_like(term)}%") }
  scope :starting_from, ->(time) { where("event_date_time >= ?", time) }
  scope :starting_until, ->(time) { where("event_date_time <= ?", time) }
  scope :priced_at_least, ->(price) { where("ticket_price >= ?", price) }
  scope :priced_at_most, ->(price) { where("ticket_price <= ?", price) }
end
