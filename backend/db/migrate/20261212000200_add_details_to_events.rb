class AddDetailsToEvents < ActiveRecord::Migration[8.1]
  def change
    add_column :events, :category, :string
    add_column :events, :venue, :string
    add_column :events, :event_date_time, :datetime
    add_column :events, :ticket_price, :decimal, precision: 10, scale: 2
    add_column :events, :available_seats, :integer
  end
end
