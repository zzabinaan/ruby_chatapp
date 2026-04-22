class AddRoomCodeToMessages < ActiveRecord::Migration[8.1]
  def change
    add_column :messages, :room_code, :string, null: false, default: "general"
    add_index :messages, :room_code
  end
end
