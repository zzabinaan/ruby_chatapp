class CreateMessages < ActiveRecord::Migration[8.1]
  def change
    create_table :messages do |t|
      t.string :content, null: false
      t.string :username, null: false
      t.timestamps
    end
  end
end
