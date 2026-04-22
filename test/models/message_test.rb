require "test_helper"

class MessageTest < ActiveSupport::TestCase
  def valid_message(overrides = {})
    Message.new({ content: "Hello", username: "Alice", room_code: "general" }.merge(overrides))
  end

  test "valid dengan semua field terisi" do
    assert valid_message.valid?
  end

  test "tidak valid tanpa content" do
    msg = valid_message(content: nil)
    assert_not msg.valid?
    assert_includes msg.errors[:content], "can't be blank"
  end

  test "tidak valid tanpa username" do
    msg = valid_message(username: nil)
    assert_not msg.valid?
    assert_includes msg.errors[:username], "can't be blank"
  end

  test "tidak valid tanpa room_code" do
    msg = valid_message(room_code: nil)
    assert_not msg.valid?
    assert_includes msg.errors[:room_code], "can't be blank"
  end

  test "content maksimal 500 karakter" do
    assert_not valid_message(content: "a" * 501).valid?
    assert valid_message(content: "a" * 500).valid?
  end

  test "username maksimal 30 karakter" do
    assert_not valid_message(username: "a" * 31).valid?
    assert valid_message(username: "a" * 30).valid?
  end

  test "room_code maksimal 50 karakter" do
    assert_not valid_message(room_code: "a" * 51).valid?
    assert valid_message(room_code: "a" * 50).valid?
  end

  test "scope in_room hanya mengembalikan pesan dari room tersebut" do
    msgs = Message.in_room("general")
    assert msgs.all? { |m| m.room_code == "general" }
    assert_not msgs.any? { |m| m.room_code == "dev-team" }
  end

  test "scope in_room case-insensitive" do
    count_lower = Message.in_room("general").count
    count_upper = Message.in_room("GENERAL").count
    assert_equal count_lower, count_upper
  end

  test "scope recent mengembalikan maksimal 50 pesan" do
    assert Message.recent.count <= 50
  end

  test "bisa disimpan ke database" do
    msg = Message.create!(content: "Test", username: "Tester", room_code: "general")
    assert msg.persisted?
  end
end
