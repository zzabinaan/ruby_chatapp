class Message < ApplicationRecord
  validates :content, presence: true, length: { maximum: 500 }
  validates :username, presence: true, length: { maximum: 30 }
  validates :room_code, presence: true, length: { maximum: 50 }

  scope :in_room, ->(code) { where(room_code: code.to_s.downcase.strip) }
  scope :recent, -> { order(:created_at).last(50) }
end
