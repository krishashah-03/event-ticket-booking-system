class Booking < ApplicationRecord
  belongs_to :user
  belongs_to :event

  before_validation :calculate_total_price, on: :create

  validates :quantity, numericality: { only_integer: true, greater_than: 0 }

  private

  def calculate_total_price
    self.total_price = event.ticket_price * quantity if event && quantity.to_i.positive?
  end
end
