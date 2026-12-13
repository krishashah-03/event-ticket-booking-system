class AddUniqueIndexToEventsEventCode < ActiveRecord::Migration[8.1]
  def change
    add_index :events, :event_code, unique: true
  end
end
