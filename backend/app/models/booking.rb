class Booking < ApplicationRecord
  belongs_to :user
  belongs_to :event

  before_validation :calculate_total_price, on: :create

  validates :quantity, numericality: { only_integer: true, greater_than: 0 }

  def cancellable?
    status == "confirmed" && event.event_date_time > Time.current
  end

  def as_json(options = nil)
    super.merge(
      "event" => event.slice(:id, :name, :venue, :event_date_time, :ticket_price).as_json,
      "cancellable" => cancellable?
    )
  end

  private

  def calculate_total_price
    self.total_price = event.ticket_price * quantity if event && quantity.to_i.positive?
  end
end
